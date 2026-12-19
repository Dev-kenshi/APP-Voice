"""Vozilha web. Run python app.py --pages to build GitHub Pages."""
import sys
import base64
import hashlib
import re
from pathlib import Path

WEB = Path(__file__).resolve().parent / "apps" / "web"
FILES = ("index.html", "style.css", "app.js", "arte.js", "engine.js",
         "campaign.js", "clip.jpg", "app.webmanifest", "logo.svg", "sw.js", "lab.js", "atlas.js", "trilhas.js", "farol.js", "comecar.js", "familia.js",
         "rotas.html", "arena.html", "ilhas.html", "arena-pratica.js",
         "ilha-lab.html", "vozilha-deadline.mp4", "vozilha-deadline-poster.png", "vozilha-deadline.vtt", "holograma.html")


def asset(name):
    data = (WEB / name).read_bytes()
    if name.endswith((".jpg", ".png", ".mp4")):
        return data
    text = data.decode()
    if name == "app.webmanifest":
        text = text.replace('"/', '"./')
    elif name == "sw.js":
        text = text.replace("'/", "'./").replace("vozilha-offline-v14", "vozilha-public-v18")
        text = text.replace("!new URL(ev.request.url).pathname.startsWith('./api/')",
                            "ev.request.url.startsWith(self.registration.scope) && !new URL(ev.request.url).pathname.includes('/api/')")
    elif name == "app.js":
        text = text.replace("register('/sw.js')", "register('./sw.js')")
        # Keep the browser profile, audio download and study tools.
        start = text.index("+panel('Cofre opcional")
        end = text.index("+panel('Termos e privacidade'", start)
        text = text[:start] + "+panel('Perfil local','Exporte seu progresso antes de mudar de aparelho ou site. Contas e suporte ficam na instalação com servidor próprio.')" + text[end:]
        start = text.index(" A exclusão local")
        end = text.index("btn('Remover solicitação','revoke()')", start)
        text = text[:start] + " A exclusão local preserva arquivos exportados.</p>'" + text[end+len("btn('Remover solicitação','revoke()')"):]
        start = text.index("+panel('Lista de interesse local'")
        end = text.index("\n", start)
        text = text[:start] + ")}" + text[end:]
        for button in ("btn('Transcrever no servidor local','transcribe()')",
                       "btn('Usar Ollama local','respond(true)')",
                       "btn('Checkout de teste','checkout()','')"):
            text = text.replace(button, "''")
        text = text.replace("async function api(path,data){", "async function api(path,data){throw Error('Modo local');")
        text = text.replace("async function transcribe(){", "async function transcribe(){return note('Use o ditado do navegador.');")
    return text.encode()


if __name__ == "__main__" and "--pages" in sys.argv:
    output = Path("_site")
    output.mkdir(exist_ok=True)
    for name in FILES:
        (output / name).write_bytes(asset(name))
    sys.exit(0)

from fastapi import FastAPI, HTTPException, Response, Request
from fastapi.responses import FileResponse
from mimetypes import guess_type
import os
app=FastAPI(title="Vozilha Web", version="1.2",openapi_url=None if os.getenv("VOZ_RESTRICTED")=="1" else "/openapi.json")

# Salas ligam com o Supabase configurado ou, fora da Vercel, com SQLite e VOZ_ARENA=1.
from services.arena_supabase import config as supabase_config, socket_origin
ARENA_ENABLED = bool(supabase_config()) or (os.getenv("VOZ_ARENA") == "1" and not os.getenv("VERCEL"))
if ARENA_ENABLED:
    from services.arena import router as arena_router
    app.include_router(arena_router)

# Sem as chaves do Supabase, estas rotas respondem 503 e o app segue só no aparelho.
from services import family  # registra progresso, tempo e Kids nas rotas de conta
from services.accounts import router as account_router, metrics as metrics_router, enabled as accounts_enabled
app.include_router(account_router)
app.include_router(metrics_router)

from services.pilot_review import OCR_ASSETS, PREVIEW_HEADERS, pilot_flag, pilot_page

OCR_DIR = WEB / "_study-ocr"

# Tokens are installation switches, not participant authentication.
app.state.study_hub_enabled = pilot_flag("VOZ_STUDY_HUB")
app.state.study_ocr_available = app.state.study_hub_enabled and pilot_flag("VOZ_STUDY_OCR") and all(
    (OCR_DIR / name).is_file() for name in OCR_ASSETS
)
if app.state.study_hub_enabled:
    from services.study_hub import router as study_hub_router
    app.include_router(study_hub_router)

    @app.get("/central-estudos.html", include_in_schema=False)
    @app.get("/central-estudos.js", include_in_schema=False)
    @app.get("/central-estudos-core.js", include_in_schema=False)
    @app.get("/central-estudos-modelos.js", include_in_schema=False)
    @app.get("/central-estudos.css", include_in_schema=False)
    @app.get("/central-estudos-ocr.js", include_in_schema=False)
    @app.get("/study-handoff.html", include_in_schema=False)
    @app.get("/study-handoff.js", include_in_schema=False)
    @app.get("/study-handoff-ui.js", include_in_schema=False)
    def study_hub_asset(request: Request):
        name = request.url.path.rsplit("/", 1)[-1]
        headers = {
            "Cache-Control": "no-store",
            "X-Robots-Tag": "noindex, nofollow",
            "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
        }
        if name.endswith(".html"):
            ocr = name == "central-estudos.html" and request.app.state.study_ocr_available
            html = (WEB / name).read_text(encoding="utf-8")
            if ocr:
                html = html.replace('data-ocr-available="off"', 'data-ocr-available="on"', 1)
            headers["Content-Security-Policy"] = (
                "default-src 'none'; script-src 'self'; style-src 'self'; "
                "img-src 'self' blob: data:; connect-src 'none'; "
                + ("worker-src 'self'; " if ocr else "")
                + "frame-ancestors 'none'; base-uri 'none'; form-action 'none'"
            )
            return Response(html, media_type="text/html", headers=headers)
        return FileResponse(WEB / name, headers=headers)

    @app.get("/_study-ocr/{name}", include_in_schema=False)
    def study_ocr_asset(request: Request, name: str):
        if name not in OCR_ASSETS or not request.app.state.study_ocr_available:
            raise HTTPException(404)
        headers = dict(PREVIEW_HEADERS)
        if name == "worker.min.js":
            headers["Content-Security-Policy"] = (
                "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'"
            )
        return FileResponse(OCR_DIR / name, media_type=OCR_ASSETS[name], headers=headers)


# Piloto de revisão. Não habilitar em produção nem na compilação estática.
app.state.work_english_enabled = pilot_flag("VOZ_WORK_ENGLISH")
if app.state.work_english_enabled:
    from competitive_api import router as work_english_router
    app.include_router(work_english_router)

    @app.get("/work-english.html", include_in_schema=False)
    @app.get("/work-english.js", include_in_schema=False)
    @app.get("/work-english.css", include_in_schema=False)
    def work_english_asset(request: Request):
        name = request.url.path.rsplit("/", 1)[-1]
        headers = {
            "Cache-Control": "no-store",
            "X-Robots-Tag": "noindex, nofollow",
            "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
        }
        if name.endswith(".html"):
            headers["Content-Security-Policy"] = (
                "default-src 'none'; script-src 'self'; style-src 'self'; "
                "img-src 'self' data:; connect-src 'self'; "
                "frame-ancestors 'none'; base-uri 'none'; form-action 'none'"
            )
        return FileResponse(WEB / name, headers=headers)

if app.state.study_hub_enabled or app.state.work_english_enabled:
    @app.get("/pilotos.html", include_in_schema=False)
    def study_pilots(request: Request):
        headers = dict(PREVIEW_HEADERS)
        headers["Content-Security-Policy"] = (
            "default-src 'none'; style-src 'self'; frame-ancestors 'none'; base-uri 'none'"
        )
        return Response(pilot_page(request), media_type="text/html", headers=headers)

    @app.get("/pilotos.css", include_in_schema=False)
    def study_pilots_styles():
        return FileResponse(WEB / "central-estudos.css", media_type="text/css", headers=PREVIEW_HEADERS)


@app.get("/rotas.html", include_in_schema=False)
@app.get("/arena.html", include_in_schema=False)
@app.get("/ilhas.html", include_in_schema=False)
def arena_view(request: Request):
    name = request.url.path.rsplit("/", 1)[-1]
    if name not in ("rotas.html", "arena.html", "ilhas.html"):
        raise HTTPException(404)
    html = asset(name).decode()
    if ARENA_ENABLED:
        html = html.replace('data-rooms="off"', 'data-rooms="on"', 1)
    hashes = " ".join(
        "'sha256-" + base64.b64encode(hashlib.sha256(script.encode()).digest()).decode() + "'"
        for script in re.findall(r"<script>(.*?)</script>", html, re.S)
    )
    return Response(html, media_type="text/html", headers={
        "Cache-Control": "no-store",
        "Content-Security-Policy": (
            "default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; "
            f"connect-src {' '.join(filter(None, [chr(39) + 'self' + chr(39), socket_origin()]))}; "
            "frame-ancestors 'none'; base-uri 'none'; form-action 'none'; "
            "script-src 'self' " + hashes
        )
    })

@app.get("/ilha-lab.html", include_in_schema=False)
def lab_island():
    html = asset("ilha-lab.html").decode()
    hashes = " ".join(
        "'sha256-" + base64.b64encode(hashlib.sha256(script.encode()).digest()).decode() + "'"
        for script in re.findall(r"<script>(.*?)</script>", html, re.S)
    )
    return Response(html, media_type="text/html", headers={
        "Cache-Control": "no-store",
        "Content-Security-Policy": (
            "default-src 'none'; style-src 'unsafe-inline'; media-src 'self'; img-src 'self'; "
            "connect-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; "
            "script-src " + hashes
        )
    })


@app.get("/holograma.html", include_in_schema=False)
def hologram():
    html = asset("holograma.html").decode()
    script = re.search(r"<script>(.*?)</script>", html, re.S).group(1)
    digest = base64.b64encode(hashlib.sha256(script.encode()).digest()).decode()
    return Response(html, media_type="text/html", headers={
        "Cache-Control": "no-cache", "Referrer-Policy": "no-referrer",
        "Content-Security-Policy": (
            "default-src 'none'; style-src 'unsafe-inline'; img-src data:; "
            "connect-src 'none'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'; "
            "script-src 'sha256-" + digest + "'"
        )
    })


@app.get("/vozilha-deadline.mp4", include_in_schema=False)
def lab_video():
    return FileResponse(WEB / "vozilha-deadline.mp4", media_type="video/mp4")


@app.get("/arena-pratica.js", include_in_schema=False)
def arena_practice():
    return Response((WEB / "arena-pratica.js").read_bytes(), media_type="text/javascript",
                    headers={"Cache-Control": "no-cache"})


@app.middleware("http")
async def private_headers(request,call_next):
    out=await call_next(request)
    out.headers.setdefault("Permissions-Policy", "camera=(), geolocation=()")
    out.headers["Referrer-Policy"]="no-referrer"
    out.headers["X-Content-Type-Options"]="nosniff"
    out.headers["X-Frame-Options"]="DENY"
    if request.url.path.startswith("/api/"):
        out.headers["Cache-Control"]="no-store"
    return out

import hmac
import httpx

def cloud_ready():
    return bool(os.getenv("OPENAI_API_KEY") and len(os.getenv("VOZ_IMPORT_TOKEN",""))>=32)

@app.get("/api/v1/capabilities")
def capabilities(response: Response):
    response.headers["Cache-Control"]="no-store"
    return {"transcription":cloud_ready(),"max_bytes":4000000,"storage":"none"}

@app.post("/api/v1/transcriptions")
async def transcriptions(request: Request, response: Response, language: str="pt"):
    """Private pilot. Raw audio only, no account or audio persistence."""
    if not cloud_ready():
        raise HTTPException(503,"Recurso desativado")
    expected=("Bearer "+os.environ["VOZ_IMPORT_TOKEN"]).encode()
    if not hmac.compare_digest(request.headers.get("authorization","").encode(),expected):
        raise HTTPException(401,"Acesso inválido")
    formats={"audio/webm":"webm","audio/mpeg":"mp3","audio/mp4":"m4a","audio/x-m4a":"m4a","audio/wav":"wav","audio/x-wav":"wav","audio/ogg":"ogg"}
    mime=request.headers.get("content-type","").split(";")[0]
    if mime not in formats or language not in {"pt","en","es","de","it","fr"}:
        raise HTTPException(415,"Formato ou idioma indisponível")
    audio=bytearray()
    async for chunk in request.stream():
        if len(audio)+len(chunk)>4000000:
            raise HTTPException(413,"Limite de 4 MB")
        audio.extend(chunk)
    if not audio:
        raise HTTPException(400,"Áudio vazio")
    try:
        async with httpx.AsyncClient(timeout=45) as client:
            result=await client.post("https://api.openai.com/v1/audio/transcriptions",
                headers={"Authorization":"Bearer "+os.environ["OPENAI_API_KEY"]},
                data={"model":"gpt-4o-transcribe","language":language},
                files={"file":("fala."+formats[mime],bytes(audio),mime)})
        if result.status_code==429:
            raise HTTPException(429,"Cota indisponível")
        result.raise_for_status()
        text=result.json()["text"]
        if not isinstance(text,str):
            raise ValueError()
    except (httpx.HTTPError,ValueError,TypeError,KeyError):
        raise HTTPException(502,"Falha ao transcrever") from None
    response.headers["Cache-Control"]="no-store"
    return {"text":text}

@app.get("/api/health")
def health():
    return {"status": "ok", "storage": "browser+arena-" + ("supabase" if supabase_config() else "sqlite") if ARENA_ENABLED else "browser", "audio_upload": cloud_ready()}

# As telas usam #rota. Um endereço sem # (por exemplo /hoje) leva à mesma tela.
SCREENS = set(re.findall(r'href="\./#([a-z0-9-]+)"', asset("rotas.html").decode())) | {"entrar", "nova-senha"}


@app.get("/", include_in_schema=False)
@app.get("/{name}", include_in_schema=False)
def frontend(request: Request, name: str = "index.html"):
    if (request.app.state.study_hub_enabled and request.url.path == "/"
            and request.query_params.get("entrada") == "central-estudos"):
        return Response(status_code=307, headers={
            "Location": "/central-estudos.html", "Cache-Control": "no-store",
        })
    if (request.app.state.work_english_enabled and request.url.path == "/"
            and request.query_params.get("entrada") == "trabalho"):
        return Response(status_code=307, headers={
            "Location": "/work-english.html", "Cache-Control": "no-store",
        })
    if name in SCREENS:
        return Response(status_code=307, headers={"Location": "/#" + name})
    if name not in FILES:
        raise HTTPException(404)
    mime = guess_type(name)[0] or "application/octet-stream"
    data = asset(name)
    if ARENA_ENABLED and name == "atlas.js":
        data = data.replace("card('Treino da raposa','Cinco perguntas por tema, sem cronômetro.',page('Treinar'".encode(),
                            "card('Arena','Duelo ou dupla com código de sala, ou treino individual.',page('Abrir Arena'".encode(), 1)
        data = data.replace(" Todos os jogos desta tela funcionam sem outra pessoa conectada.".encode(), b"", 1)
    if accounts_enabled() and name == "comecar.js":
        data = data.replace(b"const contasOnline=false", b"const contasOnline=true", 1)
    return Response(data, media_type=mime, headers={
        "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY",
        "Cache-Control": "no-cache", "Referrer-Policy": "no-referrer"})

