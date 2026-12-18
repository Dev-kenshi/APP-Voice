"""Somente no Supabase CLI efêmero do CI. Sem segredos da aplicação."""
import json
import os
from pathlib import Path
import secrets
import subprocess
import sys
from unittest.mock import patch

from fastapi.testclient import TestClient
from websockets.sync.client import connect

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from services import arena_supabase, accounts

API = "/api/v1/account/"


def send(c, path, **data):
    res = c.post(path, json=data)
    if res.status_code != 200:
        raise RuntimeError(f"{path} {data.get('action','')} HTTP {res.status_code}")
    return res.json()


def play(a, b, public):
    def move(c, action, **data):
        return send(c, "/api/arena", action=action, **data)
    room = move(a, "create", topic="contas", mode="duelo")
    guest = move(b, "join", code=room["code"])
    x,y = [{k:r[k] for k in ("code","token","matchId")} for r in (room,guest)]
    assert x["token"] != y["token"]
    channel = "realtime:" + guest["live"]["channel"]
    with connect("ws://127.0.0.1:54321/realtime/v1/websocket?apikey="+public+"&vsn=1.0.0",open_timeout=8) as ws:
        ws.send(json.dumps(dict(topic=channel,event="phx_join",payload={"config":{"private":False,"broadcast":{"self":False}}},ref="1")))
        assert json.loads(ws.recv(timeout=8))["payload"]["status"]=="ok"
        for i in range(1,6):
            assert move(a,"state",**x)["question"] == move(b,"state",**y)["question"]
            move(a,"answer",**x,round=i,choice=0)
            if i==1:
                for _ in range(5):
                    msg=json.loads(ws.recv(timeout=8))
                    if msg["event"]=="broadcast":
                        assert msg["payload"]["event"]=="move" and msg["payload"]["payload"]=={"by":0}
                        break
                else:
                    raise AssertionError("Faltou aviso Realtime")
            end=move(b,"answer",**y,round=i,choice=1)
    assert end["status"]=="done" and len(end["feedback"])==5
    scores=[sum(q["correct"]==q["choices"][i] for q in end["feedback"]) for i in (0,1)]
    assert scores==end["scores"]==move(a,"state",**x)["scores"]
    move(a,"rematch",**x)
    assert move(b,"rematch",**y)["matchId"]!=room["matchId"]
    print("Realtime, cinco rodadas, placar e revanche OK")


def main():
    if os.getenv("GITHUB_ACTIONS")!="true" or os.getenv("RUNNER_ENVIRONMENT")!="github-hosted":
        sys.exit("Requer runner descartável do GitHub")
    cfg=json.loads(subprocess.check_output(["supabase","status","-o","json"],stderr=subprocess.DEVNULL))
    assert cfg["API_URL"]=="http://127.0.0.1:54321"
    config=(cfg["API_URL"],cfg["SERVICE_ROLE_KEY"],cfg["ANON_KEY"])
    with patch.object(arena_supabase,"config",return_value=config):
        import app
        def client():
            return TestClient(app.app,base_url="https://testserver")
        with client() as a,client() as b,client() as other:
            for c,name in [(a,"alfa"),(b,"beta")]:
                login=dict(email=name+"@example.com",senha="T9!"+secrets.token_hex(16))
                send(c,API+"signup",**login,nascimento="1990-01-01",aceite=True,versao=accounts.TERMS)
                send(c,API+"login",**login)
                if c is a:
                    send(other,API+"login",**login)
            print("Duas contas e três sessões OK",flush=True)
            send(a,API+"progress",base=0,dados={"xp":31})
            assert other.get(API+"progress").json()["dados"]=={"xp":31}
            assert b.get(API+"progress").json()["dados"] is None
            assert other.post(API+"progress",json={"base":0,"dados":{"xp":0}}).status_code==409
            print("Sincronização, isolamento e conflito OK",flush=True)
            play(a,b,config[2])
            for c in (a,b):
                send(c,API+"logout")
                assert c.get(API+"progress").status_code==401


if __name__=="__main__":
    main()
