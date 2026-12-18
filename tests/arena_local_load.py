"""GAME-187: five minutes of local ASGI/SQLite only, synthetic rooms."""
import asyncio
import os
import sys
import tempfile
import time
from math import ceil
from pathlib import Path
from unittest.mock import patch

import httpx
from fastapi import FastAPI

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from services import arena, arena_supabase


async def run():
    app = FastAPI()
    app.include_router(arena.router)
    with tempfile.TemporaryDirectory() as folder, patch.dict(
        os.environ, VOZ_ARENA_DB=str(Path(folder) / "arena.db")
    ), patch.object(arena_supabase, "config", return_value=None):
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://localhost") as client:
            async def post(action, **data):
                start = time.perf_counter()
                reply = await client.post("/api/arena", json=dict(action=action, **data))
                reply.raise_for_status()
                return reply.json(), (time.perf_counter() - start) * 1000

            credentials = []
            for _ in range(20):
                room, _ = await post("create", topic="logica", mode="duelo")
                guest, _ = await post("join", code=room["code"])
                credentials.append(dict(code=room["code"], token=guest["token"]))
            assert len({c["code"] for c in credentials}) == 20
            began = time.monotonic()
            times = []
            for tick in range(100):
                await asyncio.sleep(max(0, began + tick * 3 - time.monotonic()))
                wave = await asyncio.gather(*(post("state", **c) for c in credentials))
                assert all(state["status"] == "playing" for state, _ in wave)
                times.extend(ms for _, ms in wave)
            await asyncio.sleep(max(0, began + 300 - time.monotonic()))
    p95 = sorted(times)[ceil(len(times) * .95) - 1]
    assert len(times) == 2000 and p95 < 300, (len(times), p95)
    print(f"GAME-187 • {len(times)} consultas em 20 salas/300 s; P95 {p95:.1f} ms (ASGI/SQLite local)")


if __name__ == "__main__":
    asyncio.run(run())
