"""Salas da Arena no Supabase. O servidor grava com a chave secreta e o Realtime só avisa que algo mudou."""
import os
import json
from base64 import urlsafe_b64decode
import re

import httpx


class Conflict(Exception):
    """Outra jogada gravou primeiro. Quem chamou deve reler a sala e repetir."""


def _env(*names):
    return next((os.environ[n].strip() for n in names if os.getenv(n, "").strip()), "")


def config():
    """Retorna url, chave secreta e chave pública, ou None enquanto faltar alguma."""
    url = _env("SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL").rstrip("/")
    secret = _env("SUPABASE_SECRET_KEY", "SUPABASE_SERVICE_ROLE_KEY")
    public = _env("SUPABASE_PUBLISHABLE_KEY", "SUPABASE_ANON_KEY",
                  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "NEXT_PUBLIC_SUPABASE_ANON_KEY")
    if not re.fullmatch(r"https://[a-z0-9.-]+", url) or not secret or not public or secret == public:
        return None
    # Never forward a misplaced administrative credential to Realtime clients.
    # This checks key classification only. Supabase authenticates the key.
    if not public.startswith("sb_publishable_"):
        try:
            _, payload, _ = public.split(".")
            claims = json.loads(urlsafe_b64decode(payload + "=" * (-len(payload) % 4)))
            if not isinstance(claims, dict) or claims.get("role") != "anon":
                return None
        except (ValueError, UnicodeError):
            return None
    return url, secret, public


def socket_origin():
    found = config()
    return found[0].replace("https://", "wss://") if found else ""


def _client():
    url, secret, _ = config()
    headers = {"apikey": secret}
    if secret.startswith("eyJ"):  # chave antiga em formato JWT
        headers["Authorization"] = "Bearer " + secret
    return httpx.Client(base_url=url, headers=headers, timeout=6)


class Store:
    def __init__(self, http):
        self.http = http
        self.version = None

    def _send(self, method, params=None, **kw):
        res = self.http.request(method, "/rest/v1/arena_rooms", params=params, **kw)
        if res.status_code == 409:
            raise Conflict()
        res.raise_for_status()
        return res

    def purge(self, now):
        self._send("DELETE", {"expires": f"lte.{now}"})

    def full(self, cap):
        return len(self._send("GET", {"select": "code", "offset": cap - 1, "limit": 1}).json()) > 0

    def load(self, code, now):
        rows = self._send("GET", {"select": "payload,version", "code": f"eq.{code}", "expires": f"gt.{now}"}).json()
        if not rows:
            return None
        self.version = rows[0]["version"]
        return rows[0]["payload"]

    def insert(self, code, expires, room):
        self._send("POST", json={"code": code, "expires": expires, "payload": room, "version": 1})

    def save(self, code, expires, room):
        # Só grava se ninguém mudou a sala desde a leitura.
        rows = self._send("PATCH", {"code": f"eq.{code}", "version": f"eq.{self.version}"},
                          json={"expires": expires, "payload": room, "version": self.version + 1},
                          headers={"Prefer": "return=representation"}).json()
        if not rows:
            raise Conflict()

    def notify(self, room, me):
        # Sem placar nem resposta no aviso. Se falhar, a consulta periódica cobre.
        try:
            self.http.post("/realtime/v1/api/broadcast", json={"messages": [
                {"topic": room["channel"], "event": "move", "payload": {"by": me}, "private": False}]})
        except httpx.HTTPError:
            pass


def play(action):
    """Executa action(store) com novas tentativas quando duas jogadas chegam juntas."""
    with _client() as http:
        for _ in range(6):
            try:
                return action(Store(http))
            except Conflict:
                continue
    raise httpx.HTTPError("Disputa persistente")
