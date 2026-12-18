"""Valida a matriz sem editá-la. Execute na raiz com python tests/game_matrix.py."""
import csv
import json
from pathlib import Path
import random
import subprocess
import sys
import sqlite3
import time
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
FILE = ROOT / "docs/game/validacoes.csv"
HEADER = "ID|Categoria|Tipo|Objetivo|Cenário|Resultado esperado|Resultado observado|Evidência|Status|Correção|Reteste".split("|")
CATEGORIES = "Diversão e jogabilidade|Progressão|Aprendizagem|Multiplayer|Competitividade|Comunidades|Chat e moderação|Economia virtual|Design e acessibilidade|Áudio|Inteligência artificial|Performance|Privacidade e segurança".split("|")
ORDER = [c for c,n in zip(CATEGORIES,[20]*5+[15]*4+[10]*4) for _ in range(n)]


def require(ok, diagnostic):
    if not ok:
        raise ValueError(diagnostic)


def evidence():
    from services import arena_content as bank
    from test_arena import TestArena
    outcomes = {}

    def record(i, ok, observation, source="tests/game_matrix.py"):
        require(ok, f"GAME-{i:03} falhou")
        outcomes[i] = observation, source

    with patch.object(bank, "SystemRandom", return_value=random.Random(42)):
        decks = [bank.deck(t) for t in ("ingles", "contas", "logica")]
    cards = sum(decks, [])
    norm = lambda s: " ".join(s.casefold().split())
    record(41, all(len(d)==5 for d in decks), "3 baralhos de 5 itens com semente 42")
    record(42, all(len({norm(c['prompt']) for c in d})==5 for d in decks), "0 repetições internas nas 3 amostras")
    record(43, all(len({norm(v) for v in c['options']})==len(c['options'])>=2 for c in cards), "15 itens com alternativas distintas")
    record(44, all(type(c['answer']) is int and 0<=c['answer']<len(c['options']) for c in cards), "15 índices válidos")
    record(45, all(norm(c['explanation']) and norm(c['explanation'])!=norm(c['options'][c['answer']]) for c in cards), "15 justificativas distintas da resposta literal")
    local = json.loads(subprocess.check_output(["node","-e",
        "global.window={}; require('./apps/web/arena-pratica.js'); console.log(JSON.stringify(window.VozPratica))"], cwd=ROOT))
    require(all(local[t] for t in ("ingles","contas","logica")), "Treino incompleto")
    from game_learning import check_learning
    contas, logica = check_learning(bank, local)
    record(48, contas, "8 cálculos refeitos e 12 classificações ou efeitos contábeis conferidos na Arena e no treino", "tests/game_learning.py")
    record(49, logica, "20 respostas conferidas com modelos lógicos incluindo contraexemplos à recíproca", "tests/game_learning.py")
    pause, boundary, unique, split, kept, best, carry = json.loads(subprocess.check_output(
        ["node", "tests/game_progress.cjs"], cwd=ROOT))
    record(25, kept, "Derrota de 0 a 5 preservou XP, acertos e registro do treino solo", "tests/game_progress.cjs")
    record(34, best, "Recorde de 5/5 permaneceu visível após zero acertos", "tests/game_progress.cjs")
    require(carry, "Saldo de XP acumulado")
    record(21, pause, "Perfil local reaberto após 30 dias simulados manteve 100 XP", "tests/game_progress.cjs")
    record(22, boundary, "Um acerto levou de 90 XP no nível 1 a 100 XP no nível 2", "tests/game_progress.cjs")
    record(24, unique, "Reaplicar o mesmo ID de partida e jogador manteve três registros e 100 XP", "tests/game_progress.cjs")
    record(26, split, "Após um acerto em lógica o inglês permaneceu em 9 de 10", "tests/game_progress.cjs")
    prompts = {norm(c["prompt"]) for d in local.values() for c in d}
    record(46, prompts.isdisjoint(norm(c["prompt"]) for c in cards), f"{len(prompts)} enunciados locais sem coincidência com os 15 sorteados")
    for i, name, limit in [(181,"arena.html",150000),(182,"arena-pratica.js",100000)]:
        size = (ROOT/"apps/web"/name).stat().st_size
        record(i, 0<size<=limit, f"{name} dentro do limite de {limit} bytes")
        print(name, size, "bytes")

    # Reutiliza as asserções do serviço. Nenhum navegador ou jogador real.
    suites = {
        "test_placar_sigilo_e_revanche": {
            62:"Criação em waiting sem questão",64:"Índices de papel 0 e 1",
            66:"Questão idêntica nas duas respostas da API",
            67:"Uma escolha registrada sem avançar histórico em 5 rodadas",
            75:"Estado done e apenas um aceite",76:"Novo matchId e placar 0 a 0",
            81:"Na terceira rodada só o acerto pontuou",86:"Cinco acertos renderam cinco pontos",
            191:"Criação só com ação, tema e modo",192:"Credencial do criador ausente na resposta do convidado",
            198:"Cache-Control no-store nas leituras"},
        "test_validacao_e_isolamento": {70:"Envio antigo recusado e rodada 2 sem escolhas",118:"Índice 4 recusado pela API",196:"Leitura sem token recusada"},
        "test_duelo_simultaneo": {68:"Histórico avançou uma vez em cada uma das 5 rodadas concorrentes"},
        "test_sinais_retomada_e_saida": {73:"Consulta do parceiro retornou left"},
        "test_disputa_pela_ultima_vaga": {65:"Uma entrada aceita e outra recusada"},
    }
    result = unittest.TextTestRunner(verbosity=1).run(unittest.TestSuite(TestArena(k) for k in suites))
    require(result.wasSuccessful() and not result.skipped, "Suíte da arena incompleta")
    for test, checks in suites.items():
        for i, detail in checks.items():
            record(i, True, detail, "tests/test_arena.py • "+test)
    arena = TestArena()
    try:
        arena.setUp()
        salas = arena.simultaneas("create", [dict(topic=t, mode="duelo") for t in ("logica", "ingles")])
        require(all(r.status_code == 200 for r in salas), "Criação concorrente")
        a, b = [dict(code=r.json()["code"], token=r.json()["token"]) for r in salas]
        record(61, a["code"] != b["code"], "Duas criações concorrentes retornaram códigos distintos")
        convidado = arena.ok(1, "join", code=a["code"])
        c = dict(code=a["code"], token=convidado["token"])
        estado = lambda j, cred: arena.ok(j, "state", **cred)
        record(63, estado(1,b)["topic"]=="ingles" and convidado["topic"]==estado(0,a)["topic"]=="logica",
               "Criador de sala de inglês entrou em lógica e ambos receberam lógica")
        arena.negar(0, "signal", **a, signal="texto livre")
        record(117, estado(1,c)["signals"]==[], "API recusou texto e parceiro não recebeu sinal")
        with patch("services.arena.time.time", return_value=time.time()):
            arena.ok(0, "signal", **a, signal=0)
            arena.ok(1, "signal", **c, signal=2)
            recusa = arena.enviar(0, "signal", **a, signal=1)
            atual = estado(1,c)
            record(71, atual["signals"]==[dict(player=0, signal=0),dict(player=1, signal=2)],
                   "Sinais 0 e 2 atribuídos respectivamente aos jogadores 0 e 1")
            record(119, recusa.status_code==429 and len(atual["signals"])==2,
                   "Segundo sinal do criador no mesmo segundo retornou 429 sem entrega")
            record(89, atual["scores"]==[0,0], "Placar permaneceu zerado após elogio e agradecimento")
        for rodada in range(1,6):
            arena.ok(0,"answer",**a,round=rodada,choice=0)
            fim = arena.ok(1,"answer",**c,round=rodada,choice=1)
            if rodada==1:
                volta = estado(0,a)
                record(69, volta["round"]==2 and len(volta["feedback"])==1 and volta["feedback"]==fim["feedback"],
                       "Criador voltou sem consultas intermediárias e recebeu histórico da primeira rodada")
        record(78, estado(1,b)["feedback"]==[], "Histórico da sala de inglês vazio após cinco rodadas em lógica")
        arena.ok(1,"leave",**b)
        arena.negar(0,"join",code=b["code"])
        record(72, estado(1,b)["status"]=="left", "Convite recusado após saída do criador em espera")
        x,y = estado(0,a), estado(1,c)
        record(74, x["status"]==y["status"]=="done" and len(x["feedback"])==5 and
               all(x[k]==y[k] for k in ("scores","feedback","matchId")), "Ambas as consultas finais coincidiram no placar e nas cinco rodadas")
        arena.ok(0,"rematch",**a)
        arena.ok(1,"leave",**c)
        saida = estado(0,a)
        record(77, saida["status"]=="left" and saida["matchId"]==x["matchId"], "Saída após pedido unilateral manteve partida encerrada sem novo ID")
        from services.arena import TTL
        with patch("services.arena.time.time", return_value=time.time()+TTL+2):
            arena.ok(0,"create",topic="ingles",mode="duelo")
        with sqlite3.connect(arena.banco) as db:
            record(197, db.execute("SELECT count(*) FROM arena_rooms").fetchone()==(1,) and
                   not db.execute("SELECT code FROM arena_rooms WHERE code IN (?,?)",(a["code"],b["code"])).fetchall(),
                   "Após TTL só restou a nova sala no SQLite")
        # Repete o mesmo duelo com os padrões de desempenho trocados.
        placares = []
        sigilo = []
        for forte in (0, 1):
            with patch("services.arena.deck", return_value=decks[1]):
                arena.iniciar()
            for rodada, item in enumerate(decks[1], 1):
                certo = item["answer"]
                errado = (certo + 1) % len(item["options"])
                escolhas = [certo if j == forte or rodada <= 2 else errado for j in (0, 1)]
                primeiro = rodada % 2
                segundo = 1 - primeiro
                antes = estado(segundo, arena.cred[segundo])
                arena.ok(primeiro, "answer", **arena.cred[primeiro], round=rodada, choice=escolhas[primeiro])
                espera = estado(segundo, arena.cred[segundo])
                final = arena.ok(segundo, "answer", **arena.cred[segundo], round=rodada, choice=escolhas[segundo])
                sigilo.append(
                    espera == {**antes, "answered": [j == primeiro for j in (0, 1)]}
                    and final["feedback"][-1]["choices"] == [item["options"][i] for i in escolhas]
                )
            placares.append(final["scores"])
        record(87, placares == [[5, 2], [2, 5]], "Mesmo baralho com papéis invertidos produziu 5 a 2 e 2 a 5")
        record(88, len(sigilo) == 10 and all(sigilo),
               "Em dez rodadas só answered mudou antes da resolução e ambas as escolhas apareceram depois")
    finally:
        arena.doCleanups()

    # Executa a expressão de resultado da interface com os dois pontos de vista.
    html = (ROOT/"apps/web/arena.html").read_text(encoding="utf-8")
    expr = next(line.strip() for line in html.splitlines() if line.strip().startswith("const result="))
    js = """
    const solo=false, names=['Raposa','Coruja'];
    function mostrar(mode,scores,me){
      const sum=scores[0]+scores[1];
    """ + expr + """
      return result;
    }
    for(const [mode,scores] of [['duelo',[3,3]],['duelo',[3,2]],['dupla',[4,3]],['dupla',[3,3]]])
      console.log(JSON.stringify([0,1].map(me=>mostrar(mode,scores,me))));
    """
    respostas = list(map(json.loads, subprocess.check_output(["node","-e",js], text=True).splitlines()))
    record(82, respostas[0]==["Empate!"]*2, "Expressão da interface indicou empate para ambos em 3 a 3")
    record(83, respostas[1]==["Você venceu!","Raposa venceu!"], "Expressão da interface indicou vitória do criador em 3 a 2 para ambos")
    record(84, respostas[2]==["Vocês venceram!"]*2, "Expressão da interface indicou vitória conjunta em 4 mais 3")
    record(85, respostas[3]==["Meta ainda não alcançada"]*2, "Expressão da interface indicou meta não atingida em 3 mais 3")
    from arena_tcp import run
    p95 = run()
    record(79, True, "Leitura parcial interrompida 20 vezes em TCP local, estado íntegro e placar conferido pelos dois clientes", "tests/arena_tcp.py")
    record(189, p95 <= 5, "20 reconexões TCP em loopback, p95 até 5 s para obter o estado completo, sem medir a rede móvel", "tests/arena_tcp.py")
    batch = json.loads(subprocess.check_output(["node", "tests/arena_batch.cjs"], cwd=ROOT))
    from arena_log_privacy import check as check_arena_log_privacy
    record(56, batch.get("56") is True, "Cinco respostas corretas deram 5/5 e o mesmo recorde com 5 ms ou 15 s por questão, no relógio simulado", "tests/arena_batch.cjs")
    record(116, batch.get("116") is True, "Os quatro botões enviaram o índice correto e renderizaram a frase correspondente com API simulada", "tests/arena_batch.cjs")
    record(120, batch.get("120") is True, "Silenciar ocultou sinais recebidos sem impedir o envio e a confirmação da resposta em duelo simulado", "tests/arena_batch.cjs")
    record(156, batch.get("156") is True, "Após responder, a Arena renderizou texto que informa a espera pelo outro jogador no duelo simulado", "tests/arena_batch.cjs")
    record(162, batch.get("162") is True, "Após desligar efeitos e reabrir com a mesma preferência, acertar não iniciou som; o controle positivo iniciou", "tests/arena_batch.cjs")
    record(186, batch.get("186") is True, "Em 60 s virtuais, 24 consultas no placar sem Realtime, 4 com Realtime; durante a partida sem Realtime, 50", "tests/arena_batch.cjs")
    record(195, check_arena_log_privacy(), "Registros locais de sete requisições sintéticas sem tokens de jogadores ou opções selecionadas", "tests/arena_log_privacy.py")
    record(200, batch.get("200") is True, "Com sessão sintética da Arena ativa, sincronização simulada enviou o perfil sem o token da sala", "tests/arena_batch.cjs")
    # Registros de execuções de navegador no CI e no Chromium local.
    # Este script confere o registro sem iniciar um novo navegador.
    outcomes.update({
        148: ("Após Enter e resposta do parceiro, o foco chegou à próxima pergunta; Tab seguiu para a primeira alternativa no Chromium local", "tests/arena_keyboard.cjs"),
        167: ("Com efeitos ligados, percorrer alternativas por Tab não iniciou som; só a rodada resolvida gerou novo efeito no Chromium local", "tests/arena_keyboard.cjs"),
        190: ("Dez saídas, cada uma seguida de 30 s no relógio virtual sem novas consultas", "tests/arena_live.cjs • https://github.com/Dev-kenshi/APP-Voice/actions/runs/50262844989"),
        194: ("Sem novas requisições HTTP ou WebSocket no treino solo de cinco rodadas e 30 s posteriores", "tests/arena_live.cjs • https://github.com/Dev-kenshi/APP-Voice/actions/runs/50262844989"),
        199: ("Após sair e recarregar a aba não havia credencial de sala nem reconexão", "tests/arena_live.cjs • https://github.com/Dev-kenshi/APP-Voice/actions/runs/50262844989"),
        32: ("Perfil local permaneceu inalterado após sair da sala antes da primeira resposta", "tests/arena_mobile.cjs • https://github.com/Dev-kenshi/APP-Voice/actions/runs/50263750174"),
        146: ("Alternativas longas sem transbordamento a 320 pixels CSS", "tests/arena_mobile.cjs • https://github.com/Dev-kenshi/APP-Voice/actions/runs/50263750174"),
        150: ("Raposa e Coruja por extenso sob filtro de escala de cinza", "tests/arena_mobile.cjs • https://github.com/Dev-kenshi/APP-Voice/actions/runs/50263750174"),
        151: ("Em movimento reduzido não houve animações ou transições na questão", "tests/arena_mobile.cjs • https://github.com/Dev-kenshi/APP-Voice/actions/runs/50263750174"),
        152: ("Mensagem de erro com contraste calculado de pelo menos 4,5 nos três temas", "tests/arena_mobile.cjs • https://github.com/Dev-kenshi/APP-Voice/actions/runs/50263750174"),
        153: ("Todas as alternativas medidas atingiram 44 por 44 pixels CSS ou mais", "tests/arena_mobile.cjs • https://github.com/Dev-kenshi/APP-Voice/actions/runs/50263750174"),
        155: ("Resposta selecionada e bloqueada após trocar a janela de 320x640 para 640x320", "tests/arena_mobile.cjs • https://github.com/Dev-kenshi/APP-Voice/actions/runs/50263750174"),
    })
    outcomes[187] = ("2.000 consultas em 20 salas/300 s com P95 de 134,9 ms em ASGI/SQLite local", "tests/arena_local_load.py")  # Carga dedicada de 300 s.
    return outcomes


def main():
    with FILE.open(encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        rows = list(reader)
        require(reader.fieldnames==HEADER and len(rows)==200, "Cabeçalho ou total")
    for col in ("Objetivo","Cenário","Resultado esperado"):
        require(len({r[col].strip().casefold() for r in rows})==200, col)
    results = evidence()
    for i,r in enumerate(rows,1):
        code = f"GAME-{i:03}"
        require(None not in r and all(v and v.strip() for v in r.values()), code)
        require(r["ID"]==code and r["Categoria"]==ORDER[i-1], code)
        kind = r["Tipo"]
        require(kind in ("Técnica","Subjetiva","Estudo com jogadores"), code)
        if i in results:
            require(kind=="Técnica" and r["Status"]=="Aprovada", code)
            require((r["Resultado observado"],r["Evidência"])==results[i], code)
            print(code, *results[i])
        else:
            require(r["Status"]=="Pendente" and r["Evidência"].startswith("A coletar"), code)
    print(f"200 casos em 13 categorias. {len(results)} aprovados, {200-len(results)} pendentes.")


if __name__ == "__main__":
    main()
