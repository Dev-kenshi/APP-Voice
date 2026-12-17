"""Regras por faixa de idade. Única fonte para o que cada conta pode acessar no servidor."""
from datetime import date

FEATURES = ("estudo", "compartilhar", "salas", "ia_externa", "perfil_publico",
            "chat_global", "mensagens_desconhecidos", "compras", "anuncios_personalizados")
# O responsável só libera itens desta lista. Compras e anúncios nunca entram para menores.
GUARDIAN_MAY_ALLOW = frozenset(("ia_externa", "perfil_publico", "chat_global", "mensagens_desconhecidos"))


def parse_birth(text, today=None):
    today = today or date.today()
    if not isinstance(text, str) or len(text) != 10:
        raise ValueError("data")
    born = date.fromisoformat(text)
    if not date(1900, 1, 1) <= born <= today:
        raise ValueError("data")
    return born


def band(born, today=None):
    today = today or date.today()
    years = today.year - born.year - ((today.month, today.day) < (born.month, born.day))
    return "bebe" if years < 4 else "kids" if years < 14 else "teen" if years < 18 else "adulto"


def allowed(group, approved=(), age_verified=False):
    """Recursos liberados. Faixa desconhecida não recebe nada e ninguém recebe anúncio personalizado."""
    if group == "adulto":
        out = {"estudo", "compartilhar", "salas", "ia_externa", "perfil_publico"}
        # A data digitada, sozinha, não abre contato com desconhecidos nem compras.
        return out | ({"chat_global", "mensagens_desconhecidos", "compras"} if age_verified else set())
    if group == "teen":
        # Salas só abrem com código, sem nome, texto livre ou busca de desconhecidos.
        return {"estudo", "compartilhar", "salas"} | (set(approved) & GUARDIAN_MAY_ALLOW)
    if group == "kids":
        return {"estudo"}
    return set()
