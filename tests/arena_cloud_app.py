"""Servidor só de teste. Arena em modo Vercel com Supabase simulado, para tests/arena_live.cjs."""
import os, sys
from pathlib import Path
sys.path[:0] = [str(Path(__file__).resolve().parents[1]), str(Path(__file__).resolve().parent)]
from supabase_fake import ENV, Fake
os.environ.update(ENV, VERCEL="1")
from services import arena_supabase
fake = Fake()
arena_supabase._client = fake.client
from app import app
app.router.routes.insert(0, __import__("starlette.routing", fromlist=["Route"]).Route(
    "/_avisos", lambda r: __import__("starlette.responses", fromlist=["JSONResponse"]).JSONResponse(
        [fake.sent.pop(0) for _ in range(len(fake.sent))])))
