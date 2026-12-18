"""Somente loopback e SQLite temporário. Não usa contas externas."""
import json
import os
import socket
import tempfile
import threading
import time
from http.client import HTTPConnection
from unittest.mock import patch

import uvicorn
from fastapi import FastAPI
from services import arena


def run():
    app = FastAPI()
    app.include_router(arena.router)
    with tempfile.TemporaryDirectory() as folder, patch.dict(os.environ, VOZ_ARENA_DB=folder+"/test.db"), \
            patch.object(arena.cloud, "config", return_value=None), socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        server = uvicorn.Server(uvicorn.Config(app, log_level="error", lifespan="off", ws="none"))
        thread = threading.Thread(target=server.run, kwargs={"sockets": [sock]}, daemon=True)
        thread.start()
        try:
            deadline = time.monotonic()+5
            while not server.started:
                if not thread.is_alive() or time.monotonic() > deadline:
                    raise RuntimeError("Servidor local indisponível")
                time.sleep(.01)
            return duel(sock.getsockname())
        finally:
            server.should_exit = True
            thread.join(5)


def duel(address):
    def post(action, cut=False, **data):
        conn = HTTPConnection(*address, timeout=5)
        try:
            conn.request("POST", "/api/arena", json.dumps(dict(action=action, **data)),
                         {"Content-Type": "application/json"})
            resp = conn.getresponse()
            if resp.status != 200:
                raise RuntimeError(f"{action}: HTTP {resp.status}")
            if cut:
                if resp.read(1) != b"{" or resp.isclosed():
                    raise RuntimeError("Não houve leitura parcial")
                resp.close()
                return
            return json.loads(resp.read())
        finally:
            conn.close()

    first = post("create", topic="contas", mode="duelo")
    second = post("join", code=first["code"])
    keys = [{k: p[k] for k in ("code", "token", "matchId")} for p in (first, second)]
    if keys[0]["token"] == keys[1]["token"]:
        raise RuntimeError("Sessões iguais")
    times = []
    for n in range(1, 6):
        for j in range(4):
            player = keys[j % 2]
            before = post("state", **player)
            post("state", cut=True, **player)
            start = time.perf_counter()
            after = post("state", **player)
            times.append(time.perf_counter()-start)
            if before != after or after["round"] != n or after["status"] != "playing":
                raise RuntimeError("Estado divergente após reconexão")
        post("answer", **keys[0], round=n, choice=0)
        end = post("answer", **keys[1], round=n, choice=1)
    scores = [sum(f["choices"][i] == f["correct"] for f in end["feedback"]) for i in range(2)]
    for key in keys:
        result = post("state", **key)
        if result["status"] != "done" or result["scores"] != scores or len(result["feedback"]) != 5:
            raise RuntimeError("Resultado inconsistente")
    p95 = sorted(times)[18]
    print(f"TCP local: 20 retomadas, p95 {p95*1000:.2f} ms, placar {scores}")
    return p95
