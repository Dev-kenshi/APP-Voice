"""Vozilha web. Run python app.py --pages to build GitHub Pages."""
import sys
from pathlib import Path

WEB = Path(__file__).resolve().parent / "apps" / "web"
FILES = ("index.html", "style.css", "app.js", "arte.js", "engine.js",
         "campaign.js", "clip.jpg", "app.webmanifest", "logo.svg", "sw.js", "lab.js", "atlas.js")


def asset(name):
    data = (WEB / name).read_bytes()
    if name == "clip.jpg":
        return data
    text = data.decode()
    if name == "index.html" and 'src="lab.js"' not in text:
        text = text.replace("</body>", '<script src="lab.js"></script><script src="atlas.js"></script></body>')
    elif name == "app.webmanifest":
        text = text.replace('"/', '"./')
    elif name == "sw.js":
        text = text.replace("'/logo.svg'", "'/logo.svg','/lab.js','/atlas.js'")
        text = text.replace("'/", "'./").replace("vozilha-offline-v2", "vozilha-public-v5")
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

from fastapi import FastAPI, HTTPException, Response
from mimetypes import guess_type
app = FastAPI(title="Vozilha Web", version="1.2")

@app.get("/api/health")
def health():
    return {"status": "ok", "storage": "browser", "audio_upload": False}

@app.get("/", include_in_schema=False)
@app.get("/{name}", include_in_schema=False)
def frontend(name: str = "index.html"):
    if name not in FILES:
        raise HTTPException(404)
    mime = guess_type(name)[0] or "application/octet-stream"
    return Response(asset(name), media_type=mime, headers={
        "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY",
        "Cache-Control": "no-cache", "Referrer-Policy": "no-referrer"})

