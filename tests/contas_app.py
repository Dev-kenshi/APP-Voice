"""Servidor só de teste. Contas com Supabase simulado, para tests/contas_ui.cjs."""
import os
import sys
from pathlib import Path

sys.path[:0] = [str(Path(__file__).resolve().parents[1]), str(Path(__file__).resolve().parent)]
from contas_fake import ENV, FakeContas

os.environ.update(ENV, VOZ_SOCIAL="google", VOZ_SITE_URL="http://localhost:8379")
from services import accounts
from starlette.responses import PlainTextResponse
from starlette.routing import Route
from app import app

fake = FakeContas()
accounts._http = fake.client


def link(request):
    email = request.query_params["email"]
    return PlainTextResponse(next(t for t, (u, _) in fake.links.items() if fake.users[u]["email"] == email))


app.router.routes.insert(0, Route("/_link", link))


def spend(request):
    """Faz o dia de todos passar do limite."""
    for row in fake.tables["usage_days"]:
        row["seconds"] = 99999
    return PlainTextResponse("ok")


app.router.routes.insert(0, Route("/_esgotar", spend))
