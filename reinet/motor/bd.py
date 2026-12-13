"""ReiNet database client (Supabase), standard library only.

The server keeps here what the scrapers bring back: one row per person (people), one row per read of a
source (sources) and one row per fact with its URL (facts). Schema: supabase/migrations/. Guide: supabase/README.md.

It talks to the project's REST API with the service role key, which bypasses row level security:
server only, never in the browser. Needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the environment
(or in .env / reinet/.env). Without them conectado() is False and every other call raises ValueError.

    import bd
    if bd.conectado():
        p = bd.guardar_persona({"nombre": "Ada Lovelace", "linkedin": "https://www.linkedin.com/in/ada"})
        f = bd.guardar_fuente(p["id"], "firecrawl", "https://ada.dev", raw=respuesta, herramienta="fuera.py")
        bd.guardar_datos(p["id"], [{"categoria": "project", "texto": "Analytical Engine notes",
                                    "url": "https://ada.dev/notes", "evidencia": "Signed page"}], fuente_id=f["id"])
        ficha = bd.leer_persona("https://www.linkedin.com/in/ada")   # by id, alias or LinkedIn URL
"""
import json
import os
import re
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
TIMEOUT = 20

# Engine (Spanish) and room-data (English) names -> people columns.
_PERSON = {
    "id": "id", "kind": "kind", "tipo": "kind", "simulated": "simulated", "simulado": "simulated",
    "aliases": "aliases", "alias": "aliases",
    "full_name": "full_name", "name": "full_name", "nombre": "full_name",
    "headline": "headline", "titular": "headline",
    "role": "role", "rol": "role", "cargo": "role", "title": "role",
    "company": "company", "empresa": "company", "org": "company",
    "city": "city", "ciudad": "city", "country": "country", "pais": "country",
    "team": "team", "equipo": "team", "bio": "bio",
    "linkedin_url": "linkedin_url", "linkedin": "linkedin_url",
    "github_url": "github_url", "github": "github_url",
    "website_url": "website_url", "web": "website_url",
    "avatar_url": "avatar_url", "foto": "avatar_url",
    "roles": "roles", "sectors": "sectors", "sectores": "sectors", "topics": "topics", "temas": "topics",
    "offers": "offers", "ofrece": "offers", "seeks": "seeks", "busca": "seeks",
    "profile": "profile", "perfil": "profile", "notes": "notes", "nota": "notes",
}
_LISTS = {"aliases", "roles", "sectors", "topics", "offers", "seeks"}
_FACT = {
    "category": "category", "categoria": "category",
    "label": "label", "texto": "label", "titulo": "label", "nombre": "label",
    "detail": "detail", "detalle": "detail", "resumen": "detail",
    "url": "url", "evidence": "evidence", "evidencia": "evidence", "fuente": "evidence",
    "confidence": "confidence", "confianza": "confidence",
    "happened_on": "happened_on", "fecha": "happened_on",
    "data": "data",
}


def _load_env():
    """Read .env and reinet/.env once, without overriding what the environment already has."""
    for path in (ROOT / ".env", ROOT / "reinet" / ".env"):
        if not path.exists():
            continue
        for line in path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            if v.strip() and not os.environ.get(k.strip()):
                os.environ[k.strip()] = v.strip().strip('"').strip("'")


_load_env()


def _config():
    url, key = os.environ.get("SUPABASE_URL"), os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
    if not (url and key):
        raise ValueError("Supabase not configured: set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY")
    return url.rstrip("/"), key


def conectado():
    """True when the database can be used (both variables are set)."""
    return bool(os.environ.get("SUPABASE_URL") and os.environ.get("SUPABASE_SERVICE_ROLE_KEY"))


def _rest(method, table, params=None, body=None, prefer=None):
    """One call to the REST API. Returns the decoded JSON (a list of rows) or None when there is no body."""
    url, key = _config()
    q = "?" + urllib.parse.urlencode(params, safe="(),.*:{}\"") if params else ""
    headers = {"apikey": key, "Authorization": f"Bearer {key}", "Content-Type": "application/json"}
    if prefer:
        headers["Prefer"] = prefer
    data = json.dumps(body, ensure_ascii=False).encode("utf-8") if body is not None else None
    req = urllib.request.Request(f"{url}/rest/v1/{table}{q}", data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
            text = r.read().decode("utf-8")
            return json.loads(text) if text else None
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"Supabase {method} {table}: {e.code} {e.read().decode('utf-8', 'replace')[:400]}") from None


def _quoted(value):
    """A value inside a PostgREST filter list: double-quoted, with quotes and backslashes escaped."""
    return '"' + str(value).replace("\\", "\\\\").replace('"', '\\"') + '"'


def linkedin_slug(url):
    """'https://www.linkedin.com/in/Ada-L/?x=1' -> 'ada-l'; None when it is not a profile address."""
    m = re.search(r"linkedin\.com/in/([^/?#\s]+)", url or "", re.I)
    return urllib.parse.unquote(m.group(1)).lower() if m else None


def _find(ref):
    """The people row for an id, an alias or a LinkedIn profile URL, or None."""
    ref = str(ref or "").strip()
    if not ref:
        return None
    slug = linkedin_slug(ref)
    if slug:
        # URLs are stored as found, percent-encoded or not ('i%C3%B1igo-…' or 'iñigo-…'): look for both spellings
        forms = {slug, urllib.parse.quote(slug, safe="-_.~")}
        likes = ",".join(f"linkedin_url.ilike.{_quoted(f'*linkedin.com/in/{f}*')}" for f in sorted(forms))
        rows = _rest("GET", "people", {"or": f"({likes})", "limit": "5"})
        rows = [r for r in rows if linkedin_slug(r.get("linkedin_url")) == slug]
    else:
        v = _quoted(ref)
        rows = _rest("GET", "people", {"or": f"(id.eq.{v},aliases.cs.{{{v}}})", "limit": "2"})
        rows.sort(key=lambda r: r["id"] != ref)
    return rows[0] if rows else None


def _person_row(persona):
    row = {}
    for k, v in (persona or {}).items():
        col = _PERSON.get(k)
        if not col or v is None:
            continue
        if col in _LISTS:
            v = [str(x) for x in (v if isinstance(v, (list, tuple)) else [v]) if x not in (None, "")]
        elif col in ("github_url", "website_url") and not isinstance(v, str):
            continue                                  # the engine also uses these names for nested blocks
        row.setdefault(col, v) if k != col else row.__setitem__(col, v)
    return row


def guardar_persona(persona):
    """Create or update one person and return the stored row.

    Accepts the engine's names (nombre, titular, ciudad, empresa, linkedin, ofrece, busca...) or the column
    names. The person is matched by id, then by alias, then by LinkedIn URL; a new one gets the id `p-<uuid>`.
    Only the fields given are written; aliases are added to the ones already there.
    Email, phone and address are never stored (reinet/CLAUDE.md, rule 3): there is no column for them.
    """
    row = _person_row(persona)
    current = None
    for ref in [row.get("id"), *row.get("aliases", []), row.get("linkedin_url")]:
        current = _find(ref) if ref else None
        if current:
            break
    if current:
        if row.get("id") and row["id"] != current["id"]:
            row.setdefault("aliases", []).append(row["id"])
        row.pop("id", None)
        if "aliases" in row:
            row["aliases"] = sorted(set(current.get("aliases") or []) | set(row["aliases"]) - {current["id"]})
        if not row:
            return current
        return _rest("PATCH", "people", {"id": f"eq.{current['id']}"}, row, "return=representation")[0]
    if not row.get("full_name"):
        raise ValueError("guardar_persona: a new person needs a name (nombre)")
    row.setdefault("id", f"p-{uuid.uuid4()}")
    return _rest("POST", "people", None, row, "return=representation")[0]


def guardar_fuente(persona_id, tipo, url="", raw=None, herramienta=None, leido=None):
    """Record one read of one source for a person and return its row (with `id`).

    tipo: linkedin, linkedin_posts, github, web, firecrawl, apify, unipile, nova, dataset, engine, manual...
    url: the address read ('' if it has none). raw: the provider's answer as it came. leido: ISO timestamp, now by default.
    Reading the same (person, tipo, url) again replaces the previous row.
    """
    row = {"person_id": persona_id, "kind": tipo, "url": url or "", "raw": raw if raw is not None else {}, "tool": herramienta}
    if leido:
        row["fetched_at"] = leido
    return _rest("POST", "sources", {"on_conflict": "person_id,kind,url"}, row,
                 "resolution=merge-duplicates,return=representation")[0]


def guardar_datos(persona_id, datos, fuente_id=None, reemplazar=True):
    """Store facts about a person; returns how many were written.

    Each fact: {categoria, texto, url, evidencia, detalle, fecha, confianza ('confirmed' | 'inferred' | 'doubtful'), data}
    (or the column names). A fact without text is skipped. With fuente_id and reemplazar, the facts that source
    had before are deleted first, so reading a source again does not duplicate them.
    """
    rows = []
    for d in datos or []:
        row = {"person_id": persona_id, "source_id": fuente_id, "data": d.get("data", d)}
        for k, v in d.items():
            col = _FACT.get(k)
            if col and col != "data" and v not in (None, ""):
                row.setdefault(col, str(v))
        if not row.get("label"):
            continue
        row.setdefault("category", "other")
        row["label"] = row["label"][:500]
        for col in ("detail", "url", "evidence", "happened_on"):
            row.setdefault(col, None)
        row.setdefault("confidence", "confirmed")
        rows.append(row)
    if fuente_id is not None and reemplazar:
        _rest("DELETE", "facts", {"source_id": f"eq.{fuente_id}"})
    for i in range(0, len(rows), 200):
        _rest("POST", "facts", None, rows[i:i + 200], "return=minimal")
    return len(rows)


def leer_persona(ref, con_datos=True):
    """The person for an id, an alias or a LinkedIn URL, or None.

    With con_datos the row carries `sources` (without the raw answers) and `facts`.
    """
    p = _find(ref)
    if not p or not con_datos:
        return p
    pid = f"eq.{p['id']}"
    p["sources"] = _rest("GET", "sources", {"person_id": pid, "select": "id,kind,url,tool,fetched_at", "order": "fetched_at.desc"})
    p["facts"] = _rest("GET", "facts", {"person_id": pid, "order": "category,id", "select": "id,source_id,category,label,detail,url,evidence,confidence,happened_on"})
    return p


def leer_fuente(fuente_id):
    """One source row with its raw answer, or None."""
    rows = _rest("GET", "sources", {"id": f"eq.{int(fuente_id)}"})
    return rows[0] if rows else None


def buscar_personas(texto, limite=10):
    """People whose name, headline or company contains the text (case-insensitive)."""
    t = re.sub(r"[(),*\"\\]", " ", str(texto or "")).strip()
    if not t:
        return []
    like = f"ilike.*{t}*"
    return _rest("GET", "people", {"or": f"(full_name.{like},headline.{like},company.{like})",
                                   "select": "id,kind,full_name,headline,role,company,city,linkedin_url,avatar_url,aliases",
                                   "order": "full_name", "limit": str(int(limite))})


def cuenta_de(token):
    """The account (accounts row) of the user who owns that Supabase access token, or None if it is not valid."""
    url, key = _config()
    req = urllib.request.Request(f"{url}/auth/v1/user", headers={"Authorization": f"Bearer {token}", "apikey": key})
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
            user = json.loads(r.read().decode("utf-8"))
    except (urllib.error.URLError, TimeoutError):
        return None
    rows = _rest("GET", "accounts", {"id": f"eq.{user['id']}"})
    return rows[0] if rows else None


def enlazar_cuenta(cuenta_id, persona_id):
    """Link an account to a person (after a live lookup created the person): the app then opens that profile."""
    return _rest("PATCH", "accounts", {"id": f"eq.{cuenta_id}"}, {"app_pid": persona_id}, "return=representation")


def _vigente(url):
    """False once the LinkedIn photo address is past its own expiry (its `e=` parameter, in seconds)."""
    m = re.search(r"[?&]e=(\d{9,11})", url or "")
    return not m or int(m.group(1)) > time.time() + 3600


def fotos_guardadas(slugs):
    """{slug: photo url} for the slugs already in `photos` whose address has not expired."""
    slugs = sorted({s for s in slugs if s})
    if not slugs:
        return {}
    rows = _rest("GET", "photos", {"slug": f"in.({','.join(_quoted(s) for s in slugs)})", "select": "slug,url"}) or []
    return {r["slug"]: r["url"] for r in rows if _vigente(r["url"])}


def guardar_fotos(fotos):
    """Keeps {slug: photo url} in `photos`, replacing older reads."""
    rows = [{"slug": s, "url": u, "read_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())} for s, u in fotos.items() if s and u]
    if rows:
        _rest("POST", "photos", {"on_conflict": "slug"}, rows, "resolution=merge-duplicates,return=minimal")
    return len(rows)


def fotos_de(urls):
    """{url as given: photo} for LinkedIn links whose photo is already kept. Never raises: without Supabase, or if it
    fails, the list just goes without faces and the app reads them as before."""
    try:
        if not conectado():
            return {}
        por = {u: linkedin_slug(u) for u in urls if u}
        hay = fotos_guardadas(por.values())
        return {u: hay[s] for u, s in por.items() if s in hay}
    except Exception:  # noqa: BLE001 - a cache miss must never break a search
        return {}
