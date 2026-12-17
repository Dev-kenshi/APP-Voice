"""Na raiz, rode python -m unittest discover -s tests -p test_arena.py -v."""
import os
import tempfile
import time
import unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from threading import Barrier
from unittest.mock import patch

from fastapi import FastAPI
from fastapi.testclient import TestClient

import sys
sys.path.insert(0, str(Path(__file__).resolve().parent))
from services.arena import TTL, router
from supabase_fake import ENV, Fake


def cliente():
    app = FastAPI()
    app.include_router(router)
    return TestClient(app)


class TestArena(unittest.TestCase):
    def setUp(self):
        pasta = tempfile.TemporaryDirectory()
        self.addCleanup(pasta.cleanup)
        self.banco = Path(pasta.name) / "arena.sqlite"
        ambiente = patch.dict(os.environ, VOZ_ARENA_DB=str(self.banco))
        ambiente.start()
        self.addCleanup(ambiente.stop)
        self.clientes = [cliente(), cliente()]
        for c in self.clientes:
            self.addCleanup(c.close)

    def enviar(self, jogador, acao, **dados):
        return self.clientes[jogador].post("/api/arena", json={"action": acao, **dados})

    def ok(self, jogador, acao, **dados):
        resposta = self.enviar(jogador, acao, **dados)
        self.assertEqual(resposta.status_code, 200, resposta.text)
        self.assertEqual(resposta.headers.get("cache-control"), "no-store")
        return resposta.json()

    def negar(self, jogador, acao, **dados):
        resposta = self.enviar(jogador, acao, **dados)
        self.assertTrue(400 <= resposta.status_code < 500, resposta.text)
        self.assertIsInstance(resposta.json()["detail"], str)

    def iniciar(self, tema="contas", modo="duelo"):
        a = self.ok(0, "create", topic=tema, mode=modo)
        self.assertEqual(a["status"], "waiting")
        self.assertIsNone(a["question"])
        b = self.ok(1, "join", code=a["code"])
        self.assertEqual((a["me"], b["me"]), (0, 1))
        self.assertNotEqual(a["token"], b["token"])
        self.assertNotIn(a["token"], str(b))
        self.assertEqual(b["status"], "playing")
        self.assertEqual((b["topic"], b["mode"], b["total"]), (tema, modo, 5))
        self.cred = [dict(code=a["code"], token=p["token"]) for p in (a, b)]
        self.assertEqual(self.ok(0, "state", **self.cred[0])["question"], b["question"])
        return b

    def test_placar_sigilo_e_revanche(self):
        perguntas = [
            dict(prompt=f"{i} + 1?", options=[str(i), str(i+1), str(i+2)],
                 answer=1, explanation=f"O sucessor de {i} é {i+1}.")
            for i in range(1, 6)
        ]
        with patch("services.arena.deck", return_value=perguntas):
            partida = self.iniciar(modo="dupla")
        a, b = self.cred
        for rodada, item in enumerate(perguntas, 1):
            self.assertEqual(partida["round"], rodada)
            self.assertEqual(partida["question"], {k: item[k] for k in ("prompt", "options")})
            self.ok(0, "answer", **a, round=rodada, choice=1)
            espera = self.ok(1, "state", **b)
            self.assertEqual(espera["answered"], [True, False])
            self.assertEqual(espera["scores"], partida["scores"])
            self.assertEqual(espera["feedback"], partida["feedback"])
            self.assertNotIn(item["explanation"], str(espera))
            self.assertNotIn(a["token"], str(espera))
            escolha = int(rodada <= 2)
            partida = self.ok(1, "answer", **b, round=rodada, choice=escolha)
            self.assertEqual(partida["scores"], [rodada, min(2, rodada)])
            self.assertEqual(len(partida["feedback"]), rodada)
            self.assertEqual(partida["feedback"][-1], {
                "prompt": item["prompt"], "explanation": item["explanation"],
                "correct": item["options"][1],
                "choices": [item["options"][1], item["options"][escolha]],
            })
        self.assertEqual(partida["status"], "done")
        self.assertIsNone(partida["question"])
        pedido = self.ok(0, "rematch", **a)
        self.assertEqual(pedido["status"], "done")
        self.assertEqual(pedido["rematch"], [True, False])
        nova = self.ok(1, "rematch", **b)
        self.assertNotEqual(nova["matchId"], partida["matchId"])
        self.assertEqual((nova["status"], nova["round"]), ("playing", 1))
        self.assertEqual(nova["scores"], [0, 0])
        self.assertEqual(nova["feedback"], [])
        self.assertEqual(nova["rematch"], [False, False])
        self.negar(0, "answer", **a, matchId=partida["matchId"], round=1, choice=0)

    def test_expiracao_e_privacidade(self):
        self.iniciar()
        for cred in self.cred:
            self.assertNotIn(cred["token"].encode(), self.banco.read_bytes())
        self.negar(0, "signal", **self.cred[0], signal=1, text="Mensagem livre")
        with patch("services.arena.time.time", return_value=time.time() + TTL + 1):
            resposta = self.enviar(0, "state", **self.cred[0])
            self.assertEqual(resposta.status_code, 404)
        self.negar(1, "state", **self.cred[1])

    def test_sinais_retomada_e_saida(self):
        self.iniciar("ingles")
        a, b = self.cred
        self.ok(1, "signal", **b, signal=2)
        self.assertTrue(self.banco.is_file())
        with cliente() as novo:
            estado = novo.post("/api/arena", json={"action": "state", **a}).json()
        self.assertEqual(estado["signals"], [{"player": 1, "signal": 2}])
        self.ok(0, "leave", **a)
        self.assertEqual(self.ok(1, "state", **b)["status"], "left")
        self.negar(1, "answer", **b, round=1, choice=0)

    def test_validacao_e_isolamento(self):
        self.negar(0, "create", topic="livre", mode="duelo")
        self.negar(0, "create", topic="logica", mode="livre")
        self.iniciar()
        a, b = self.cred
        outra = self.ok(0, "create", topic="logica", mode="duelo")
        self.negar(0, "state", code=a["code"], token=outra["token"])
        self.negar(0, "state", code=a["code"])
        self.negar(0, "rematch", **a)
        self.negar(0, "signal", **a, signal=4)
        for escolha in (-1, 999, True, "0"):
            self.negar(0, "answer", **a, round=1, choice=escolha)
        self.negar(0, "answer", **a, round=2, choice=1)
        self.ok(0, "answer", **a, round=1, choice=0)
        self.negar(0, "answer", **a, round=1, choice=1)
        resultado = self.ok(1, "answer", **b, round=1, choice=0)
        self.negar(0, "answer", **a, round=1, choice=0)
        self.assertEqual(resultado["round"], 2)
        self.assertEqual(self.ok(1, "state", **b)["answered"], [False, False])

    def simultaneas(self, acao, dados):
        barreira = Barrier(2, timeout=5)

        def executar(i):
            barreira.wait()
            return self.enviar(i, acao, **dados[i])

        with ThreadPoolExecutor(max_workers=2) as executor:
            return list(executor.map(executar, range(2)))

    def test_disputa_pela_ultima_vaga(self):
        sala = self.ok(0, "create", topic="contas", mode="duelo")
        respostas = self.simultaneas("join", [{"code": sala["code"]}] * 2)
        self.assertEqual(sorted(r.status_code // 100 for r in respostas), [2, 4])
        vencedor = next(r.json() for r in respostas if r.status_code == 200)
        self.assertEqual(vencedor["me"], 1)

    def test_duelo_simultaneo(self):
        estado = self.iniciar("logica")
        placar = [0, 0]
        for rodada in range(1, 6):
            opcoes = estado["question"]["options"]
            respostas = self.simultaneas("answer", [
                dict(cred, round=rodada, choice=i) for i, cred in enumerate(self.cred)
            ])
            self.assertEqual([r.status_code for r in respostas], [200, 200])
            estado = self.ok(0, "state", **self.cred[0])
            self.assertEqual(len(estado["feedback"]), rodada)
            retorno = estado["feedback"][-1]
            self.assertEqual(retorno["choices"], opcoes[:2])
            self.assertIn(retorno["correct"], opcoes)
            for i in range(2):
                placar[i] += opcoes[i] == retorno["correct"]
            self.assertEqual(estado["scores"], placar)
        self.assertEqual(estado["status"], "done")


class TestArenaSupabase(TestArena):
    """Repete todas as regras da sala com o armazenamento do Supabase simulado."""

    def setUp(self):
        super().setUp()
        self.banco = Fake()
        for p in (patch.dict(os.environ, ENV), patch("services.arena_supabase._client", self.banco.client)):
            p.start()
            self.addCleanup(p.stop)

    def test_aviso_sem_segredos(self):
        partida = self.iniciar()
        self.assertEqual(partida["live"]["url"], "wss://teste.supabase.co")
        self.assertNotIn(ENV["SUPABASE_SECRET_KEY"], str(partida))
        self.banco.sent.clear()
        self.ok(0, "state", **self.cred[0])
        self.assertEqual(self.banco.sent, [])
        self.ok(0, "answer", **self.cred[0], round=1, choice=0)
        self.assertEqual(self.banco.sent, [{"topic": partida["live"]["channel"], "event": "move",
                                            "payload": {"by": 0}, "private": False}])

    def test_csp_libera_so_o_projeto(self):
        import app
        with patch.object(app, "ARENA_ENABLED", True), TestClient(app.app) as c:
            r = c.get("/arena.html")
            self.assertIn("connect-src 'self' wss://teste.supabase.co; frame", r.headers["content-security-policy"])
            self.assertIn('data-rooms="on"', r.text)
            self.assertIn("Abrir Arena", c.get("/atlas.js").text)

    def test_supabase_fora_do_ar(self):
        self.banco.down = True
        self.assertEqual(self.enviar(0, "create", topic="contas", mode="duelo").status_code, 503)

    def test_chave_incompleta_nao_liga(self):
        from services.arena_supabase import config
        with patch.dict(os.environ, SUPABASE_PUBLISHABLE_KEY=""):
            self.assertIsNone(config())
        with patch.dict(os.environ, SUPABASE_PUBLISHABLE_KEY=ENV["SUPABASE_SECRET_KEY"]):
            self.assertIsNone(config())


if __name__ == "__main__":
    unittest.main()
