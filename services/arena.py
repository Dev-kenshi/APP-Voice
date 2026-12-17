"""Salas privadas da Arena. Só o servidor escolhe as questões e atribui pontos."""
from contextlib import closing
from hashlib import sha256
import json
import os
import secrets
import sqlite3
import threading
import time

import httpx
from fastapi import APIRouter, HTTPException, Request, Response
from starlette.concurrency import run_in_threadpool

from services import arena_supabase as cloud
from services.arena_content import deck

router = APIRouter()
ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
TTL = 7200
ACTIONS = ("create", "join", "state", "answer", "rematch", "signal", "leave")
FIELDS = {"action", "topic", "mode", "code", "token", "round", "choice", "signal", "matchId"}

# Limites do piloto por processo. Endereços só ficam na memória durante a janela.
_lock = threading.Lock()
_counts = {}
_window = None


def _limit(host, action):
    global _window
    with _lock:
        minute = int(time.monotonic() // 60)
        if minute != _window:
            _counts.clear()
            _window = minute
        if host not in _counts and len(_counts) >= 4096:
            raise HTTPException(429, "Arena ocupada. Tente novamente em um minuto.")
        counts = _counts.setdefault(host, {"all": 0, "create": 0, "join": 0})
        counts["all"] += 1
        if action in ("create", "join"):
            counts[action] += 1
        if (counts["all"] > 600 or (action == "create" and counts["create"] > 20)
                or (action == "join" and counts["join"] > 40)):
            raise HTTPException(429, "Muitas tentativas. Aguarde um minuto.")


def _start(room):
    room.update(
        matchId=secrets.token_hex(16), status="playing", scores=[0, 0],
        deck=deck(room["topic"]), choices=[None, None], feedback=[],
        rematch=[False, False], signals=[], last_signal=[0, 0],
    )


def _submit(room, data, me):
    if room["status"] != "playing" or data.get("round") != len(room["feedback"]) + 1:
        raise HTTPException(409, "Rodada encerrada. Atualize a partida.")
    question = room["deck"][len(room["feedback"])]
    options = question["options"]
    choice = data.get("choice")
    if type(choice) is not int or not 0 <= choice < len(options):
        raise HTTPException(422, "Escolha uma das alternativas.")
    choices = room["choices"]
    if choices[me] is not None:
        raise HTTPException(409, "Você já respondeu nesta rodada.")
    choices[me] = choice
    if None in choices:
        return

    # Nenhuma pista no placar ou no histórico antes da segunda resposta.
    answer = question["answer"]
    options = question["options"]
    for player, selected in enumerate(choices):
        room["scores"][player] += int(selected == answer)
    room["feedback"].append({
        "prompt": question["prompt"], "correct": options[answer],
        "choices": [options[i] for i in choices], "explanation": question["explanation"],
    })
    room["choices"] = [None, None]
    if len(room["feedback"]) == len(room["deck"]):
        room["status"] = "done"


def _act(room, data, me, now):
    action = data["action"]
    if action == "state":
        return
    if action == "leave":
        room["status"] = "left"
        return
    if room["status"] not in ("playing", "done") or data.get("matchId", room["matchId"]) != room["matchId"]:
        raise HTTPException(409, "Partida indisponível. Confira a sala.")
    if action == "answer":
        _submit(room, data, me)
    elif action == "rematch":
        if room["status"] != "done":
            raise HTTPException(409, "Termine a partida antes da revanche.")
        room["rematch"][me] = True
        if all(room["rematch"]):
            _start(room)
    elif action == "signal":
        signal = data.get("signal")
        if type(signal) is not int or signal not in range(4):
            raise HTTPException(422, "Escolha uma mensagem da lista.")
        if now - room["last_signal"][me] < 1:
            raise HTTPException(429, "Aguarde um segundo antes de enviar outra mensagem.")
        room["last_signal"][me] = now
        room["signals"] = room["signals"][-5:] + [{"player": me, "signal": signal}]


def _public(room, code, token, me):
    index = len(room["feedback"])
    total = len(room["deck"])
    question = None
    if room["status"] == "playing":
        current = room["deck"][index]
        question = {"prompt": current["prompt"], "options": current["options"]}
    return {
        **{k: room[k] for k in ("topic", "mode", "status", "scores", "feedback", "rematch", "signals", "matchId")},
        "code": code, "token": token, "me": me, "total": total,
        "round": min(index + 1, total), "question": question,
        "answered": [c is not None for c in room["choices"]],
        **_live(room),
    }


def _live(room):
    found = cloud.config()
    if not found or "channel" not in room:
        return {}
    return {"live": {"url": cloud.socket_origin(), "key": found[2], "channel": room["channel"]}}


class _Sqlite:
    def __init__(self, db):
        self.db = db

    def full(self, cap):
        return self.db.execute("SELECT count(*) FROM arena_rooms").fetchone()[0] >= cap

    def load(self, code, now):
        row = self.db.execute("SELECT payload FROM arena_rooms WHERE code=? AND expires>?", (code, now)).fetchone()
        return json.loads(row[0]) if row else None

    def insert(self, code, expires, room):
        self.save(code, expires, room)

    def save(self, code, expires, room):
        self.db.execute("INSERT OR REPLACE INTO arena_rooms(code,expires,payload) VALUES (?,?,?)",
                        (code, expires, json.dumps(room, ensure_ascii=False)))

    def notify(self, room, me):
        pass


def _digest(token):
    return sha256(token.encode("utf-8")).hexdigest()


def _play(store, data, now):
    action = data["action"]
    if action == "create":
        if data.get("topic") not in ("ingles", "contas", "logica") or data.get("mode") not in ("duelo", "dupla"):
            raise HTTPException(422, "Escolha o tema e o modo.")
        if store.full(2000):
            raise HTTPException(503, "Arena cheia. Tente mais tarde.")
        token = secrets.token_urlsafe(32)
        room = {"keys": [_digest(token)], "topic": data["topic"], "mode": data["mode"],
                "channel": "arena-" + secrets.token_hex(16)}
        _start(room)
        room["status"] = "waiting"
        me = 0
        while True:
            code = "".join(secrets.choice(ALPHABET) for _ in range(6))
            if store.load(code, now) is None:
                break
    else:
        code = data.get("code", "")
        if not isinstance(code, str):
            raise HTTPException(422, "Confira o código da sala.")
        code = code.strip().upper()
        if len(code) != 6 or not set(code) <= set(ALPHABET):
            raise HTTPException(404, "Sala inexistente ou expirada.")
        room = store.load(code, now)
        if room is None:
            raise HTTPException(404, "Sala inexistente ou expirada.")
        if action == "join":
            if room["status"] != "waiting":
                raise HTTPException(409, "Sala cheia ou encerrada.")
            token = secrets.token_urlsafe(32)
            room["keys"].append(_digest(token))
            room["status"] = "playing"
            me = 1
        else:
            token = data.get("token")
            if not isinstance(token, str) or not token.isascii():
                raise HTTPException(403, "Acesso inválido.")
            key = _digest(token)
            me = next((i for i, k in enumerate(room["keys"]) if secrets.compare_digest(k, key)), None)
            if me is None:
                raise HTTPException(403, "Acesso inválido.")
            _act(room, data, me, now)
    if action == "create":
        store.insert(code, now + TTL, room)
    elif action != "state":
        store.save(code, now + TTL, room)
        store.notify(room, me)
    return _public(room, code, token, me)


def _cloud(data):
    now = time.time()

    def move(store):
        if data["action"] == "create":
            store.purge(now)
        try:
            return _play(store, data, now)
        except HTTPException as exc:
            if exc.status_code == 404:  # apaga de vez a sala vencida, como no SQLite
                store.purge(now)
            raise

    try:
        return cloud.play(move)
    except (httpx.HTTPError, ValueError, KeyError):
        raise HTTPException(503, "Arena indisponível. Tente novamente.") from None


def _transaction(data):
    if cloud.config():
        return _cloud(data)
    try:
        with closing(sqlite3.connect(os.getenv("VOZ_ARENA_DB") or "arena.sqlite3")) as db:
            with db:
                # Serializa leitura e alteração inclusive entre processos.
                db.execute("BEGIN IMMEDIATE")
                db.execute("CREATE TABLE IF NOT EXISTS arena_rooms "
                           "(code TEXT PRIMARY KEY, expires REAL NOT NULL, payload TEXT NOT NULL)")
                db.execute("CREATE INDEX IF NOT EXISTS arena_expiry ON arena_rooms(expires)")
                now = time.time()
                db.execute("DELETE FROM arena_rooms WHERE expires <= ?", (now,))
                db.execute("SAVEPOINT move")
                try:
                    return _play(_Sqlite(db), data, now)
                except HTTPException as exc:
                    # Preserva a limpeza mesmo quando a própria sala solicitada expirou.
                    db.execute("ROLLBACK TO move")
                    error = exc
            raise error
    except sqlite3.Error:
        raise HTTPException(503, "Arena indisponível. Tente novamente.") from None


@router.post("/api/arena")
async def arena(request: Request, response: Response):
    if request.cookies.get("vz_kid"):
        raise HTTPException(403, "As salas não abrem no modo Kids.")
    response.headers["Cache-Control"] = "no-store"
    if request.headers.get("content-type", "").split(";")[0].strip().lower() != "application/json":
        raise HTTPException(415, "Envie os dados em JSON.")
    body = bytearray()
    async for chunk in request.stream():
        if len(body) + len(chunk) > 2048:
            raise HTTPException(413, "Pedido muito grande.")
        body.extend(chunk)
    try:
        data = json.loads(body)
    except (ValueError, RecursionError):
        raise HTTPException(422, "JSON inválido.") from None
    if not isinstance(data, dict) or data.get("action") not in ACTIONS or data.keys() - FIELDS:
        raise HTTPException(422, "Pedido inválido.")
    if data["action"] == "answer" and type(data.get("round")) is not int:
        raise HTTPException(422, "Indique a rodada.")
    host = request.client.host if request.client else "local"
    if os.getenv("VERCEL"):  # a Vercel sobrescreve este cabeçalho, então o cliente não o falsifica
        host = request.headers.get("x-vercel-forwarded-for", host).split(",")[0].strip()[:64]
    _limit(host, data["action"])
    return await run_in_threadpool(_transaction, data)
