"""Gera o arquivo único a partir do mesmo pacote usado no Pages."""
import base64
import re
import subprocess
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
web = root / "_site"
subprocess.run([sys.executable, "app.py", "--pages"], cwd=root, check=True)


def data(name, mime):
    return "data:" + mime + ";base64," + base64.b64encode((web / name).read_bytes()).decode()


def inline(match):
    js = (web / match[1]).read_text(encoding="utf8")
    if "</script" in js.lower():
        raise ValueError(match[1])
    return "<script>\n" + js.replace("clip.jpg", data("clip.jpg", "image/jpeg")) + "\n</script>"


html = (web / "index.html").read_text(encoding="utf8")
html = html.replace('<link rel="manifest" href="app.webmanifest">', '')
html = html.replace('<link rel="stylesheet" href="style.css">', '<style>' + (web / 'style.css').read_text(encoding="utf8") + '</style>')
html = re.sub(r'<script src="([\w.-]+)"></script>', inline, html)
html = html.replace('="logo.svg"', '="' + data("logo.svg", "image/svg+xml") + '"')
if '<script src=' in html or '<link rel="stylesheet"' in html:
    raise ValueError("Dependência não incorporada")
(root / "Vozilha.html").write_text(html, encoding="utf8", newline="\n")
