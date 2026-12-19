"""First-party study-hub capability manifest. No dynamic plugins or remote calls."""
from typing import Literal
from fastapi import APIRouter, Request
from pydantic import BaseModel

router = APIRouter(prefix="/api/v1/study-hub")


class Capability(BaseModel):
    id: str
    label: str
    state: Literal["local", "export", "planned"]
    permission: Literal["none", "future_opt_in"]


class Manifest(BaseModel):
    schema_version: Literal[1]
    plugins: list[Capability]


# Built-in declarations only: these rows grant no permission and execute no plug-in code.
PLUGINS = (
    ("study-templates", "Modelos completos de estudo e base editável", "local"),
    ("study-plan", "Disciplinas, metas e agenda neste navegador", "local"),
    ("photo-preview", "Visualização local de foto, com registro manual", "local"),
    ("in-app-reminder", "Pendências na agenda com a central aberta", "local"),
    ("calendar", "Exportar evento .ics para importar no calendário", "export"),
    ("obsidian", "Exportar nota .md para abrir no Obsidian", "export"),
    ("notion", "Exportar .md para importar no Notion (sem sincronização)", "export"),
    ("local-ocr", "Extrair texto de imagem e revisar antes de salvar", "planned"),
    ("assistant", "Assistente do Vozilha com provedor opcional", "planned"),
    ("bring-your-own-key", "Usar a própria chave de IA", "planned"),
    ("notion-sync", "Sincronizar páginas selecionadas no Notion", "planned"),
    ("spotify", "Associar playlists e episódios de estudo", "planned"),
    ("manual-reminder-draft", "Preparar lembrete com texto colado manualmente", "local"),
    ("mail-reminders", "Transformar e-mails escolhidos em lembretes", "planned"),
    ("push-notifications", "Receber alertas com o site fechado", "planned"),
    ("learning-platforms", "Importar atividades de plataformas de estudo", "planned"),
)


@router.get("/capabilities", response_model=Manifest)
def capabilities(request: Request):
    plugins = []
    for key, label, state in PLUGINS:
        if key == "local-ocr" and request.app.state.study_ocr_available:
            state = "local"
        plugins.append(Capability(id=key, label=label, state=state,
                                  permission="future_opt_in" if state == "planned" else "none"))
    return Manifest(schema_version=1, plugins=plugins)
