"""Imita o Supabase Auth e as tabelas de contas. Não prova o serviço real nem os provedores sociais."""
import base64
import hashlib
import json
import threading
import uuid
from datetime import datetime, timezone

import httpx

from supabase_fake import ENV, Fake


class FakeContas:
    def __init__(self):
        self.users, self.tokens, self.refresh, self.links, self.codes = {}, {}, {}, {}, {}
        self.tables = {t: [] for t in ("accounts", "guardian_codes", "guardian_consents", "children", "auth_attempts", "onboarding_events", "progress", "usage_days")}
        self.lock, self.arena, self.seen = threading.RLock(), Fake(), []

    def client(self):
        return httpx.Client(base_url=ENV["SUPABASE_URL"], transport=httpx.MockTransport(self.handle))

    def handle(self, req):
        with self.lock:
            if req.url.path.startswith("/auth/v1/"):
                if "/admin/users/" in req.url.path:
                    assert req.method == "DELETE" and req.headers["apikey"] == ENV["SUPABASE_SECRET_KEY"]
                    return self.erase(req.url.path.rsplit("/", 1)[1])
                assert req.headers["apikey"] == ENV["SUPABASE_PUBLISHABLE_KEY"]
                return self.auth(req, req.url.path[9:], json.loads(req.content or b"{}"))
            assert req.headers["apikey"] == ENV["SUPABASE_SECRET_KEY"]
            return self.rest(req, req.url.path[9:], json.loads(req.content or b"null"))

    def erase(self, user_id):
        """Imita o on delete cascade de contas.sql."""
        self.users.pop(user_id)
        for t, rows in self.tables.items():
            self.tables[t] = [r for r in rows if user_id not in (r.get("user_id"), r.get("minor"), r.get("guardian"))]
        return httpx.Response(200, json={})

    # --- Auth ---
    def session(self, user):
        same = uuid.uuid4().hex
        at, rt = "at-" + same, "rt-" + same
        self.tokens[at], self.refresh[rt] = user["id"], user["id"]
        return httpx.Response(200, json={"access_token": at, "refresh_token": rt, "expires_in": 3600})

    def link(self, user, kind):
        token = uuid.uuid4().hex
        self.links[token] = (user["id"], kind)
        return token

    def new_user(self, email, password=None, confirmed=False):
        user = {"id": str(uuid.uuid4()), "email": email, "email_confirmed_at": "2026-01-01" if confirmed else None,
                "identities": [{"id": "1"}], "password": password}
        self.users[user["id"]] = user
        return user

    def public(self, user):
        return {k: v for k, v in user.items() if k != "password"}

    def auth(self, req, path, body):
        by_mail = next((u for u in self.users.values() if u["email"] == body.get("email")), None)
        token = req.headers.get("authorization", "")[7:]
        if path == "signup":
            if by_mail:
                return httpx.Response(200, json={"id": str(uuid.uuid4()), "identities": []})
            user = self.new_user(body["email"], body["password"])
            self.link(user, "email")
            return httpx.Response(200, json=self.public(user))
        if path == "token":
            grant = req.url.params["grant_type"]
            if grant == "password" and by_mail and by_mail["email_confirmed_at"] and by_mail["password"] == body["password"]:
                return self.session(by_mail)
            if grant == "refresh_token" and body["refresh_token"] in self.refresh:
                return self.session(self.users[self.refresh.pop(body["refresh_token"])])
            if grant == "pkce" and body["auth_code"] in self.codes:
                user_id, challenge = self.codes.pop(body["auth_code"])
                digest = hashlib.sha256(body["code_verifier"].encode()).digest()
                if base64.urlsafe_b64encode(digest).decode().rstrip("=") == challenge:
                    return self.session(self.users[user_id])
            return httpx.Response(400, json={})
        if path == "verify":
            user_id, kind = self.links.pop(body["token_hash"], (None, None))
            if kind != body["type"]:
                return httpx.Response(403, json={})
            self.users[user_id]["email_confirmed_at"] = "2026-01-01"
            return self.session(self.users[user_id])
        if path == "recover":
            if by_mail:
                self.link(by_mail, "recovery")
            return httpx.Response(200, json={})
        user = self.users.get(self.tokens.get(token))
        if not user:
            return httpx.Response(401, json={})
        if path == "logout":
            for store in (self.tokens, self.refresh):
                for key in [k for k, v in store.items() if v == user["id"] and (req.url.params.get("scope") != "local" or k[3:] == token[3:])]:
                    del store[key]
            return httpx.Response(204)
        if req.method == "PUT":
            user["password"] = body["password"]
        return httpx.Response(200, json=self.public(user))

    # --- Tabelas ---
    def rest(self, req, table, body):
        if table == "arena_rooms":
            return self.arena.handle(req)
        rows, q = self.tables[table], req.url.params

        def match(row):
            for field, cond in q.items():
                if field in ("select", "limit"):
                    continue
                op, _, value = cond.partition(".")
                have = row.get(field)
                if not (op == "eq" and str(have) == value or op == "is" and have is None
                        or op == "gte" and str(have) >= value or op == "gt" and have > float(value) or op == "lt" and have < float(value)):
                    return False
            return True

        hit = [r for r in rows if match(r)]
        if req.method == "GET":
            return httpx.Response(200, json=hit[:int(q.get("limit", 1000))])
        if req.method == "DELETE":
            self.tables[table] = [r for r in rows if r not in hit]
            return httpx.Response(200, json=hit)
        if req.method == "PATCH":
            for r in hit:
                r.update({k: datetime.now(timezone.utc).isoformat() if v == "now" else v for k, v in body.items()})
            return httpx.Response(200, json=hit)
        for item in body if isinstance(body, list) else [body]:
            keys = {"accounts": ("user_id",), "progress": ("user_id",), "usage_days": ("subject", "day")}.get(table)
            if keys and any(all(r[k] == item[k] for k in keys) for r in rows):
                return httpx.Response(409, json={})
            rows.append({**({"id": str(uuid.uuid4()), "minutes": 15, "style": None} if table == "children" else {}),
                         **({"revoked_at": None, "granted_at": "2026-12-17", "minutes": 0} if table == "guardian_consents" else {}), **item})
        return httpx.Response(201, json=[])
