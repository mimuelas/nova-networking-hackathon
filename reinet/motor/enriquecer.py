"""ReiNet · enriquecer en cascada.

El patrón que usan los buscadores de contactos: para cada dato se prueban los proveedores por orden, se para en el
primero que contesta y se guarda quién lo dijo. Aquí, para una persona de fuera de la sala (un enlace de LinkedIn):

  1. Unipile, con la cuenta de LinkedIn del propio usuario: experiencia, estudios y publicaciones.
  2. Apify, con un actor de posts de LinkedIn, si hay uno configurado.
  3. El buscador (Firecrawl): solo titular y extracto públicos.

Y para una marca: sus anuncios activos en la biblioteca de anuncios de Meta (Apify).

Todo bajo demanda y sin guardar. La respuesta dice qué proveedores se probaron y cuál contestó. Sin email ni teléfono.
"""
import datetime
import json
import os
import re
import urllib.error
import urllib.parse
import urllib.request

import concurrent.futures
import threading
import time

import fuera
import medir
from social import analizar_textos

fuera.PROVEEDORES.update({
    "unipile": ("UNIPILE_API_KEY", "LinkedIn experience and posts, through your own connected account"),
})
MAX_POSTS = 8
_CUENTA = []
_CACHE = {}      # slug → (cuándo, respuesta). Solo en memoria: se pierde al parar el proceso, nada va a disco
CACHE_TTL = 1800
HILOS_LINKEDIN = 3  # lecturas a la vez con la cuenta del usuario: pocas, para no parecer un robot
MAX_LINKEDIN = int(os.environ.get("REINET_MAX_LINKEDIN") or 40)  # perfiles leídos por arranque del servidor
_LEIDOS = {"n": 0}
_CANDADO = threading.Lock()
_COLA = threading.Semaphore(HILOS_LINKEDIN)


def _slug(url):
    u = urllib.parse.urlparse(url if "://" in (url or "") else "https://" + (url or ""))
    host = (u.hostname or "").lower()
    m = re.match(r"/in/([^/?#]+)", u.path or "") if u.scheme in ("http", "https") and (host == "linkedin.com" or host.endswith(".linkedin.com")) else None
    if not m:
        raise ValueError("Pasa el enlace de un perfil: linkedin.com/in/…")
    return urllib.parse.unquote(m.group(1))


# ---------- 1. Unipile (API v2: dirección fija, la cuenta va en la ruta) ----------
UNIPILE = "https://api.unipile.com/v2"


def _unipile(path):
    medir.llamada("unipile")
    req = urllib.request.Request(UNIPILE + path, headers={"X-API-KEY": os.environ["UNIPILE_API_KEY"], "accept": "application/json",
                                                          "User-Agent": "reinet/0.1"})
    try:
        with urllib.request.urlopen(req, timeout=45) as r:
            return json.loads(r.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        raise ValueError(f"Unipile answered {e.code}") from None
    except urllib.error.URLError as e:
        raise ValueError(f"Unipile could not be reached: {e.reason}") from None


def _cuenta():
    if os.environ.get("UNIPILE_ACCOUNT_ID"):
        return os.environ["UNIPILE_ACCOUNT_ID"]
    if _CUENTA:
        return _CUENTA[0]  # en memoria, para no preguntarlo en cada perfil
    cuentas = _unipile("/accounts").get("data") or []
    li = next((c for c in cuentas if "linkedin" in json.dumps(c).lower()), None)
    if not li:
        raise ValueError("no LinkedIn account is connected in Unipile yet (dashboard → Accounts → connect LinkedIn)")
    _CUENTA.append(li["id"])
    return li["id"]


def _f(d, *claves):
    return next((d[c] for c in claves if d.get(c)), None)


def _dias(iso):
    try:
        t = datetime.datetime.fromisoformat(str(iso).replace("Z", "+00:00"))
        return max(0, (datetime.datetime.now(datetime.timezone.utc) - t).days)
    except ValueError:
        return None


def _nom(x):
    return x.get("name") if isinstance(x, dict) else x


def _leer_unipile(url):
    """Experiencia, estudios y posts con la cuenta de LinkedIn del usuario (API v2). Campos comprobados contra una respuesta
    real el 12/12/2026. No se leen teléfonos ni webs personales aunque la API los devuelva."""
    cuenta = urllib.parse.quote(_cuenta())
    p = _unipile(f"/{cuenta}/users/{urllib.parse.quote(_slug(url))}?with_sections=linkedin_experience_preview&with_sections=linkedin_education_preview")
    sp = p.get("specifics") or {}
    exp = [{"puesto": e.get("job_title"), "empresa": _nom(e.get("company")), "desde": e.get("started_on"), "hasta": e.get("ended_on")}
           for e in (sp.get("experience") or [])[:4] if isinstance(e, dict)]
    est = [{"centro": _nom(e.get("school")), "titulo": e.get("degree")} for e in (sp.get("education") or [])[:3] if isinstance(e, dict)]
    posts = []
    if p.get("id"):
        r = _unipile(f"/{cuenta}/users/{urllib.parse.quote(p['id'])}/posts?limit={MAX_POSTS}")
        posts = [{"texto": x.get("text") or "", "dias": _dias(x.get("created_at")), "cuando": (x.get("created_at") or "")[:10],
                  "fuente": "LinkedIn post", "url": (x.get("share_url") or "").split("?")[0] or None}  # sin el rastro de quién lo abrió
                 for x in r.get("data") or [] if isinstance(x, dict) and not x.get("is_repost")]
    return {"nombre": p.get("display_name"), "titular": p.get("description"), "ciudad": p.get("location"), "experiencia": exp, "estudios": est,
            "seguidores": p.get("followers_count"), "posts": posts}


# ---------- 2. Apify (perfil público y posts, sin la cuenta de LinkedIn de nadie) ----------
APIFY_PERFIL = "harvestapi~linkedin-profile-scraper"  # perfil público sin cookies; 0,004 $ por perfil (leído el 12/12/2026)
APIFY_POSTS = "harvestapi~linkedin-profile-posts"     # posts públicos sin cookies; 0,002 $ por post


def _apify(actor, payload):
    return fuera._post(f"https://api.apify.com/v2/acts/{actor}/run-sync-get-dataset-items?timeout=60", payload, os.environ["APIFY_TOKEN"], timeout=90)


def _txt(d):
    return d.get("text") if isinstance(d, dict) else d


def _apify_perfil(url):
    """Titular, ciudad, experiencia y estudios del perfil público. Campos comprobados contra una respuesta real el 12/12/2026.
    El actor también puede devolver correos: no se piden (modo sin email) ni se leen."""
    rows = _apify(os.environ.get("APIFY_PROFILE_ACTOR") or APIFY_PERFIL,
                  {"profileScraperMode": "Profile details no email ($4 per 1k)", "queries": [url]})
    r = next((x for x in rows if isinstance(x, dict) and (x.get("firstName") or x.get("headline"))), None) if isinstance(rows, list) else None
    if not r:
        raise ValueError("The profile actor returned nothing for that link")
    medir._E["usd"] += medir.TARIFAS["apify_perfil"]
    loc = r.get("location") if isinstance(r.get("location"), dict) else {}
    fin = lambda e: None if "present" in str(_txt(e.get("endDate")) or "present").lower() else _txt(e.get("endDate"))  # noqa: E731
    exp = [{"puesto": e.get("position"), "empresa": e.get("companyName"), "desde": _txt(e.get("startDate")), "hasta": fin(e)}
           for e in (r.get("experience") or [])[:4] if isinstance(e, dict)]
    est = [{"centro": e.get("schoolName"), "titulo": " ".join(x for x in (e.get("degree"), e.get("fieldOfStudy")) if x) or None}
           for e in (r.get("education") or [])[:3] if isinstance(e, dict)]
    foto = r.get("photo") if isinstance(r.get("photo"), str) else None
    if foto and foto.startswith("https://"):
        try:
            _guardar_fotos({_slug(url).lower(): foto})
        except ValueError:
            pass
    return {"nombre": " ".join(x for x in (r.get("firstName"), r.get("lastName")) if x) or None, "titular": r.get("headline"),
            "ciudad": (loc.get("parsed") or {}).get("text") or loc.get("linkedinText"), "experiencia": exp, "estudios": est,
            "seguidores": r.get("followerCount"), "acerca": (r.get("about") or "")[:600] or None, "foto": foto}


MAX_FOTOS = 8


def fotos(urls, leer=None):
    """Photo of up to 8 public LinkedIn profiles in a single Apify run, so a list of people can show faces without
    reading each profile one by one. Returns {url as given: photo url}; profiles without a photo are left out.
    Only the photo is kept from the answer; nothing is stored. `leer(payload)` can be injected (tests)."""
    if not isinstance(urls, list) or not urls:
        raise ValueError("Pass urls: a list of linkedin.com/in/… links")
    por_slug = {}
    for u in urls[:MAX_FOTOS]:
        por_slug.setdefault(_slug(str(u)).lower(), str(u))  # raises on anything that is not a LinkedIn profile
    guardadas, cache = {}, leer is None  # tests inject `leer` and never touch the database
    if cache:
        fuera.cargar_env()
        import bd
        guardadas = {s: f for s, f in bd.fotos_de([f"https://www.linkedin.com/in/{s}" for s in por_slug]).items()}
        guardadas = {bd.linkedin_slug(u): f for u, f in guardadas.items()}
    faltan = [s for s in por_slug if s not in guardadas]
    out = {por_slug[s]: f for s, f in guardadas.items() if s in por_slug}
    if not faltan:
        return {"modo": "stored", "fotos": out, "nota": f"{len(out)} photo(s) from ReiNet's database, none read."}
    if leer is None:
        if not os.environ.get("APIFY_TOKEN"):
            return {"modo": "not connected", "fotos": out, "nota": "Add APIFY_TOKEN to read profile photos."}
        leer = lambda p: _apify(os.environ.get("APIFY_PROFILE_ACTOR") or APIFY_PERFIL, p)  # noqa: E731
    rows = leer({"profileScraperMode": "Profile details no email ($4 per 1k)", "queries": [f"https://www.linkedin.com/in/{s}" for s in faltan]})
    rows = [r for r in rows if isinstance(r, dict)] if isinstance(rows, list) else []
    medir._E["usd"] += medir.TARIFAS["apify_perfil"] * len(rows)
    nuevas = {}
    for r in rows:
        foto = r.get("photo") if isinstance(r.get("photo"), str) and r["photo"].startswith("https://") else None
        try:
            s = _slug(r.get("linkedinUrl") or "").lower()
        except ValueError:
            s = None
        s = s if s in por_slug else str(r.get("publicIdentifier") or "").lower()
        if foto and s in por_slug:
            out[por_slug[s]] = nuevas[s] = foto
    if cache and nuevas:
        _guardar_fotos(nuevas)
    return {"modo": "live (apify)", "fotos": out, "nota": f"{len(out)} photo(s) for {len(por_slug)} profile(s); {len(nuevas)} read now and kept."}


def _guardar_fotos(fotos):
    """Keeps {slug: photo} so the next list shows these faces at once. Never breaks the read that found them."""
    try:
        import bd
        if bd.conectado():
            bd.guardar_fotos(fotos)
    except Exception:  # noqa: BLE001
        pass


def _apify_posts(url):
    rows = _apify(os.environ.get("APIFY_LINKEDIN_ACTOR") or APIFY_POSTS, {"targetUrls": [url], "maxPosts": MAX_POSTS})
    posts = []
    for x in (rows if isinstance(rows, list) else [])[:MAX_POSTS]:
        if not isinstance(x, dict) or not (x.get("content") or x.get("text")):
            continue
        pa = x.get("postedAt")
        fecha = pa.get("date") if isinstance(pa, dict) else pa if isinstance(pa, str) else None  # el actor da {date, timestamp…}
        posts.append({"texto": x.get("content") or x.get("text") or "", "dias": _dias(fecha) if fecha else None, "cuando": (fecha or "")[:10] or None,
                      "fuente": "LinkedIn post", "url": (x.get("linkedinUrl") or x.get("url") or "").split("?")[0] or None})
    medir._E["usd"] += len(posts) * medir.TARIFAS["apify_post"]
    return posts


def por_apify(url):
    """Perfil y posts a la vez, por el perfil público: no usa la sesión de LinkedIn de nadie. Vale con que conteste uno de los dos."""
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as ex:
        fp, fq = ex.submit(_apify_perfil, url), ex.submit(_apify_posts, url)
        try:
            datos = fp.result()
        except ValueError:
            datos = None
        try:
            posts = fq.result()
        except ValueError:
            posts = []
    if not datos and not posts:
        raise ValueError("The actors returned neither a profile nor posts")
    return dict(datos or {"nombre": None, "titular": None, "ciudad": None, "experiencia": [], "estudios": []}, posts=posts)


# ---------- 3. Buscador ----------
def por_buscador(url):
    slug = _slug(url)
    r = next((x for x in fuera._firecrawl(f'site:linkedin.com/in "{slug}"', 3) if slug.lower() in x["url"].lower()), None)
    p = fuera._persona(r) if r else None
    if not p:
        raise ValueError("The search engine has no public result for that profile")
    return {"nombre": p["nombre"], "titular": p["titular"], "ciudad": None, "experiencia": [], "estudios": [], "posts": [], "extracto": p["extracto"]}


def por_unipile(url):
    """Puerta única a LinkedIn: como mucho HILOS_LINKEDIN lecturas a la vez entre todas las peticiones, y un tope por
    arranque del servidor. Pasado el tope no se lee más: la cascada sigue con lo que enseña el buscador."""
    with _CANDADO:
        if _LEIDOS["n"] >= MAX_LINKEDIN:
            raise ValueError(f"LinkedIn read budget for this run is used up ({MAX_LINKEDIN}); showing search results only")
        _LEIDOS["n"] += 1
    with _COLA:
        return _leer_unipile(url)


def linkedin_restantes():
    return max(0, MAX_LINKEDIN - _LEIDOS["n"])


CASCADA = [("unipile", ("UNIPILE_API_KEY",), por_unipile),
           ("apify", ("APIFY_TOKEN",), por_apify),
           ("firecrawl", ("FIRECRAWL_API_KEY",), por_buscador)]


def perfil(url, cascada=None):
    """Enriquece un perfil de fuera probando proveedores por orden. Devuelve lo encontrado y la traza de quién contestó."""
    fuera.cargar_env()
    clave = _slug(url).lower()
    if cascada is None and clave in _CACHE and time.time() - _CACHE[clave][0] < CACHE_TTL:
        medir.cache()
        r = _CACHE[clave][1]
        return dict(r, modo=r["modo"].replace("live", "cached", 1))
    traza, datos = [], None
    for nombre, claves, fn in cascada or CASCADA:
        faltan = [c for c in claves if not os.environ.get(c)]
        if faltan:
            traza.append({"proveedor": nombre, "ok": False, "nota": "not connected: add " + ", ".join(faltan)})
            continue
        try:
            datos = fn(url)
            traza.append({"proveedor": nombre, "ok": True, "nota": f"{len(datos['experiencia'])} roles, {len(datos['posts'])} posts"})
            break
        except ValueError as e:
            traza.append({"proveedor": nombre, "ok": False, "nota": str(e)})
    out = {"url": url.split("?")[0], "probados": traza, "aviso": fuera.AVISO}
    if not datos:
        return dict(out, modo="not connected" if all("not connected" in t["nota"] for t in traza) else "nothing found")
    lectura = analizar_textos(datos.pop("posts"), datos.get("nombre") or "") if datos.get("posts") else {}
    datos.pop("posts", None)
    r = dict(out, modo=f"live ({traza[-1]['proveedor']})", perfil=datos, **lectura)
    if cascada is None:
        _CACHE[clave] = (time.time(), r)
    return r


# ---------- anuncios de una marca ----------
def anuncios(marca, pais="ES", limite=5, fetch=None):
    """Anuncios activos de una marca en la biblioteca de anuncios de Meta. Dato de empresa, público por ley en la UE."""
    marca = (marca or "").strip()
    if len(marca) < 2:
        raise ValueError("Falta la marca o el nombre de la página")
    fuera.cargar_env()
    base = {"marca": marca, "pais": pais, "fuente": "Meta Ad Library"}
    if fetch is None:
        if not os.environ.get("APIFY_TOKEN"):
            return dict(base, modo="not connected", anuncios=[], nota="Add APIFY_TOKEN to reinet/.env to read the ad library.")
        actor = os.environ.get("APIFY_ADS_ACTOR", "apify~facebook-ads-scraper")
        fetch = lambda u, n: fuera._post(f"https://api.apify.com/v2/acts/{actor}/run-sync-get-dataset-items?timeout=110",  # noqa: E731
                                         {"startUrls": [{"url": u}], "resultsLimit": n}, os.environ["APIFY_TOKEN"], timeout=130)
    limite = max(1, min(int(limite or 5), 10))
    u = ("https://www.facebook.com/ads/library/?active_status=active&ad_type=all&media_type=all&search_type=keyword_unordered"
         f"&country={urllib.parse.quote(pais)}&q={urllib.parse.quote(marca)}")
    out, filas = [], fetch(u, limite) or []
    medir._E["usd"] += len(filas) * medir.TARIFAS["apify_anuncio"]
    for r in filas:
        s = r.get("snapshot") or {}
        texto = (s.get("body") or {}).get("text") if isinstance(s.get("body"), dict) else None
        out.append({"pagina": r.get("pageName") or s.get("pageName"), "texto": (texto or "")[:280], "desde": (r.get("startDateFormatted") or "")[:10],
                    "plataformas": r.get("publisherPlatform") or [], "formato": s.get("displayFormat"), "enlace": s.get("linkUrl"),
                    "url": f"https://www.facebook.com/ads/library/?id={r.get('adArchiveID')}" if r.get("adArchiveID") else None})
    propias = [a for a in out if marca.lower() in (a["pagina"] or "").lower()]
    return dict(base, modo="live (apify)", anuncios=out, de_su_pagina=len(propias),
                gancho=(f"{propias[0]['pagina']} is running ads right now, the latest since {propias[0]['desde']}" if propias else None))


# ---------- filtro por ciudad comprobada ----------
MAX_VERIFICAR = 6  # cada perfil leído es una visita desde el LinkedIn del usuario: tope bajo a propósito


def en_ciudad(resultado, ciudad, leer=None):
    """Sobre una respuesta de fuera.buscar: lee los primeros perfiles y deja solo los que LinkedIn sitúa en esa ciudad.
    Los que no se pueden comprobar salen aparte, no se dan por buenos."""
    c = fuera._norm(ciudad or "")
    if not c:
        raise ValueError("Falta la ciudad")
    leer = leer or perfil
    dentro, fuera_, sin, porque = [], [], [], []
    candidatos = resultado.get("gente", [])[:MAX_VERIFICAR]
    with concurrent.futures.ThreadPoolExecutor(max_workers=HILOS_LINKEDIN) as ex:
        leidos = list(ex.map(lambda g: leer(g["url"]), candidatos))
    for g, r in zip(candidatos, leidos):
        donde = (r.get("perfil") or {}).get("ciudad")
        if not donde or not any(x in r["modo"] for x in ("(unipile", "(apify")):  # solo vale la ciudad que da el propio perfil
            sin.append(g["nombre"])
            porque.append({"nombre": g["nombre"], "motivo": "; ".join(f"{t['proveedor']}: {t['nota']}" for t in r.get("probados") or [] if not t.get("ok")) or "LinkedIn shows no location"})
        elif c in fuera._norm(donde):
            dentro.append(dict(g, ciudad=donde, experiencia=(r["perfil"].get("experiencia") or [])[:2], gancho=r.get("gancho")))
        else:
            fuera_.append({"nombre": g["nombre"], "ciudad": donde})
    return dict(resultado, gente=dentro, ciudad_comprobada=ciudad, en_otra_ciudad=fuera_, sin_comprobar=sin, sin_comprobar_por=porque,
                nota_ciudad=f"Checked {len(dentro) + len(fuera_) + len(sin)} profiles (cap {MAX_VERIFICAR}) against their LinkedIn location.")
