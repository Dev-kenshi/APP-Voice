"""Na raiz, rode python -m unittest discover -s tests -p test_contas.py."""
import os
import sys
import time
import unittest
from datetime import date
from pathlib import Path
from unittest.mock import patch
from urllib.parse import parse_qs, urlparse

from fastapi import FastAPI
from fastapi.testclient import TestClient

sys.path[:0] = [str(Path(__file__).resolve().parents[1]), str(Path(__file__).resolve().parent)]
import app
from contas_fake import ENV, FakeContas
from services import accounts, age_policy as policy, family
from services.arena import router as arena_router

SENHA = "Barco-verde-42"
API = "/api/v1/account/"


def nasc(anos, dias=0):
    hoje = date.today()
    # Dia 1 do mês atual evita 29 de fevereiro. dias=1 coloca o aniversário no futuro.
    base = date(hoje.year - anos, hoje.month, 1)
    if dias:
        mes = hoje.month + 1
        base = date(hoje.year - anos + (mes > 12), (mes - 1) % 12 + 1, 1)
    return base.isoformat()


class TestPolitica(unittest.TestCase):
    def test_limites_de_idade(self):
        hoje = date(2026, 12, 17)
        for nascimento, faixa in (("2022-12-18", "bebe"), ("2022-12-17", "kids"), ("2012-12-18", "kids"), ("2012-12-17", "teen"),
                                  ("2009-06-01", "teen"), ("2008-12-18", "teen"), ("2008-12-17", "adulto")):
            self.assertEqual(policy.band(policy.parse_birth(nascimento, hoje), hoje), faixa, nascimento)
        for ruim in ("2027-01-01", "1899-12-31", "2020-02-30", "17/12/2000", None, 5):
            with self.assertRaises(ValueError):
                policy.parse_birth(ruim, hoje)

    def test_nada_de_compra_ou_anuncio_para_menor(self):
        for faixa in ("bebe", "kids", "teen", None):
            livre = policy.allowed(faixa, policy.FEATURES, True)
            self.assertFalse(livre & {"compras", "anuncios_personalizados"})
        self.assertEqual(policy.allowed("kids", policy.FEATURES, True), {"estudo"})
        self.assertNotIn("chat_global", policy.allowed("adulto"))
        self.assertNotIn("anuncios_personalizados", policy.allowed("adulto", (), True))


class TestContas(unittest.TestCase):
    def setUp(self):
        self.fake = FakeContas()
        for p in (patch.dict(os.environ, {**ENV, "VOZ_SOCIAL": "google,apple,spotify,twitter"}), patch.object(accounts, "_http", self.fake.client)):
            p.start()
            self.addCleanup(p.stop)

    def pessoa(self):
        c = TestClient(app.app, base_url="https://testserver")
        self.addCleanup(c.close)
        return c

    def post(self, c, acao, esperado=200, **dados):
        r = c.post(API + acao, json=dados)
        self.assertEqual(r.status_code, esperado, acao + r.text)
        return r.json()

    def criar(self, email, anos):
        c = self.pessoa()
        self.post(c, "signup", email=email, senha=SENHA, nascimento=nasc(anos), aceite=True, versao=accounts.TERMS)
        token = next(t for t, (u, k) in self.fake.links.items() if k == "email" and self.fake.users[u]["email"] == email)
        r = c.get(API + f"confirm?token_hash={token}&type=email", follow_redirects=False)
        self.assertEqual((r.status_code, r.headers["location"]), (303, "/#entrar"))
        return c

    def pode(self, c, recurso):
        return c.get(API + "allow/" + recurso).status_code

    def test_cadastro_verificacao_e_login(self):
        c = self.pessoa()
        dados = dict(email="Ana@exemplo.test", senha=SENHA, nascimento=nasc(18), aceite=True, versao=accounts.TERMS)
        primeira = self.post(c, "signup", **dados)
        self.assertEqual(self.post(c, "signup", **dados), primeira)  # não revela cadastro existente
        self.assertEqual(len(self.fake.tables["accounts"]), 1)
        self.assertNotIn(SENHA, str(self.fake.tables))
        self.post(c, "login", 401, email="ana@exemplo.test", senha=SENHA)  # e-mail ainda não confirmado
        token = next(iter(self.fake.links))
        r = c.get(API + f"confirm?token_hash={token}&type=email", follow_redirects=False)
        for cookie in r.headers.get_list("set-cookie"):
            self.assertIn("HttpOnly", cookie)
            self.assertIn("Secure", cookie)
        eu = c.get(API + "me").json()
        self.assertEqual((eu["faixa"], eu["confirmado"]), ("adulto", True))
        self.post(c, "logout")
        self.assertEqual(c.get(API + "me").status_code, 401)
        self.post(c, "login", email="ana@exemplo.test", senha=SENHA)
        self.assertEqual(c.get(API + "me").status_code, 200)
        self.fake.tokens.clear()  # acesso vencido renova sozinho
        self.assertEqual(c.get(API + "me").status_code, 200)

    def test_entradas_invalidas(self):
        base = dict(email="b@exemplo.test", senha=SENHA, nascimento=nasc(20), aceite=True, versao=accounts.TERMS)
        for troca in (dict(senha="curta1"), dict(senha="aaaaaaaaaaa1"), dict(senha="somenteletras"), dict(senha="Senha-forte-1"),
                      dict(email="sem-arroba"), dict(aceite=False), dict(versao="antiga"), dict(nascimento="2999-01-01"), dict(senha="é" * 40 + "1")):
            self.post(self.pessoa(), "signup", 422, **{**base, **troca})
        self.assertEqual(self.pessoa().post(API + "login", data="x=1").status_code, 415)
        r = self.pessoa().post(API + "login", json={}, headers={"Sec-Fetch-Site": "cross-site"})
        self.assertEqual(r.status_code, 403)
        self.assertFalse(self.fake.users)

    def test_forca_bruta(self):
        self.criar("c@exemplo.test", 30)
        for _ in range(8):
            self.post(self.pessoa(), "login", 401, email="c@exemplo.test", senha="errada")
        self.post(self.pessoa(), "login", 429, email="C@exemplo.test", senha=SENHA)
        self.assertNotIn("c@exemplo.test", str(self.fake.tables["auth_attempts"]))

    def test_recuperacao(self):
        c = self.criar("d@exemplo.test", 30)
        self.post(c, "password", 403, senha="Outra-chave-99")  # sessão comum não troca senha
        nada, existe = (self.post(self.pessoa(), "recover", email=x) for x in ("nao@exemplo.test", "d@exemplo.test"))
        self.assertEqual(nada, existe)
        token = next(t for t, (_, k) in self.fake.links.items() if k == "recovery")
        novo = self.pessoa()
        r = novo.get(API + f"confirm?token_hash={token}&type=recovery", follow_redirects=False)
        self.assertEqual(r.headers["location"], "/#nova-senha")
        self.post(novo, "password", senha="Outra-chave-99")
        self.assertEqual(c.get(API + "me").status_code, 401)  # derruba as outras sessões
        self.post(self.pessoa(), "login", 401, email="d@exemplo.test", senha=SENHA)
        self.post(self.pessoa(), "login", email="d@exemplo.test", senha="Outra-chave-99")
        usado = self.pessoa().get(API + f"confirm?token_hash={token}&type=recovery", follow_redirects=False)
        self.assertEqual(usado.headers["location"], "/#entrar")

    def test_recuperacao_vinculada_a_sessao_e_ao_prazo(self):
        email = "prazo@exemplo.test"
        comum = self.criar(email, 30)
        self.post(comum, "recover", email=email)
        token = next(t for t, (_, k) in self.fake.links.items() if k == "recovery")
        novo = self.pessoa()
        novo.get(API + f"confirm?token_hash={token}&type=recovery", follow_redirects=False)
        comum.cookies.set("vz_pw", novo.cookies["vz_pw"], path=accounts.PATH)
        self.post(comum, "password", 403, senha="Outra-chave-99")
        with patch.object(accounts, "time") as relogio:
            relogio.time.return_value = time.time() + 901
            self.post(novo, "password", 403, senha="Outra-chave-99")

    def test_13_anos_nao_cria_nem_burla(self):
        c = self.pessoa()
        dados = dict(email="e@exemplo.test", senha=SENHA, aceite=True, versao=accounts.TERMS)
        self.post(c, "signup", 403, nascimento=nasc(14, 1), **dados)  # faz 14 no mês que vem
        self.post(c, "signup", 403, nascimento=nasc(30), **dados)     # troca a data e continua recusado
        self.assertFalse(self.fake.users)

    def test_14_e_17_dependem_do_responsavel(self):
        pai = self.criar("pai@exemplo.test", 40)
        for anos in (14, 17):
            filho = self.criar(f"filho{anos}@exemplo.test", anos)
            self.assertTrue(filho.get(API + "me").json()["aguarda_responsavel"])
            self.assertEqual(self.pode(filho, "estudo"), 403)
            codigo = self.post(filho, "guardian-request")["codigo"]
            self.post(filho, "guardian-approve", 403, codigo=codigo, declaro=True)
            self.post(pai, "guardian-approve", 422, codigo=codigo, declaro=False)
            self.post(pai, "guardian-approve", 422, codigo=codigo, declaro=True, liberar=["compras"])
            self.post(pai, "guardian-approve", codigo=codigo, declaro=True, liberar=[])
            self.assertEqual((self.pode(filho, "estudo"), self.pode(filho, "salas")), (200, 200))
            for r in ("chat_global", "mensagens_desconhecidos", "perfil_publico", "compras", "anuncios_personalizados", "ia_externa"):
                self.assertEqual(self.pode(filho, r), 403, r)
            self.post(pai, "guardian-approve", 404, codigo=codigo, declaro=True)  # código usado
            codigo = self.post(filho, "guardian-request")["codigo"]
            self.post(pai, "guardian-approve", codigo=codigo, declaro=True, liberar=["chat_global"])
            self.assertEqual((self.pode(filho, "chat_global"), self.pode(filho, "compras")), (200, 403))
        self.assertEqual(len([x for x in self.fake.tables["guardian_consents"] if x["revoked_at"] is None]), 2)
        self.assertEqual(len(self.fake.tables["guardian_consents"]), 4)  # histórico preservado
        menor = pai.get(API + "me").json()["vinculos"][1]["minor"]
        self.post(self.criar("outro@exemplo.test", 50), "guardian-revoke", menor=menor)
        self.assertEqual(self.pode(filho, "estudo"), 200)  # outro adulto não mexe no vínculo
        self.post(pai, "guardian-revoke", menor=menor)
        self.assertEqual(self.pode(filho, "estudo"), 403)

    def test_18_anos(self):
        c = self.criar("f@exemplo.test", 18)
        self.assertEqual([self.pode(c, r) for r in ("estudo", "salas", "chat_global", "compras", "nada")], [200, 200, 403, 403, 404])
        self.fake.tables["accounts"][0]["age_verified_at"] = "2026-12-17"
        self.assertEqual(self.pode(c, "chat_global"), 200)
        self.assertEqual(self.pode(self.pessoa(), "estudo"), 401)

    def test_perfis_kids(self):
        pai, outro = self.criar("g@exemplo.test", 35), self.criar("h@exemplo.test", 35)
        base = dict(apelido="Lia", nascimento=nasc(7), avatar=1, pin="4821", aceite=True, versao=accounts.TERMS)
        for troca in (dict(nascimento=nasc(15)), dict(nascimento=nasc(2)), dict(pin="1111"), dict(pin="12"), dict(apelido="Lia Souza"), dict(avatar=9)):
            self.post(pai, "child", 422, **{**base, **troca})
        self.post(self.criar("i@exemplo.test", 16), "child", 403, **base)
        self.post(pai, "child", **base)
        perfil = pai.get(API + "me").json()["perfis"][0]
        self.assertNotIn("4821", str(self.fake.tables["children"]))
        self.assertEqual(self.post(pai, "child-enter", id=perfil["id"], pin="4821")["recursos"], ["estudo"])
        self.assertEqual(pai.get(API + "me").status_code, 401)  # a criança não herda a sessão do responsável
        self.post(pai, "login", email="g@exemplo.test", senha=SENHA)
        self.post(outro, "child-enter", 404, id=perfil["id"], pin="4821")
        for _ in range(5):
            self.post(pai, "child-enter", 403, id=perfil["id"], pin="0000")
        self.post(pai, "child-enter", 429, id=perfil["id"], pin="4821")
        self.post(outro, "child-remove", id=perfil["id"])
        self.assertEqual(len(self.fake.tables["children"]), 1)
        self.post(pai, "child-remove", id=perfil["id"])
        self.assertFalse(self.fake.tables["children"])

    def test_modo_kids_e_tempo(self):
        pai = self.criar("k@exemplo.test", 35)
        self.criar("m@exemplo.test", 35)
        self.post(pai, "child", apelido="Lia", nascimento=nasc(9), avatar=1, pin="4821", aceite=True, versao=accounts.TERMS)
        crianca = pai.get(API + "me").json()["perfis"][0]["id"]
        self.post(pai, "minutes", 422, tipo="kids", id=crianca, minutos=60)
        self.post(pai, "minutes", tipo="kids", id=crianca, minutos=5)
        self.assertEqual(pai.get(API + "kid").status_code, 401)
        self.post(pai, "child-enter", id=crianca, pin="4821")
        casa = pai.get(API + "kid").json()
        self.assertEqual((casa["grupo"], casa["minutos"], casa["livre"], casa["estrelas"]), ("8-13", 5, True, 0))
        self.assertNotIn("birth", casa)
        salas = FastAPI()
        salas.include_router(arena_router)
        self.assertEqual(TestClient(salas).post("/api/arena", json={}, headers={"Cookie": "vz_kid=x"}).status_code, 403)
        self.post(pai, "kid-done", estrelas=3)
        self.post(pai, "kid-done", 422, estrelas=99)
        self.post(pai, "kid-done", estilo=2)
        self.assertEqual(pai.get(API + "kid").json()["estilo"], 2)
        linha, agora = self.fake.tables["usage_days"][0], time.time()
        for passo, esperado in ((30, 30), (30, 60), (600, 60), (74, 134)):  # dez minutos parado não contam
            agora += passo
            with patch.object(family.time, "time", lambda: agora):
                self.assertAlmostEqual(self.post(pai, "tick")["segundos"], esperado, delta=2)
        linha["seconds"] = 300
        self.assertFalse(pai.get(API + "kid").json()["livre"])
        self.post(pai, "kid-done", 403, estrelas=3)
        self.post(pai, "login", 403, email="m@exemplo.test", senha=SENHA)  # outro adulto não encerra
        self.assertEqual(pai.get(API + "me").status_code, 401)
        self.post(pai, "login", email="k@exemplo.test", senha=SENHA)
        self.assertEqual(pai.get(API + "kid").status_code, 401)
        pessoa = pai.get(API + "family").json()["pessoas"][0]
        self.assertEqual((pessoa["nome"], pessoa["uso"][0]["segundos"], pessoa["uso"][0]["estrelas"]), ("Lia", 300, 3))
        falso = self.pessoa()
        falso.cookies.set("vz_kid", f"{crianca}.{int(time.time()) + 999}.{'0' * 64}")
        self.assertEqual(falso.get(API + "kid").status_code, 401)

    def test_tempo_do_adolescente(self):
        pai, filho = self.criar("n@exemplo.test", 40), self.criar("o@exemplo.test", 15)
        self.post(filho, "tick", 403)
        self.post(pai, "guardian-approve", codigo=self.post(filho, "guardian-request")["codigo"], declaro=True, liberar=[])
        menor = pai.get(API + "me").json()["vinculos"][0]["minor"]
        self.assertTrue(self.post(filho, "tick")["livre"])
        self.post(self.criar("p@exemplo.test", 40), "minutes", 404, tipo="teen", id=menor, minutos=30)
        self.post(filho, "minutes", 403, tipo="teen", id=menor, minutos=0)
        self.post(pai, "minutes", tipo="teen", id=menor, minutos=30)
        self.fake.tables["usage_days"][0]["seconds"] = 1800
        self.assertFalse(self.post(filho, "tick")["livre"])
        self.post(pai, "tick")
        self.assertEqual(len(self.fake.tables["usage_days"]), 1)  # adulto não é medido

    def test_progresso_entre_aparelhos(self):
        a = self.criar("q@exemplo.test", 30)
        b = self.pessoa()
        self.post(b, "login", email="q@exemplo.test", senha=SENHA)
        self.assertEqual(a.get(API + "progress").json(), {"versao": 0, "dados": None})
        self.post(a, "progress", base=0, dados={"xp": 5, "nome": "ação"})
        self.post(b, "progress", 409, base=0, dados={"xp": 1})
        self.assertEqual(b.get(API + "progress").json(), {"versao": 1, "dados": {"xp": 5, "nome": "ação"}})
        self.post(b, "progress", base=1, dados={"xp": 9})
        self.post(a, "progress", 409, base=1, dados={"xp": 6})
        self.assertEqual(a.get(API + "progress").json()["dados"]["xp"], 9)
        self.post(a, "progress", 422, base=2, dados=[1])
        self.post(a, "progress", 413, base=2, dados={"x": "a" * 2_000_001})
        self.assertEqual(self.pessoa().get(API + "progress").status_code, 401)
        self.assertEqual(self.criar("r@exemplo.test", 15).get(API + "progress").status_code, 403)
        self.assertIsNone(self.criar("s@exemplo.test", 30).get(API + "progress").json()["dados"])
        self.post(b, "logout")
        self.assertEqual((a.get(API + "me").status_code, b.get(API + "me").status_code), (200, 401))  # sair vale só neste aparelho
        self.post(b, "login", email="q@exemplo.test", senha=SENHA)
        self.post(a, "progress-remove")
        self.assertEqual(b.get(API + "progress").json()["versao"], 0)

    def test_excluir_conta(self):
        a, b = self.criar("t@exemplo.test", 30), self.criar("u@exemplo.test", 30)
        for c in (a, b):
            self.post(c, "child", apelido="Lia", nascimento=nasc(7), avatar=1, pin="4821", aceite=True, versao=accounts.TERMS)
            self.post(c, "progress", base=0, dados={"xp": 1})
        self.post(a, "account-remove", 422, email="u@exemplo.test")
        self.post(a, "account-remove", email="t@exemplo.test")
        self.assertEqual(a.get(API + "me").status_code, 401)
        self.assertEqual([len(self.fake.tables[t]) for t in ("accounts", "children", "progress")], [1, 1, 1])
        self.assertEqual(b.get(API + "progress").json()["versao"], 1)

    def test_login_social_pede_idade(self):
        for i, provedor in enumerate(("google", "apple", "spotify", "twitter")):
            c = self.pessoa()
            r = c.get(API + "social/" + provedor, follow_redirects=False)
            q = parse_qs(urlparse(r.headers["location"]).query)
            self.assertEqual((q["provider"], q["code_challenge_method"]), ([provedor], ["s256"]))
            self.assertEqual(q["redirect_to"], ["https://app-voice.vercel.app/api/v1/account/callback"])
            user = self.fake.new_user(f"s{i}@exemplo.test", confirmed=True)
            for codigo in (f"codigo-{i}-a", f"codigo-{i}-b"):
                self.fake.codes[codigo] = (user["id"], q["code_challenge"][0])
            intruso = self.pessoa()
            intruso.get(API + f"callback?code=codigo-{i}-a", follow_redirects=False)  # sem o segredo da aba
            self.assertEqual(intruso.get(API + "me").status_code, 401)
            c.get(API + f"callback?code=codigo-{i}-b", follow_redirects=False)
            self.assertTrue(c.get(API + "me").json()["falta_idade"])
            self.assertEqual(self.pode(c, "estudo"), 428)
            self.post(c, "birth", nascimento=nasc(25), aceite=True, versao=accounts.TERMS)
            self.post(c, "birth", 409, nascimento=nasc(30), aceite=True, versao=accounts.TERMS)
            self.assertEqual(self.pode(c, "estudo"), 200)
        with patch.dict(os.environ, VOZ_SOCIAL="google"):
            self.assertEqual(self.pessoa().get(API + "social/apple").status_code, 404)
        self.assertEqual(self.pessoa().get(API + "social/instagram").status_code, 404)

    def test_metricas_sem_identificador(self):
        c = self.pessoa()
        evento = dict(evento="etapa", etapa="cena-3", ms=1200, faixa="teen")
        self.assertEqual(c.post("/api/v1/metrics/onboarding", json=evento).status_code, 202)
        self.assertEqual(set(self.fake.tables["onboarding_events"][0]), {"step", "event", "ms", "band"})
        for troca in (dict(nome="Ana"), dict(ms=-1), dict(etapa="<b>"), dict(faixa="x")):
            self.assertEqual(c.post("/api/v1/metrics/onboarding", json={**evento, **troca}).status_code, 422)

    def test_desligado_sem_chaves(self):
        with patch.dict(os.environ, SUPABASE_SECRET_KEY=""):
            c = self.pessoa()
            self.assertFalse(c.get(API + "status").json()["enabled"])
            self.assertEqual(c.get(API + "me").status_code, 503)
            self.assertIn("const contasOnline=false", c.get("/comecar.js").text)
        self.assertIn("const contasOnline=true", self.pessoa().get("/comecar.js").text)


if __name__ == "__main__":
    unittest.main()
