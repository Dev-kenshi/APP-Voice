"""Contas com Supabase Auth. Senhas, hash e e-mails ficam no Supabase. Idade e permissões são decididas aqui."""
from base64 import urlsafe_b64encode
from hashlib import scrypt, sha256
import hmac
import json
import os
import re
import secrets
import time
from urllib.parse import urlencode

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import JSONResponse, RedirectResponse
from starlette.concurrency import run_in_threadpool
import httpx

from services import age_policy as policy
from services import arena_supabase as cloud

PATH = "/api/v1/account"
router = APIRouter(prefix=PATH)
metrics = APIRouter(prefix="/api/v1/metrics")
TERMS = "2026-12-17"
COMMON = ("senha", "password", "123456", "qwerty", "vozilha", "abcdef", "111111")
STEP = re.compile(r"[a-z]{3,14}(-\d{1,2})?")
UUID = re.compile(r"[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}")
KIDS_MESSAGE = "Esta conta precisa ser criada por um responsável."


def enabled():
    return bool(cloud.config())


def social():
    chosen = {x.strip() for x in os.getenv("VOZ_SOCIAL", "").split(",")}
    return [x for x in ("google", "apple", "spotify", "twitter") if x in chosen]


def _site():
    return os.getenv("VOZ_SITE_URL", "https://app-voice.vercel.app").rstrip("/")


def _http():
    return httpx.Client(base_url=cloud.config()[0], timeout=8)


def _auth(method, path, token=None, **kw):
    headers = {"apikey": cloud.config()[2]}
    if token:
        headers["Authorization"] = "Bearer " + token
    with _http() as http:
        return http.request(method, "/auth/v1/" + path, headers=headers, **kw)


def _db(method, table, params=None, body=None):
    secret = cloud.config()[1]
    headers = {"apikey": secret, "Prefer": "return=representation"}
    if secret.startswith("eyJ"):
        headers["Authorization"] = "Bearer " + secret
    with _http() as http:
        res = http.request(method, "/rest/v1/" + table, headers=headers, params=params, json=body)
    if res.status_code == 409:
        raise HTTPException(409, "Registro já existe.")
    res.raise_for_status()
    return res.json() if res.content else []


# --- limites e validação ---

def _key(*parts):
    return sha256("|".join((cloud.config()[1], *parts)).encode()).hexdigest()


def _ip(request):
    host = request.client.host if request.client else "local"
    if os.getenv("VERCEL"):  # a Vercel sobrescreve este cabeçalho
        host = request.headers.get("x-vercel-forwarded-for", host).split(",")[0].strip()[:64]
    return host


def _throttle(keys, window=900):
    """keys: lista de (chave, máximo). Conta no banco, então vale para todas as instâncias."""
    for key, cap in keys:
        rows = _db("GET", "auth_attempts", {"select": "at", "key": f"eq.{key}", "at": f"gt.{time.time() - window}", "limit": cap})
        if len(rows) >= cap:
            raise HTTPException(429, "Muitas tentativas. Aguarde 15 minutos.")


def _attempt(keys):
    _db("DELETE", "auth_attempts", {"at": f"lt.{time.time() - 86400}"})
    _db("POST", "auth_attempts", body=[{"key": k, "at": time.time()} for k, _ in keys])


def _email(data):
    email = data.get("email")
    if not isinstance(email, str) or len(email) > 254 or not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email.strip()):
        raise HTTPException(422, "Confira o e-mail.")
    return email.strip().lower()


def _password(data, email=""):
    word = data.get("senha")
    if not isinstance(word, str) or len(word) < 10 or len(word.encode()) > 72:
        raise HTTPException(422, "Use de 10 a 72 caracteres na senha.")
    low, local = word.lower(), email.split("@")[0].lower()
    if not (re.search(r"[^\W\d_]", word) and re.search(r"[\d\W_]", word)) or len(set(low)) < 5:
        raise HTTPException(422, "Misture letras com números ou símbolos na senha.")
    if any(x in low for x in COMMON) or (len(local) > 3 and local in low):
        raise HTTPException(422, "Evite palavras comuns e o próprio e-mail na senha.")
    return word


def _birth(data):
    try:
        return policy.parse_birth(data.get("nascimento"))
    except ValueError:
        raise HTTPException(422, "Confira a data de nascimento.") from None


def _accept(data):
    if data.get("aceite") is not True or data.get("versao") != TERMS:
        raise HTTPException(422, "Leia e aceite os termos atuais para continuar.")


def _id(data, field):
    value = data.get(field)
    if not isinstance(value, str) or not UUID.fullmatch(value):
        raise HTTPException(422, "Registro inválido.")
    return value


async def _body(request, cap=4096):
    # JSON obrigatório e origem própria barram formulários de outros sites.
    if request.headers.get("content-type", "").split(";")[0].strip().lower() != "application/json":
        raise HTTPException(415, "Envie os dados em JSON.")
    if request.headers.get("sec-fetch-site", "same-origin") not in ("same-origin", "none"):
        raise HTTPException(403, "Origem recusada.")
    raw = bytearray()
    async for chunk in request.stream():
        if len(raw) + len(chunk) > cap:
            raise HTTPException(413, "Pedido muito grande.")
        raw.extend(chunk)
    try:
        data = json.loads(raw or b"{}")
    except (ValueError, RecursionError):
        raise HTTPException(422, "JSON inválido.") from None
    if not isinstance(data, dict):
        raise HTTPException(422, "Pedido inválido.")
    return data


# --- sessão ---

def _cookie(out, name, value, age, same="lax"):
    out.set_cookie(name, value, max_age=age, httponly=True, secure=True, samesite=same, path=PATH)


def _session(out, session):
    _cookie(out, "vz_at", session["access_token"], int(session.get("expires_in", 3600)))
    _cookie(out, "vz_rt", session["refresh_token"], 30 * 86400)
    return out


def _arrive(request, out, session):
    """Abre a sessão. No modo Kids, só o responsável daquela criança pode entrar."""
    if request.cookies.get("vz_kid"):
        from services.family import leave_kid
        user = _auth("GET", "user", session["access_token"])
        if user.status_code != 200 or not leave_kid(request, user.json()["id"]):
            raise HTTPException(403, "Só o responsável por este perfil pode sair do Kids.")
        out.delete_cookie("vz_kid", path="/")
    return _session(out, session)


def _clear(out):
    for name in ("vz_at", "vz_rt", "vz_pk", "vz_pw"):
        out.delete_cookie(name, path=PATH)
    return out


def _too_young(request, born):
    """Recusa menores de 14 e mantém a recusa por 24 horas, mesmo que a data seja trocada."""
    if not request.cookies.get("vz_idade") and policy.band(born) not in ("kids", "bebe"):
        return None
    out = _clear(JSONResponse({"detail": KIDS_MESSAGE}, 403))
    _cookie(out, "vz_idade", "1", 86400)
    return out


class Person:
    def __init__(self, user, row, token, fresh=None):
        self.id, self.user, self.row, self.token, self.fresh = user["id"], user, row, token, fresh
        self.confirmed = bool(user.get("email_confirmed_at"))
        self.band = policy.band(policy.parse_birth(row["birth"])) if row else None
        self.approved, self.consented = (), self.band == "adulto"
        if self.band == "teen":
            found = _db("GET", "guardian_consents", {"select": "scope", "minor": f"eq.{self.id}", "revoked_at": "is.null"})
            self.consented = bool(found)
            self.approved = found[0]["scope"] if found else ()

    @property
    def caps(self):
        if not self.row or not self.confirmed or not self.consented:
            return set()
        return policy.allowed(self.band, self.approved, bool(self.row.get("age_verified_at")))


def _person(request, need_row=True):
    token, fresh = request.cookies.get("vz_at"), None
    res = _auth("GET", "user", token) if token else None
    if (res is None or res.status_code in (401, 403)) and request.cookies.get("vz_rt"):
        new = _auth("POST", "token", params={"grant_type": "refresh_token"}, json={"refresh_token": request.cookies["vz_rt"]})
        if new.status_code == 200:
            fresh = new.json()
            token = fresh["access_token"]
            res = _auth("GET", "user", token)
    if res is None or res.status_code != 200:
        raise HTTPException(401, "Entre na sua conta.")
    user = res.json()
    rows = _db("GET", "accounts", {"select": "*", "user_id": f"eq.{user['id']}"})
    if need_row and not rows:
        raise HTTPException(428, "Informe a data de nascimento para concluir a conta.")
    return Person(user, rows[0] if rows else None, token, fresh)


def _adult(request):
    person = _person(request)
    if person.band != "adulto" or not person.confirmed:
        raise HTTPException(403, "Esta ação exige conta de responsável com 18 anos ou mais e e-mail confirmado.")
    return person


def _reply(person, data):
    out = JSONResponse(data, headers={"Cache-Control": "no-store"})
    return _session(out, person.fresh) if person.fresh else out


def _create_row(user_id, born):
    _db("POST", "accounts", body={"user_id": user_id, "birth": born.isoformat(), "terms_version": TERMS})


def _pin(pin, salt=None):
    salt = salt or secrets.token_bytes(16)
    return salt.hex() + ":" + scrypt(pin.encode(), salt=salt, n=2 ** 14, r=8, p=1).hex()


# --- ações ---

def _signup(request, data):
    email = _email(data)
    word = _password(data, email)
    _accept(data)
    born = _birth(data)
    refused = _too_young(request, born)
    if refused:
        return refused
    keys = [(_key("cadastro", _ip(request)), 10)]
    _throttle(keys)
    _attempt(keys)
    res = _auth("POST", "signup", params={"redirect_to": _site() + "/"}, json={"email": email, "password": word})
    if res.status_code == 429:
        raise HTTPException(429, "Muitas tentativas. Aguarde alguns minutos.")
    if res.status_code >= 500:
        raise HTTPException(503, "Cadastro indisponível. Tente novamente.")
    if res.status_code < 300:
        found = res.json()
        user = found.get("user") or found
        # E-mail já cadastrado volta sem identidades. A resposta ao visitante é a mesma.
        if user.get("identities"):
            try:
                _create_row(user["id"], born)
            except HTTPException:
                pass  # cadastro repetido antes da confirmação mantém a primeira data
    return JSONResponse({"mensagem": "Enviamos um link de confirmação se o e-mail puder ser usado."})


def _login(request, data):
    email, word = _email(data), data.get("senha")
    if not isinstance(word, str) or not 1 <= len(word) <= 200:
        raise HTTPException(422, "Informe a senha.")
    keys = [(_key("entrar", email), 8), (_key("entrar-ip", _ip(request)), 40)]
    _throttle(keys)
    res = _auth("POST", "token", params={"grant_type": "password"}, json={"email": email, "password": word})
    if res.status_code != 200:
        _attempt(keys)
        raise HTTPException(401, "E-mail ou senha incorretos, ou e-mail ainda não confirmado.")
    return _arrive(request, JSONResponse({"ok": True}), res.json())


def _recover(request, data):
    email = _email(data)
    keys = [(_key("recuperar", email), 3), (_key("recuperar-ip", _ip(request)), 10)]
    _throttle(keys)
    _attempt(keys)
    _auth("POST", "recover", params={"redirect_to": _site() + "/"}, json={"email": email})
    return JSONResponse({"mensagem": "Se houver uma conta, o link de recuperação chegará por e-mail."})


def _recovery_signature(token, expires):
    message = f"recovery:{expires}:{token}".encode()
    return hmac.new(cloud.config()[1].encode(), message, sha256).hexdigest()


def _new_password(request, data):
    # Só vale logo após o link de recuperação, marcado por cookie próprio.
    expires, _, signature = request.cookies.get("vz_pw", "").partition(".")
    token = request.cookies.get("vz_at")
    if (not token or not re.fullmatch(r"[0-9]{1,12}", expires) or int(expires) <= time.time()
            or not signature.isascii() or not secrets.compare_digest(signature, _recovery_signature(token, expires))):
        raise HTTPException(403, "Abra o link de recuperação enviado por e-mail.")
    person = _person(request, need_row=False)
    if person.token != token:
        raise HTTPException(403, "Solicite outro link de recuperação.")
    word = _password(data, person.user.get("email") or "")
    if _auth("PUT", "user", person.token, json={"password": word}).status_code != 200:
        raise HTTPException(422, "Senha recusada. Escolha outra.")
    _auth("POST", "logout", person.token, params={"scope": "global"})
    return _clear(JSONResponse({"mensagem": "Senha trocada. Entre novamente."}))


def _set_birth(request, data):
    """Primeiro acesso por login social. A data não pode ser trocada depois."""
    person = _person(request, need_row=False)
    if person.row:
        raise HTTPException(409, "A data de nascimento já foi registrada.")
    _accept(data)
    born = _birth(data)
    refused = _too_young(request, born)
    if refused:
        return refused
    _create_row(person.id, born)
    return _reply(person, {"ok": True})


def _logout(request, data):
    if request.cookies.get("vz_at"):
        _auth("POST", "logout", request.cookies["vz_at"], params={"scope": "local"})  # os outros aparelhos continuam
    return _clear(JSONResponse({"ok": True}))


def _ask_guardian(request, data):
    person = _person(request)
    if person.band != "teen":
        raise HTTPException(409, "Esta conta não precisa de responsável.")
    code = "".join(secrets.choice("ABCDEFGHJKLMNPQRSTUVWXYZ23456789") for _ in range(10))
    _db("DELETE", "guardian_codes", {"minor": f"eq.{person.id}"})
    _db("POST", "guardian_codes", body={"code_hash": _key("codigo", code), "minor": person.id, "expires": time.time() + 86400})
    return _reply(person, {"codigo": code})


def _approve(request, data):
    person = _adult(request)
    if data.get("declaro") is not True:
        raise HTTPException(422, "Confirme que você é responsável legal.")
    scope = data.get("liberar", [])
    if not isinstance(scope, list) or any(not isinstance(x, str) or x not in policy.GUARDIAN_MAY_ALLOW for x in scope):
        raise HTTPException(422, "Permissão inválida.")
    keys = [(_key("codigo-de", person.id), 8)]
    _throttle(keys)
    code = str(data.get("codigo", "")).strip().upper()
    found = _db("GET", "guardian_codes", {"select": "minor", "code_hash": f"eq.{_key('codigo', code)}", "expires": f"gt.{time.time()}"})
    if not found or found[0]["minor"] == person.id:
        _attempt(keys)
        raise HTTPException(404, "Código inválido ou vencido.")
    minor = found[0]["minor"]
    _db("DELETE", "guardian_codes", {"minor": f"eq.{minor}"})
    old = _db("PATCH", "guardian_consents", {"minor": f"eq.{minor}", "revoked_at": "is.null"}, {"revoked_at": "now"})
    _db("POST", "guardian_consents", body={"minor": minor, "guardian": person.id, "scope": sorted(set(scope)), "terms_version": TERMS,
                                           "minutes": old[0]["minutes"] if old else 0})  # nova aprovação mantém o limite de tempo
    return _reply(person, {"ok": True})


def _revoke(request, data):
    person = _adult(request)
    _db("PATCH", "guardian_consents", {"minor": f"eq.{_id(data, 'menor')}", "guardian": f"eq.{person.id}", "revoked_at": "is.null"},
        {"revoked_at": "now"})
    return _reply(person, {"ok": True})


def _child(request, data):
    person = _adult(request)
    _accept(data)
    born, name, pin, avatar = _birth(data), data.get("apelido"), data.get("pin"), data.get("avatar")
    if policy.band(born) != "kids":
        raise HTTPException(422, "Perfis Kids são para crianças de 4 a 13 anos.")
    if not isinstance(name, str) or not re.fullmatch(r"[^\W\d_][^\W_]{0,15}", name.strip()):
        raise HTTPException(422, "Use um apelido de uma palavra, com até 16 letras.")
    if not isinstance(pin, str) or not re.fullmatch(r"[0-9]{4,6}", pin) or len(set(pin)) == 1:
        raise HTTPException(422, "Use um PIN de 4 a 6 números, sem repetir um só.")
    if type(avatar) is not int or not 0 <= avatar < 6:
        raise HTTPException(422, "Escolha um avatar.")
    if len(_db("GET", "children", {"select": "id", "guardian": f"eq.{person.id}"})) >= 6:
        raise HTTPException(409, "Limite de 6 perfis.")
    _db("POST", "children", body={"guardian": person.id, "nickname": name.strip(), "avatar": avatar,
                                  "birth": born.isoformat(), "pin_hash": _pin(pin), "terms_version": TERMS})
    return _reply(person, {"ok": True})


def _child_enter(request, data):
    person, child = _adult(request), _id(data, "id")
    keys = [(_key("pin", child), 5)]
    _throttle(keys)
    rows = _db("GET", "children", {"select": "*", "id": f"eq.{child}", "guardian": f"eq.{person.id}"})
    if not rows:
        raise HTTPException(404, "Perfil inexistente.")
    stored = rows[0]["pin_hash"]
    if not secrets.compare_digest(stored, _pin(str(data.get("pin", ""))[:6], bytes.fromhex(stored.split(":")[0]))):
        _attempt(keys)
        raise HTTPException(403, "PIN incorreto.")
    from services.family import enter_kid
    return enter_kid(JSONResponse({"apelido": rows[0]["nickname"], "recursos": sorted(policy.allowed("kids"))}), child)


def _child_remove(request, data):
    person = _adult(request)
    child = _id(data, "id")
    if _db("DELETE", "children", {"id": f"eq.{child}", "guardian": f"eq.{person.id}"}):
        _db("DELETE", "usage_days", {"subject": f"eq.{child}"})
    return _reply(person, {"ok": True})


ACTIONS = {"signup": _signup, "login": _login, "recover": _recover, "password": _new_password, "birth": _set_birth,
           "logout": _logout, "guardian-request": _ask_guardian, "guardian-approve": _approve, "guardian-revoke": _revoke,
           "child": _child, "child-enter": _child_enter, "child-remove": _child_remove}


async def _run(fn, *args):
    if not enabled():
        raise HTTPException(503, "Contas online ainda não estão abertas.")
    try:
        return await run_in_threadpool(fn, *args)
    except (httpx.HTTPError, KeyError, TypeError, ValueError):
        raise HTTPException(503, "Contas indisponíveis. Tente novamente.") from None


@router.get("/status")
def status():
    return JSONResponse({"enabled": enabled(), "social": social() if enabled() else [], "termos": TERMS},
                        headers={"Cache-Control": "no-store"})


@router.get("/me")
async def me(request: Request):
    def read():
        person = _person(request, need_row=False)
        out = {"id": person.id, "email": person.user.get("email"), "confirmado": person.confirmed, "faixa": person.band,
               "falta_idade": person.row is None, "aguarda_responsavel": person.band == "teen" and not person.consented,
               "recursos": sorted(person.caps), "perfis": [], "vinculos": []}
        if person.band == "adulto":
            out["perfis"] = _db("GET", "children", {"select": "id,nickname,avatar", "guardian": f"eq.{person.id}"})
            out["vinculos"] = _db("GET", "guardian_consents", {"select": "minor,scope,granted_at", "guardian": f"eq.{person.id}", "revoked_at": "is.null"})
        return _reply(person, out)
    return await _run(read)


@router.get("/allow/{feature}")
async def allow(feature: str, request: Request):
    """Porta única para recursos por idade. Responde 403 mesmo que a tela seja alterada."""
    def read():
        if feature not in policy.FEATURES:
            raise HTTPException(404, "Recurso inexistente.")
        person = _person(request)
        if feature not in person.caps:
            raise HTTPException(403, "Recurso indisponível para esta conta.")
        return _reply(person, {"ok": True})
    return await _run(read)


@router.get("/social/{provider}")
async def social_start(provider: str):
    if not enabled() or provider not in social():
        raise HTTPException(404, "Login indisponível.")
    verifier = secrets.token_urlsafe(48)
    challenge = urlsafe_b64encode(sha256(verifier.encode()).digest()).decode().rstrip("=")
    out = RedirectResponse(cloud.config()[0] + "/auth/v1/authorize?" + urlencode({
        "provider": provider, "redirect_to": _site() + PATH + "/callback",
        "code_challenge": challenge, "code_challenge_method": "s256"}), 303)
    _cookie(out, "vz_pk", verifier, 600)
    return out


@router.get("/callback")
async def social_end(request: Request, code: str = ""):
    def finish():
        out, verifier = RedirectResponse("/#entrar", 303), request.cookies.get("vz_pk")
        if verifier and re.fullmatch(r"[\w-]{8,200}", code):
            res = _auth("POST", "token", params={"grant_type": "pkce"}, json={"auth_code": code, "code_verifier": verifier})
            if res.status_code == 200:
                _arrive(request, out, res.json())
        out.delete_cookie("vz_pk", path=PATH)
        return out
    return await _run(finish)


@router.get("/confirm")
async def confirm(request: Request, token_hash: str = "", type: str = ""):
    """Destino dos links de e-mail. Os modelos do Supabase precisam apontar para cá."""
    def finish():
        if type not in ("email", "recovery") or not re.fullmatch(r"[\w-]{16,200}", token_hash):
            return RedirectResponse("/#entrar", 303)
        res = _auth("POST", "verify", json={"type": type, "token_hash": token_hash})
        if res.status_code != 200:
            return RedirectResponse("/#entrar", 303)
        session = res.json()
        out = _arrive(request, RedirectResponse("/#nova-senha" if type == "recovery" else "/#entrar", 303), session)
        if type == "recovery":
            expires = str(int(time.time()) + 900)
            signature = _recovery_signature(session["access_token"], expires)
            _cookie(out, "vz_pw", f"{expires}.{signature}", 900, "strict")
        return out
    return await _run(finish)


@router.post("/{action}")
async def act(action: str, request: Request):
    if action not in ACTIONS:
        raise HTTPException(404, "Ação inexistente.")
    return await _run(ACTIONS[action], request, await _body(request, 2_000_000 if action == "progress" else 4096))


@metrics.post("/onboarding")
async def onboarding(request: Request):
    """Eventos sem conta, endereço ou identificador. Só etapa, duração e faixa."""
    data = await _body(request)
    ms, step = data.get("ms"), data.get("etapa")
    if (data.get("evento") not in ("etapa", "pulou", "saiu", "fim", "ativou") or not isinstance(step, str)
            or not STEP.fullmatch(step) or data.get("faixa") not in ("bebe", "kids", "teen", "adulto", "nd")
            or type(ms) is not int or not 0 <= ms <= 3600000 or data.keys() - {"evento", "etapa", "ms", "faixa"}):
        raise HTTPException(422, "Evento inválido.")

    def store():
        # O endereço entra só como resumo com segredo, em outra tabela, e some em até um dia.
        keys = [(_key("metrica", _ip(request)), 150)]
        _throttle(keys)
        _attempt(keys)
        _db("POST", "onboarding_events", body={"step": step, "event": data["evento"], "ms": ms, "band": data["faixa"]})
        return JSONResponse({"ok": True}, 202)
    return await _run(store)
