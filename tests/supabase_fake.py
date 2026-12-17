"""Imita só as chamadas REST e de aviso que a Arena faz ao Supabase. Não prova o serviço real."""
import json
import threading
import httpx

ENV = dict(SUPABASE_URL="https://teste.supabase.co", SUPABASE_SECRET_KEY="sb_secret_ficticia",
           SUPABASE_PUBLISHABLE_KEY="sb_publishable_ficticia")


class Fake:
    def __init__(self):
        self.rows, self.sent, self.lock, self.down = {}, [], threading.Lock(), False

    def client(self):
        return httpx.Client(base_url=ENV["SUPABASE_URL"], headers={"apikey": ENV["SUPABASE_SECRET_KEY"]},
                            transport=httpx.MockTransport(self.handle))

    def handle(self, req):
        assert req.headers["apikey"] == ENV["SUPABASE_SECRET_KEY"]
        if self.down:
            raise httpx.ConnectError("fora do ar")
        q, body = req.url.params, json.loads(req.content or b"null")
        with self.lock:
            if req.url.path == "/realtime/v1/api/broadcast":
                self.sent += body["messages"]
                return httpx.Response(202)
            assert req.url.path == "/rest/v1/arena_rooms"
            hit = [r for r in self.rows.values() if all((
                "code" not in q or q["code"] == "eq." + r["code"],
                "version" not in q or q["version"] == f"eq.{r['version']}",
                "expires" not in q or (r["expires"] > float(q["expires"][3:]) if q["expires"].startswith("gt.")
                                       else r["expires"] <= float(q["expires"][4:]))))]
            if req.method == "GET":
                start = int(q.get("offset", 0))
                return httpx.Response(200, json=hit[start:start + int(q.get("limit", 1000))])
            if req.method == "POST":
                if body["code"] in self.rows:
                    return httpx.Response(409, json={})
                self.rows[body["code"]] = body
                return httpx.Response(201)
            if req.method == "PATCH":
                for r in hit:
                    self.rows[r["code"]] = {**r, **body}
                return httpx.Response(200, json=[self.rows[r["code"]] for r in hit])
            for r in hit:
                del self.rows[r["code"]]
            return httpx.Response(204)

    # Interface usada pelos testes de arquivo do SQLite.
    def read_bytes(self):
        return json.dumps(self.rows).encode()

    def is_file(self):
        return True
