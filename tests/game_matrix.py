"""Valida a matriz sem editá-la. Execute na raiz com python tests/game_matrix.py."""
import csv
import json
from pathlib import Path
import random
import subprocess
import sys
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
