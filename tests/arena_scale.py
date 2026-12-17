"""python tests/arena_scale.py > docs/game/escala.md. Somente ASGI em memória e SQLite temporário."""
import os
import platform
import random
import sqlite3
import sys
import tempfile
import time
from collections import deque
from math import ceil
from pathlib import Path
from statistics import mean
from unittest.mock import patch

import fastapi
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from services import arena, arena_content

DURACAO = 120
INTERVALO = 1.2
LIMITE = 2000
TEMAS = ("ingles", "contas", "logica")


def medir(cliente):
    inicio = time.perf_counter()
    tempos = []
    consultas, jogadas = [], []

    def post(acao, **dados):
        antes = time.perf_counter()
        resposta = cliente.post("/api/arena", json=dict(action=acao, **dados))
        tempos.append((time.perf_counter() - antes) * 1000)
        resposta.raise_for_status()
        amostra = consultas if acao == "state" else jogadas
        amostra.append(len(resposta.content))
        return resposta.json()

    for tema in TEMAS * 4:
        sala = post("create", topic=tema, mode="duelo")
        visita = post("join", code=sala["code"])
        dupla = [dict(code=p["code"], token=p["token"], matchId=p["matchId"])
                 for p in (sala, visita)]
        for rodada in range(1, 6):
            post("state", **dupla[0])
            post("answer", **dupla[0], round=rodada, choice=0)
            post("state", **dupla[1])
            resultado = post("answer", **dupla[1], round=rodada, choice=1)
        assert resultado["status"] == "done" and len(resultado["feedback"]) == 5
        post("leave", **dupla[0])
    return consultas, jogadas, sorted(tempos), time.perf_counter() - inicio


def numero(n, casas=0):
    return f"{n:,.{casas}f}".translate(str.maketrans(",.", ".,"))


def ocupacao(salas):
    """Avança três prazos de retenção, removendo lotes expirados antes de criar salas."""
    lotes = deque()
    pico = 0
    primeira_recusa = None
    for segundo in range(0, 3 * arena.TTL, DURACAO):
        while lotes and lotes[0] <= segundo:
            lotes.popleft()
        lotes.append(segundo + DURACAO + arena.TTL)
        pico = max(pico, len(lotes) * salas)
        if pico > LIMITE and primeira_recusa is None:
            primeira_recusa = segundo
    assert pico == salas * ceil((DURACAO + arena.TTL) / DURACAO)
    if primeira_recusa is None:
        return pico, "sem bloqueio"
    return pico, numero(primeira_recusa / 60) + " min" if primeira_recusa else "imediato"


def simular(jogadores, consultas, jogadas):
    salas = jogadores // 2
    novas = salas / DURACAO
    polling = jogadores / INTERVALO
    acoes = novas * 13
    saida = (polling * mean(consultas) + acoes * mean(jogadas)) * 3600 / 1e9
    registros, bloqueio = ocupacao(salas)
    return (f"| {numero(jogadores)} | {numero(salas)} | {numero(novas * 60)} | "
            f"{numero(polling)} | {numero(acoes, 1)} | {numero(polling + acoes, 1)} | "
            f"{numero(saida, 2)} | {numero(registros)} | {bloqueio} |")


def main():
    app = fastapi.FastAPI()
    app.include_router(arena.router)
    sorteio = random.Random(42)
    with tempfile.TemporaryDirectory() as pasta, patch.dict(
        os.environ, VOZ_ARENA_DB=str(Path(pasta) / "teste.sqlite")
    ), patch.object(
        arena_content, "SystemRandom", return_value=sorteio
    ), TestClient(app) as cliente:
        consultas, jogadas, tempos, duracao = medir(cliente)
    n = len(tempos)
    assert len(consultas) == 120 and len(jogadas) == 156
    print(f"""# Arena • demanda e limites de um servidor local

## Medição executada

Execute `python tests/arena_scale.py` na raiz do projeto. O script usa o roteador da Arena com TestClient em processo e um arquivo temporário SQLite. As perguntas e alternativas usam semente 42 apenas no teste. O tempo varia a cada execução.

- Python {platform.python_version()}, FastAPI {fastapi.__version__}, SQLite {sqlite3.sqlite_version}. Um cliente sequencial, 12 partidas completas com dois tokens cada, quatro por tema, sem pausas.
- {n} respostas HTTP bem-sucedidas em {numero(duracao, 3)} s. Vazão observada de {numero(n / duracao, 1)} pedidos/s. Latência por pedido incluindo TestClient, mediana de {numero(tempos[ceil(n * .5)-1], 2)} ms e p95 de {numero(tempos[ceil(n * .95)-1], 2)} ms.
- 120 consultas de estado, uma antes e outra depois da primeira resposta por rodada. Corpo JSON médio de {numero(mean(consultas), 1)} bytes, entre {min(consultas)} e {max(consultas)} bytes. As 156 ações tiveram média de {numero(mean(jogadas), 1)} bytes.

A amostra mede o caminho local com pouca disputa e banco pequeno. Não mede rede, conexões simultâneas, saturação, estabilidade prolongada ou capacidade de produção.

## Projeção de demanda sem bloqueios

Hipótese de ocupação contínua. Cada dupla usa uma sala nova por {DURACAO} s, com uma criação, uma entrada, dez respostas e uma saída. Cada jogador mantém a aba ativa e consulta o estado a cada {numero(INTERVALO, 1)} s. Com a aba em segundo plano, o intervalo previsto é de 3,5 s. Ignoram-se pausas, erros, sinais, revanche, tempo de rede e espera pelo parceiro.

| Jogadores | Salas ativas | Novas/min | Consultas/s | Ações/s | Total/s | GB enviados/h | Registros necessários | Primeira recusa por lotação |
|---:|---:|---:|---:|---:|---:|---:|---:|:---|""")
    for jogadores in (100, 1000, 10000, 100000):
        print(simular(jogadores, consultas, jogadas))
    print(f"""
As taxas são médias por ciclo. Para cada tipo de pedido, multiplicamos pedidos/s pelo tamanho médio medido e por 3.600. Dividimos por 10⁹ para obter GB decimais de respostas JSON, sem cabeçalhos, TLS, arquivos estáticos, uploads ou compressão.

## Onde o piloto para

- Cada sala ocupa um registro durante a partida e por mais {arena.TTL // 60} minutos após a última alteração. A necessidade estabilizada é o número de salas ativas mais as criações durante esse prazo. A simulação percorre seis horas, começando com um banco vazio e removendo lotes expirados antes de cada onda de criação a cada dois minutos. Registra a primeira recusa e continua calculando a demanda sem teto. O teto de {numero(LIMITE)} registros inclui partidas encerradas. Uma revanche reutiliza a sala e diminui a taxa de criação.
- A tabela calcula a procura antes das recusas. O processo também limita endereços distintos por minuto a 4.096 e cada IP a 600 pedidos, 20 criações e 40 entradas por minuto. Uma escola na mesma rede pode atingir esses limites muito antes da lotação.
- O servidor usa `BEGIN IMMEDIATE` inclusive nas consultas. Uma consulta pode disputar a escrita com uma resposta. Antes de ampliar o piloto, separar a limpeza de expirados das leituras, reduzir a retenção de salas encerradas e medir atrasos, conflitos, erros 429/503 e reconexões em ambiente de teste autorizado. Dobrar o intervalo reduz pela metade as consultas e aumenta o tempo de espera por novidades.
- Se persistir a disputa, comparar notificações de mudança e transações por sala em um banco compartilhado. Validar que duas respostas simultâneas avançam uma rodada só. Nenhum dos quatro volumes foi aplicado a um servidor em rede e nenhum serviço foi contratado.""")


if __name__ == "__main__":
    main()
