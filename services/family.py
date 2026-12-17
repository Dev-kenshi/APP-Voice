"""Progresso na conta, tempo de uso e modo Kids. Completa services/accounts.py."""
from datetime import datetime, timedelta, timezone
import json
import secrets
import time

from fastapi import HTTPException, Request
from fastapi.responses import JSONResponse
import httpx

from services import accounts as acc
from services import age_policy as policy
from services import arena_supabase as cloud

BRASILIA = timezone(timedelta(hours=-3))
TICK = 75  # o app avisa a cada 30 segundos. Intervalos maiores contam como pausa
KID_MINUTES, TEEN_MINUTES = (5, 10, 15), (0, 30, 60, 120)


def _day(back=0):
    return (datetime.now(BRASILIA).date() - timedelta(days=back)).isoformat()


def _student(request):
    person = acc._person(request)
    if "estudo" not in person.caps:
        raise HTTPException(403, "Confirme o e-mail e a aprovação do responsável.")
    return person


# --- progresso ---

def _progress(request):
    person = _student(request)
    rows = acc._db("GET", "progress", {"select": "version,data", "user_id": f"eq.{person.id}"})
    return acc._reply(person, {"versao": rows[0]["version"] if rows else 0, "dados": json.loads(rows[0]["data"]) if rows else None})


def _progress_save(request, data):
    """Grava só se ninguém gravou depois da versão que este aparelho conhece."""
    person, base, content = _student(request), data.get("base"), data.get("dados")
    if type(base) is not int or base < 0 or not isinstance(content, dict):
        raise HTTPException(422, "Progresso inválido.")
    row = {"version": base + 1, "data": json.dumps(content, ensure_ascii=False), "updated_at": "now"}
    if base:
        saved = acc._db("PATCH", "progress", {"user_id": f"eq.{person.id}", "version": f"eq.{base}"}, row)
        if not saved:
            raise HTTPException(409, "Há um progresso mais novo na conta.")
    else:
        acc._db("POST", "progress", body={**row, "user_id": person.id})
    return acc._reply(person, {"versao": base + 1})


def _progress_remove(request, data):
    person = acc._person(request)
    acc._db("DELETE", "progress", {"user_id": f"eq.{person.id}"})
    return acc._reply(person, {"ok": True})


# --- tempo de uso ---

def _usage(subject, days=1):
    rows = acc._db("GET", "usage_days", {"select": "day,seconds,stars,last", "subject": f"eq.{subject}", "day": f"gte.{_day(days - 1)}"})
    return sorted(rows, key=lambda r: r["day"])


def _count(subject, stars=0, beat=False):
    now, rows = time.time(), _usage(subject)
    if not rows:
        row = {"subject": subject, "day": _day(), "seconds": 0, "stars": stars, "last": now}
        try:
            acc._db("POST", "usage_days", body=row)
        except HTTPException:  # outra aba criou a linha do dia primeiro
            row = _usage(subject)[0]
        return row
    row, gap = rows[0], now - rows[0]["last"]
    change = {"stars": row["stars"] + stars}
    if beat:
        change |= {"seconds": row["seconds"] + (round(gap) if 0 < gap <= TICK else 0), "last": now}
    acc._db("PATCH", "usage_days", {"subject": f"eq.{subject}", "day": f"eq.{_day()}"}, change)
    return {**row, **change}


def _clock(row, minutes):
    return {"segundos": row["seconds"], "minutos": minutes, "livre": not minutes or row["seconds"] < minutes * 60}


def _teen_minutes(user_id):
    rows = acc._db("GET", "guardian_consents", {"select": "minutes", "minor": f"eq.{user_id}", "revoked_at": "is.null"})
    return rows[0].get("minutes") or 0 if rows else 0


def _tick(request, data):
    if request.cookies.get("vz_kid"):
        child = _kid(request)
        return JSONResponse(_clock(_count(child["id"], beat=True), child["minutes"]))
    person = _student(request)
    if person.band != "teen":  # adultos não têm o tempo registrado
        return acc._reply(person, {"segundos": 0, "minutos": 0, "livre": True})
    return acc._reply(person, _clock(_count(person.id, beat=True), _teen_minutes(person.id)))


def _set_minutes(request, data):
    person, kind, minutes = acc._adult(request), data.get("tipo"), data.get("minutos")
    if kind not in ("kids", "teen") or type(minutes) is not int or minutes not in (KID_MINUTES if kind == "kids" else TEEN_MINUTES):
        raise HTTPException(422, "Escolha um limite da lista.")
    who = acc._id(data, "id")
    if kind == "kids":
        saved = acc._db("PATCH", "children", {"id": f"eq.{who}", "guardian": f"eq.{person.id}"}, {"minutes": minutes})
    else:
        saved = acc._db("PATCH", "guardian_consents", {"minor": f"eq.{who}", "guardian": f"eq.{person.id}", "revoked_at": "is.null"}, {"minutes": minutes})
    if not saved:
        raise HTTPException(404, "Perfil inexistente.")
    return acc._reply(person, {"ok": True})


def _report(request):
    """Últimos sete dias. O responsável vê tempo e estrelas, sem respostas ou textos."""
    person = acc._adult(request)
    clean = lambda who: [{"dia": r["day"], "segundos": r["seconds"], "estrelas": r["stars"]} for r in _usage(who, 7)]
    out = [{"tipo": "kids", "id": c["id"], "nome": c["nickname"], "minutos": c["minutes"], "uso": clean(c["id"])}
           for c in acc._db("GET", "children", {"select": "id,nickname,minutes", "guardian": f"eq.{person.id}"})]
    links = acc._db("GET", "guardian_consents", {"select": "minor,minutes", "guardian": f"eq.{person.id}", "revoked_at": "is.null"})
    out += [{"tipo": "teen", "id": c["minor"], "nome": f"Adolescente {i}", "minutos": c.get("minutes") or 0, "uso": clean(c["minor"])}
            for i, c in enumerate(links, 1)]
    return acc._reply(person, {"pessoas": out})


# --- modo Kids ---

def _kid_id(request):
    child, _, rest = (request.cookies.get("vz_kid") or "").partition(".")
    until, _, sign = rest.partition(".")
    if not acc.UUID.fullmatch(child) or not until.isdigit() or int(until) < time.time() \
            or not secrets.compare_digest(sign, acc._key("kid", child, until)):
        return None
    return child


def _kid(request):
    child = _kid_id(request)
    rows = acc._db("GET", "children", {"select": "*", "id": f"eq.{child}"}) if child else []
    if not rows:
        raise HTTPException(401, "Chame seu responsável para entrar de novo.")
    return rows[0]


def enter_kid(out, child):
    """Troca a sessão do responsável pela da criança. Sair exige novo login do responsável."""
    until = str(int(time.time()) + 12 * 3600)
    for name in ("vz_at", "vz_rt", "vz_pk", "vz_pw"):
        out.delete_cookie(name, path=acc.PATH)
    out.set_cookie("vz_kid", f"{child}.{until}.{acc._key('kid', child, until)}", max_age=12 * 3600, httponly=True,
                   secure=True, samesite="strict", path="/")
    return out


def leave_kid(request, user_id):
    """Só o responsável daquela criança encerra o modo Kids neste navegador."""
    child = _kid_id(request)
    rows = acc._db("GET", "children", {"select": "guardian", "id": f"eq.{child}"}) if child else []
    return not rows or rows[0]["guardian"] == user_id


def _kid_home(request):
    child = _kid(request)
    week = _usage(child["id"], 7)
    today = week[-1] if week and week[-1]["day"] == _day() else {"seconds": 0}
    grown = policy.parse_birth(child["birth"]).isoformat() <= f"{int(_day()[:4]) - 8}{_day()[4:]}"
    return JSONResponse({"apelido": child["nickname"], "avatar": child["avatar"], "estilo": child.get("style"),
                         "grupo": "8-13" if grown else "4-7", "estrelas": sum(r["stars"] for r in week),
                         **_clock(today, child["minutes"])}, headers={"Cache-Control": "no-store"})


def _kid_done(request, data):
    child, stars, style = _kid(request), data.get("estrelas"), data.get("estilo")
    if style is not None:
        if type(style) is not int or not 0 <= style <= 3:
            raise HTTPException(422, "Escolha inválida.")
        acc._db("PATCH", "children", {"id": f"eq.{child['id']}"}, {"style": style})
        return JSONResponse({"ok": True})
    if type(stars) is not int or not 0 <= stars <= 3:
        raise HTTPException(422, "Resultado inválido.")
    row = _count(child["id"])
    if not _clock(row, child["minutes"])["livre"]:
        raise HTTPException(403, "O tempo de hoje acabou.")
    return JSONResponse(_clock(_count(child["id"], stars=stars), child["minutes"]))


# --- exclusão da conta ---

def _remove_account(request, data):
    """Apaga conta, progresso, vínculos, perfis Kids e tempo de uso. Não há volta."""
    person = acc._person(request, need_row=False)
    if acc._email({"email": data.get("email")}) != (person.user.get("email") or "").lower():
        raise HTTPException(422, "Digite o e-mail desta conta para confirmar.")
    for child in acc._db("GET", "children", {"select": "id", "guardian": f"eq.{person.id}"}):
        acc._db("DELETE", "usage_days", {"subject": f"eq.{child['id']}"})
    acc._db("DELETE", "usage_days", {"subject": f"eq.{person.id}"})
    secret = cloud.config()[1]
    headers = {"apikey": secret, **({"Authorization": "Bearer " + secret} if secret.startswith("eyJ") else {})}
    with acc._http() as http:
        res = http.request("DELETE", "/auth/v1/admin/users/" + person.id, headers=headers)
    if res.status_code >= 300:
        raise httpx.HTTPError("exclusão recusada")
    return acc._clear(JSONResponse({"mensagem": "Conta excluída."}))


acc.ACTIONS.update({"progress": _progress_save, "progress-remove": _progress_remove, "tick": _tick, "minutes": _set_minutes,
                    "kid-done": _kid_done, "account-remove": _remove_account})


@acc.router.get("/progress")
async def progress(request: Request):
    return await acc._run(_progress, request)


@acc.router.get("/family")
async def family(request: Request):
    return await acc._run(_report, request)


@acc.router.get("/kid")
async def kid(request: Request):
    return await acc._run(_kid_home, request)
