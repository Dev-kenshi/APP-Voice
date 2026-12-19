"""Isolated, opt-in review surfaces shared by the two Vozilha pilots."""
import os

from fastapi import Request


OCR_ASSETS = {
    "worker.min.js": "application/javascript",
    "tesseract-core-lstm.wasm.js": "application/javascript",
    "por.traineddata.gz": "application/gzip",
    "LICENSE-tesseract-core.txt": "text/plain",
    "LICENSE-tesseract-js.txt": "text/plain",
    "worker.min.js.LICENSE.txt": "text/plain",
    "por-package.json": "application/json",
}

PREVIEW_HEADERS = {
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex, nofollow",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
}


def pilot_flag(name):
    source = os.getenv("VERCEL_ENV", "").strip().lower()
    return os.getenv(name) == "1" and source != "production"


def pilot_page(request: Request):
    study = request.app.state.study_hub_enabled
    work = request.app.state.work_english_enabled
    links = []
    if study:
        links.extend((
            '<li><a class="ce-button" href="/?entrada=central-estudos">Abrir Central de Estudos</a>'
            '<p>Escolha uma sessão pronta, adapte a meta e salve no navegador.</p></li>',
            '<li><a class="ce-button ce-button--secondary" href="/study-handoff.html">Preparar lembrete manual</a>'
            '<p>Use um trecho fictício de e-mail. Não há envio nem acesso à caixa de entrada.</p></li>',
        ))
    if work:
        links.append(
            '<li><a class="ce-button" href="/?entrada=trabalho">Abrir Inglês no Trabalho</a>'
            '<p>Pratique com relatórios fictícios e tente o caso novo depois.</p></li>'
        )
    return '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">' \
        '<meta name="viewport" content="width=device-width,initial-scale=1">' \
        '<title>Pilotos do Vozilha</title><link rel="stylesheet" href="/pilotos.css"></head>' \
        '<body class="central-estudos"><main class="ce-shell ce-main"><h1>Pilotos do Vozilha</h1>' \
        '<p>Ambiente de revisão. Use dados fictícios e não envie informações privadas.</p>' \
        '<ul class="ce-list">' + "".join(links) + '</ul></main></body></html>'
