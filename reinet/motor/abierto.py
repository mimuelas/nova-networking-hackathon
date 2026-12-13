"""ReiNet · anyone, not only the room: a live profile for a name.

The room has 47 people already read. This is what happens when somebody else types their name: the same tools, on demand.

  1. Room first: if the name is in the room, the stored profile is returned and nothing is called.
  2. Search engine (Firecrawl): which public LinkedIn profiles carry that name. With `linkedin` this step is skipped.
  3. At the same time: the profile itself through the cascade of enriquecer.py (Unipile if a LinkedIn account is connected,
     otherwise the public profile and posts through Apify, otherwise the search result) and the open web for that name.
  4. One answer: profile, topics and hook from their posts, web mentions, every fact with its source, and how long each
     source took.

Code decides what is shown; no model is called here. Professional public data and city only: never email or phone.
With REINET_GUARDAR_FUERA=1 (decided for the demo on 13/12/2026) the result is kept in the database and the answer says so;
a second lookup of the same person is then answered from there, unless `refrescar` asks for a new read.
Web mentions match by name only, so they are returned apart and marked as not verified unless they also name the
person's company.
"""
import concurrent.futures
import difflib
import os
import re
import time
import urllib.parse

import enriquecer
import fuera
import medir
from sala import _norm

AVISO = ("Public professional data, read on demand from a search engine and public profiles. Each fact carries its source. "
         "Web mentions match by name and may belong to someone else with the same name.")
AVISO_GUARDADO = " Kept in ReiNet's database for this demo only; it is deleted on request."
MAX_CANDIDATOS = 5
MAX_MENCIONES = 6
LECTURA = "reinet_lookup"  # sources.kind of the whole answer, so the next lookup of the same person needs no provider
TIPOS = (("github.com", "GitHub"), ("x.com", "X"), ("twitter.com", "X"), ("youtube.com", "YouTube"), ("medium.com", "article"),
         ("substack.com", "article"), ("dev.to", "article"), ("crunchbase.com", "company profile"), ("instagram.com", "Instagram"))
NO_WEB = ("linkedin.com", "facebook.com", "tiktok.com", "pinterest.", "rocketreach.", "zoominfo.", "signalhire.", "contactout.",
          "apollo.io", "lusha.", "theorg.com", "idcrawl.", "peekyou.", "radaris.")  # LinkedIn has its own step; the rest sell contact data


def _palabras(nombre):
    return [w for w in re.split(r"[^a-z0-9]+", _norm(nombre)) if len(w) > 1]


def _es(nombre, otro):
    """Same person by name: every word of the shorter name is in the longer one."""
    a, b = set(_palabras(nombre)), set(_palabras(otro))
    return bool(a and b) and (a <= b or b <= a)


def _paso(fuentes, fuente, proveedor, fn):
    """Runs one source and records how long it took and what came back. A provider error is a result, not a crash."""
    t0 = time.perf_counter()
    try:
        r, nota = fn()
        ok = True
    except ValueError as e:
        r, nota, ok = None, str(e), False
    fuentes.append({"fuente": fuente, "proveedor": proveedor, "ok": ok, "ms": round((time.perf_counter() - t0) * 1000), "nota": nota})
    return r


PARECIDO = 0.75  # "asensio" finds Asenjo and "kenneth" finds Keneth; "garcia" does not find Garzón


def _casi(w, t):
    """How a typed word matches one word of a name: 2 same word, 1 its start or a likely typo, 0 no match."""
    if w == t:
        return 2
    if len(w) >= 3 and t.startswith(w):
        return 1
    return 1 if len(w) >= 4 and difflib.SequenceMatcher(None, w, t).ratio() >= PARECIDO else 0


def _en_sala(sala, nombre):
    """Room people who could be `nombre`, best match first (every one of them: two people can share a name).

    The room is known and small, so it forgives what a web search cannot: a typo, a missing second surname or only a
    first name. Every typed word has to match a word of the person's name, and at least one of them exactly or by its start.
    """
    q = _palabras(nombre)
    if not q:
        return []
    out = []
    for k, b in sala.by.items():
        if _norm(nombre) == _norm(b["nombre"]):
            out.append((3.0, k))
            continue
        t = _palabras(b["nombre"])
        notas = [max((_casi(w, x) for x in t), default=0) for w in q]
        firme = any(w == x or (len(w) >= 3 and x.startswith(w)) for w in q for x in t)
        if all(notas) and firme:
            out.append((sum(notas) / len(q), k))
    return [k for _, k in sorted(out, key=lambda x: -x[0])]


def _elegir(sala, nombre, pista, fetch, base, t0):
    """A name alone never builds a profile: it answers who could be that person (room people and public LinkedIn
    profiles with that name) so the person picks one. One search; no profile is read and nothing is kept."""
    sala_ids = _en_sala(sala, nombre) if nombre else []
    if len(_palabras(nombre)) < 2 and not sala_ids:
        raise ValueError("Give a first name and a surname, or a linkedin.com/in/… link")
    elegir = []
    for k in sala_ids:
        b, li = sala.by[k], sala.li.get(k) or {}
        elegir.append({"pid": k, "nombre": b["nombre"], "titular": li.get("headline") or b.get("titular"),
                       "lugar": "Jurado del hackathon" if sala.es_jurado(b) else "En la sala del hackathon",
                       "jurado": sala.es_jurado(b), "equipo": b.get("equipo"), "url": li.get("url"), "foto": li.get("foto")})
    fuentes = []
    if len(_palabras(nombre)) < 2:  # a first name alone finds room people; it is not enough to search the web
        return dict(base, modo="choose", elegir=elegir, fuentes=fuentes,
                    nota="Room people with that name. For someone outside the room, give a first name and a surname.",
                    ms=round((time.perf_counter() - t0) * 1000))
    if fetch is None:
        prov, fetch = fuera.buscador()
    else:
        prov = "test"
    if fetch:
        vistos = {re.sub(r"^https?://[^/]+", "", c["url"] or "").rstrip("/").lower() for c in elegir if c["url"]}
        for c in _paso(fuentes, "LinkedIn profiles with that name", prov, lambda: _candidatos(nombre, pista, fetch)) or []:
            if re.sub(r"^https?://[^/]+", "", c["url"]).rstrip("/").lower() not in vistos:
                elegir.append({"nombre": c["nombre"], "titular": c.get("titular"), "extracto": c.get("extracto"), "url": c["url"]})
        if prov != "test":  # faces already kept come with the list; the app reads only the missing ones
            import bd
            hay = bd.fotos_de([c["url"] for c in elegir if c.get("url") and not c.get("foto")])
            for c in elegir:
                if c.get("url") in hay:
                    c["foto"] = hay[c["url"]]
    elif not elegir:
        return dict(base, modo="not connected", nota="Add FIRECRAWL_API_KEY (or APIFY_TOKEN) to search for people. Nothing is made up without it.")
    return dict(base, modo="choose" if elegir else "nothing found", elegir=elegir, fuentes=fuentes,
                nota="Several people can share a name: pick one (pid for a room person, url as linkedin) and call again. Nothing was read or kept."
                if elegir else "No public profile with that name. Try adding a company or a city, or paste the LinkedIn link.",
                ms=round((time.perf_counter() - t0) * 1000))


def _candidatos(nombre, pista, fetch):
    filas = fetch(f'site:linkedin.com/in "{nombre}" {pista or ""}'.strip(), MAX_CANDIDATOS + 3)
    out, vistos = [], set()
    for r in filas:
        p = fuera._persona(r)
        if not p or not _es(nombre, p["nombre"]):
            continue
        clave = re.sub(r"^https?://[^/]+", "", p["url"]).rstrip("/").lower()
        if clave in vistos:
            continue
        vistos.add(clave)
        out.append(p)
    if not out:
        raise ValueError("The search engine shows no public LinkedIn profile with that name")
    return out[:MAX_CANDIDATOS], f"{len(out)} public profile(s) with that name"


def _menciones(nombre, pista, fetch):
    filas = fetch(f'"{nombre}" {pista or ""} -site:linkedin.com'.strip(), MAX_MENCIONES + 6)
    out, vistos = [], set()
    palabras = _palabras(nombre)
    for r in filas:
        host = (urllib.parse.urlparse(r["url"]).hostname or "").lower().removeprefix("www.")
        txt = _norm(f"{r['titulo']} {r['extracto']}")
        if not host or host in vistos or any(x in host for x in NO_WEB) or not all(w in txt for w in palabras):
            continue
        vistos.add(host)
        out.append({"tipo": next((t for h, t in TIPOS if host == h or host.endswith("." + h)), "web"), "titulo": r["titulo"][:140],
                    "extracto": r["extracto"][:240], "url": r["url"], "sitio": host})
    return out[:MAX_MENCIONES], f"{len(out)} page(s) that name them, of {len(filas)} results"


def _hechos(pf, lectura, url):
    """Every fact as {categoria, texto, fuente, url}, the same shape the database and the cards use."""
    h = []
    if pf.get("titular"):
        h.append({"categoria": "headline", "texto": pf["titular"], "fuente": "LinkedIn profile", "url": url})
    if pf.get("acerca"):
        h.append({"categoria": "about", "texto": pf["acerca"], "fuente": "LinkedIn profile", "url": url})
    for e in pf.get("experiencia") or []:
        if e.get("puesto") or e.get("empresa"):
            cuando = " · ".join(x for x in (e.get("desde"), e.get("hasta") or "present") if x)
            h.append({"categoria": "experience", "texto": " at ".join(x for x in (e.get("puesto"), e.get("empresa")) if x) + f" ({cuando})",
                      "fuente": "LinkedIn profile", "url": url})
    for e in pf.get("estudios") or []:
        if e.get("centro"):
            h.append({"categoria": "education", "texto": ", ".join(x for x in (e.get("titulo"), e.get("centro")) if x), "fuente": "LinkedIn profile", "url": url})
    for t in lectura.get("temas") or []:
        h.append({"categoria": "topic", "texto": f"Posts about {t['tema']}", "fuente": t["fuente"], "url": t.get("url"), "fecha": t.get("cuando")})
    for s in lectura.get("senales") or []:
        h.append({"categoria": "signal", "texto": s["senal"], "fuente": s["fuente"], "url": s.get("url"), "fecha": s.get("cuando")})
    for f in lectura.get("faceta_humana") or []:
        h.append({"categoria": "human", "texto": f"{f['que']}: {f['texto']}", "fuente": f["fuente"], "url": f.get("url"), "fecha": f.get("cuando")})
    return h


def _guardar(r, crudo):
    """Stores the person, one row per source read and the facts, through reinet/motor/bd.py. Returns what was written."""
    import bd
    if not bd.conectado():
        return {"guardado": False, "nota": "Database not configured (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)"}
    pf = r["perfil"]
    actual = next((e.get("empresa") for e in pf.get("experiencia") or [] if not e.get("hasta")), None)
    p = bd.guardar_persona({"kind": "external", "aliases": [r["pid"]] if r.get("pid") else [],
                            "nombre": pf.get("nombre") or r["nombre"], "titular": pf.get("titular"), "ciudad": pf.get("ciudad"),
                            "empresa": actual, "linkedin": pf.get("linkedin"), "foto": pf.get("foto"), "bio": pf.get("acerca"),
                            "temas": [t["tema"] for t in r.get("temas") or []],
                            "perfil": {k: pf.get(k) for k in ("experiencia", "estudios", "seguidores")}})
    n = 0
    f = bd.guardar_fuente(p["id"], "linkedin", pf.get("linkedin") or "", raw=crudo.get("perfil"), herramienta=f"abierto.py · {r.get('leido_con')}")
    fecha = lambda x: x if re.fullmatch(r"\d{4}-\d{2}-\d{2}", str(x or "")) else None  # noqa: E731
    n += bd.guardar_datos(p["id"], [{"categoria": h["categoria"], "texto": h["texto"], "url": h.get("url"), "evidencia": h["fuente"],
                                     "fecha": fecha(h.get("fecha")), "confianza": "confirmed"} for h in r["hechos"]], fuente_id=f["id"])
    if r.get("menciones"):
        f2 = bd.guardar_fuente(p["id"], "firecrawl", "", raw=crudo.get("menciones"), herramienta="abierto.py · web search by name")
        n += bd.guardar_datos(p["id"], [{"categoria": "web", "texto": m["titulo"], "detalle": m["extracto"], "url": m["url"], "evidencia": m["evidencia"],
                                         "confianza": m["confianza"]} for m in r["menciones"]], fuente_id=f2["id"])
    _guardar_lectura(p["id"], r)
    return {"guardado": True, "persona_id": p["id"], "datos": n}


def _guardar_lectura(persona_id, r):
    """The whole answer (profile, facts and the app feed) as one source row: the next lookup needs no provider."""
    import bd
    bd.guardar_fuente(persona_id, LECTURA, "", raw={k: v for k, v in r.items() if k not in ("fuentes", "meta", "ms", "guardado")}, herramienta="abierto.py")
    if str(r.get("pid") or "").startswith("V-"):  # so the app can ask for this person by its own id
        bd.guardar_persona({"id": persona_id, "aliases": [r["pid"]]})


def _guardado(nombre, linkedin, ref=None):
    """The stored answer of an earlier live lookup of this person, with when it was read and their row id; None if there
    is none. `ref` is an id or alias (a room person, S-…)."""
    import bd
    if not bd.conectado():
        return None
    try:
        if not (ref or linkedin):
            return None  # never by name: a namesake would get someone else's profile
        p = bd.leer_persona(ref or linkedin, con_datos=False)
        f = next((x for x in (bd.leer_persona(p["id"]) or {}).get("sources") or [] if x["kind"] == LECTURA), None) if p else None
        fila = bd.leer_fuente(f["id"]) if f else None
    except ValueError:
        return None  # the database not answering never breaks a lookup: it is read live instead
    return (fila["raw"], fila["fetched_at"], p["id"]) if fila and isinstance(fila.get("raw"), dict) and fila["raw"].get("perfil") else None


def _de_sala(sala, sid):
    """A room person in the shape of a live answer (perfil, temas, ficha), from what was already read. No calls."""
    import social
    b, li, d = sala.by[sid], sala.li.get(sid) or {}, sala.deep.get(sid) or {}
    partes = lambda t: [x.strip() for x in str(t.get("fechas") or "").split(" - ")]  # noqa: E731
    exp = [{"puesto": t.get("titulo"), "empresa": t.get("empresa"), "desde": partes(t)[0] or None, "hasta": None if t.get("actual") else (partes(t)[-1] or "past")}
           for t in (d.get("trayectoria") or [])[:4] if isinstance(t, dict)]
    est = [{"centro": e.get("centro"), "titulo": e.get("titulo")} for e in (d.get("estudios") or [])[:3] if isinstance(e, dict)]
    f = sala.persona(b)["sala"]
    pf = {"nombre": b["nombre"], "titular": li.get("headline") or b.get("titular"), "ciudad": li.get("ciudad") or b.get("ciudad") or "Madrid",
          "experiencia": exp, "estudios": est, "acerca": li.get("about"), "foto": li.get("foto"), "linkedin": li.get("url")}
    lectura = social.Social(sala).analizar(persona=sid)
    return {"perfil": pf, "temas": lectura.get("temas") or [], "publicaciones_leidas": lectura.get("publicaciones_leidas", 0),
            "ficha": {"nombre": b["nombre"], "rol": b.get("titular") or li.get("headline"), "ciudad": pf["ciudad"],
                      "empresa": next((e["empresa"] for e in exp if e.get("empresa") and not e["hasta"]), None),
                      "sectores": f["sectores"], "busca": f["busca"], "ofrece": f["ofrece"]}}


def _feed_al_dia(r):
    """True when the kept answer carries a feed built with today's rules."""
    import vivo
    return (r.get("feed") or {}).get("v") == vivo.VERSION


def _con_feed(motor, sala, r, fuentes, pid=None, fetch=None):
    """Adds the app feed to an answer (vivo.py) and its steps to the sources. One search for people outside the room."""
    import vivo
    r["feed"], pasos = vivo.feed(motor, sala, r, pid=pid, fetch=fetch)
    r["pid"] = r["feed"]["quien"]["id"]
    fuentes.extend(pasos)


def persona(sala, nombre, pista=None, linkedin=None, guardar=None, fetch=None, leer=None, refrescar=False, motor=None, pid=None):
    """A live profile of someone picked by `linkedin` or `pid`. With only `nombre` (and `pista`: company, city, role)
    it answers `modo: "choose"` with who could be that person (`elegir`) and reads or keeps nothing: a name is not a person.

    `fetch(q, n)` and `leer(url)` can be injected (tests). `guardar`: True stores the result in the database and
    answers from it the next time; None follows REINET_GUARDAR_FUERA=1. `refrescar` reads live even if it is stored.
    `motor` (the engine, motor.Motor): also build the app feed for this person (`feed`, `pid`), room people included.
    `pid`: the app id of someone already looked up (V-…) or of a room person (S-…), instead of a name: answers from
    what was kept, never reads live.
    """
    if pid:
        pid = str(pid).strip()[:60]
        if pid in sala.by:
            nombre = sala.by[pid]["nombre"]
        else:
            antes = _guardado(None, None, ref=pid)
            if not antes:
                return {"modo": "nothing found", "pid": pid, "nota": "Nobody kept under that id. Look them up by name."}
            r = dict(antes[0], modo=f"stored (read live on {antes[1][:16].replace('T', ' ')} UTC)", leido=antes[1],
                     fuentes=[{"fuente": "ReiNet database", "proveedor": "supabase", "ok": True, "ms": 0, "nota": f"read live on {antes[1][:10]}"}])
            if motor and not _feed_al_dia(r):  # kept before the app feed existed
                _con_feed(motor, sala, r, r["fuentes"], pid=pid, fetch=fetch)
                try:
                    _guardar_lectura(antes[2], r)
                except ValueError:
                    pass
            return r
    nombre = re.sub(r"\s+", " ", str(nombre or "")).strip()[:80]
    pista = re.sub(r"\s+", " ", str(pista or "")).strip()[:80] or None
    sid = pid if pid in sala.by else None
    if not linkedin and not sid:
        medir.inicio()
        return dict(_elegir(sala, nombre, pista, fetch, {"nombre": nombre, "pista": pista, "aviso": AVISO}, time.perf_counter()), meta=medir.meta())
    if linkedin:
        enriquecer._slug(linkedin)  # raises a clear error if it is not a profile link
    medir.inicio()
    t0 = time.perf_counter()
    base = {"nombre": nombre, "pista": pista, "aviso": AVISO}
    guardar = guardar if guardar is not None else os.environ.get("REINET_GUARDAR_FUERA") == "1"
    fetch_in = fetch
    if sid:  # already read and checked by hand: the profile needs no provider
        r = dict(base, modo="room (already read, no network call)", persona=sid, ficha_sala=sala.persona(sala.by[sid]),
                 fuentes=[{"fuente": "room data", "proveedor": "none", "ok": True, "ms": round((time.perf_counter() - t0) * 1000), "nota": "stored profile"}])
        if motor:  # the app feed: kept from last time, or built now (one search for people outside the room)
            antes = _guardado(None, None, ref=sid) if guardar and not refrescar else None
            if antes and _feed_al_dia(antes[0]):
                r.update(feed=antes[0]["feed"], pid=sid)
                r["fuentes"].append({"fuente": "ReiNet database", "proveedor": "supabase", "ok": True, "ms": round((time.perf_counter() - t0) * 1000), "nota": f"cards built on {antes[1][:10]}"})
            else:
                extra = dict(_de_sala(sala, sid), nombre=sala.by[sid]["nombre"])
                _con_feed(motor, sala, extra, r["fuentes"], pid=sid, fetch=fetch_in)
                r.update(feed=extra["feed"], pid=sid)
                if guardar:
                    try:
                        import bd
                        fila = bd.leer_persona(sid, con_datos=False) if bd.conectado() else None
                        if fila:
                            _guardar_lectura(fila["id"], extra)
                    except ValueError:
                        pass  # the feed still goes out if the database does not answer
        return dict(r, ms=round((time.perf_counter() - t0) * 1000), meta=medir.meta())
    antes = _guardado(nombre, linkedin) if guardar and not refrescar else None
    if antes:
        r = dict(antes[0], modo=f"stored (read live on {antes[1][:16].replace('T', ' ')} UTC)", leido=antes[1],
                 fuentes=[{"fuente": "ReiNet database", "proveedor": "supabase", "ok": True, "ms": round((time.perf_counter() - t0) * 1000), "nota": f"read live on {antes[1][:10]}"}])
        if motor and not _feed_al_dia(r):  # kept before the app feed existed: build it once and keep it
            _con_feed(motor, sala, r, r["fuentes"], fetch=fetch_in)
            try:
                _guardar_lectura(antes[2], r)
            except ValueError:
                pass
        return dict(r, ms=round((time.perf_counter() - t0) * 1000), meta=medir.meta())
    if fetch is None:
        prov, fetch = fuera.buscador()
        if not fetch and not linkedin:
            return dict(base, modo="not connected", nota="Add FIRECRAWL_API_KEY (or APIFY_TOKEN) to search for people. Nothing is made up without it.")
    else:
        prov = "test"
    leer = leer or enriquecer.perfil
    fuentes, crudo = [], {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as ex:
        web = ex.submit(_paso, fuentes, "open web by name", prov, lambda: _menciones(nombre, pista, fetch)) if fetch and nombre else None
        url = linkedin  # the person was picked: never the first search result by name
        lectura = {}
        if url:
            def _leer():
                r = leer(url)
                if not r.get("perfil"):
                    raise ValueError("; ".join(f"{t['proveedor']}: {t['nota']}" for t in r.get("probados") or []) or r.get("modo") or "nothing found")
                return r, f"{r['modo']}: " + "; ".join(f"{t['proveedor']} {'ok' if t['ok'] else 'no'} ({t['nota']})" for t in r.get("probados") or [])
            lectura = _paso(fuentes, "LinkedIn profile and posts", "cascade", _leer) or {}
        menciones = (web.result() if web else None) or []
    if not lectura.get("perfil"):  # nothing is built or kept from the name alone
        return dict(base, modo="nothing found", fuentes=fuentes, ms=round((time.perf_counter() - t0) * 1000), meta=medir.meta(),
                    nota="That LinkedIn profile could not be read. Check the link and try again.")
    pf = dict(lectura["perfil"])
    pf["linkedin"] = (url or "").split("?")[0] or None
    actual = next((e.get("empresa") for e in pf.get("experiencia") or [] if e.get("empresa") and not e.get("hasta")), None)
    for m in menciones:  # a page that also names their company is very likely them; name alone is not checked
        misma = bool(actual) and _norm(actual) in _norm(f"{m['titulo']} {m['extracto']}")
        m.update(evidencia=f"Same full name and mentions {actual}" if misma else "Same full name only: not verified",
                 confianza="inferred" if misma else "doubtful")
    crudo.update(perfil=lectura or None, menciones=menciones)
    hechos = _hechos(pf, lectura, pf["linkedin"])
    texto = " ".join(x for x in [pf.get("titular"), pf.get("acerca"), pf.get("extracto")] + [e.get("puesto") for e in pf.get("experiencia") or []] if x)
    r = dict(base, modo=f"live ({', '.join(sorted({f['proveedor'] for f in fuentes if f['ok']}))})", perfil=pf,
             leido_con=lectura.get("modo"), publicaciones_leidas=lectura.get("publicaciones_leidas", 0),
             temas=lectura.get("temas") or [], gancho=lectura.get("gancho"), senales=lectura.get("senales") or [],
             faceta_humana=lectura.get("faceta_humana") or [], menciones=menciones, hechos=hechos,
             # ready to pass as `perfil` to buscar_fuera, sala_oportunidades and redactar_mensaje
             ficha={"nombre": pf.get("nombre") or nombre, "rol": pf.get("titular"), "empresa": actual, "ciudad": pf.get("ciudad"), "texto": texto[:2000]},
             fuentes=fuentes, ms=round((time.perf_counter() - t0) * 1000), meta=medir.meta())
    if motor:
        _con_feed(motor, sala, r, fuentes, fetch=fetch_in)
        r.update(ms=round((time.perf_counter() - t0) * 1000), meta=medir.meta())
    if guardar:
        r["aviso"] = AVISO + AVISO_GUARDADO
        try:
            r["guardado"] = _guardar(r, crudo)
        except ValueError as e:  # the lookup still answers if the database does not
            r["guardado"] = {"guardado": False, "nota": str(e)}
    return r


# ---- second read, in the background (approved by Miguel on 13/12/2026) ----
# The first read (persona) only lists web mentions. This opens the best ones once the person is in: GitHub through its
# public API, other pages through Firecrawl. Facts are taken by code (no model): the page title and up to two sentences
# that name the person, each with its link. Nova Recruiter is not searched: the project has no key for it.
MAX_ABRIR = 3
# boilerplate, and never an email or a phone (rule 3 of reinet/CLAUDE.md)
RUIDO = re.compile(r"cookie|living persons|subscri|suscri|newsletter|sign up|log in|inicia sesion|privacy|privacidad|all rights|derechos reservados|@|\+?\d[\d .-]{7,}\d")
ORDEN_TIPO = {"GitHub": 0, "web": 1, "article": 2, "YouTube": 3, "company profile": 4}  # X and Instagram ask for a login


def _github(url, get=None):
    """Public GitHub profile and latest repos of a github.com/<user> link, as facts."""
    import json
    import urllib.request
    login = (urllib.parse.urlparse(url).path.strip("/").split("/") or [""])[0]
    if not re.fullmatch(r"[A-Za-z0-9-]{1,39}", login or ""):
        raise ValueError("Not a GitHub profile link")

    def _get(u):
        medir.llamada("github")
        req = urllib.request.Request(u, headers={"User-Agent": "reinet", "Accept": "application/vnd.github+json"})
        with urllib.request.urlopen(req, timeout=15) as r:
            return json.loads(r.read().decode("utf-8"))
    get = get or _get
    u = get(f"https://api.github.com/users/{login}")
    repos = get(f"https://api.github.com/users/{login}/repos?sort=pushed&per_page=10") or []
    perfil = f"https://github.com/{login}"
    out = []
    if u.get("bio"):
        out.append({"texto": u["bio"].strip(), "detalle": "Bio de GitHub"})
    if u.get("company"):
        out.append({"texto": f"Empresa en GitHub: {u['company'].strip()}"})
    langs = [x for x, _ in __import__("collections").Counter(r["language"] for r in repos if r.get("language") and not r.get("fork")).most_common(3)]
    resumen = f"{u.get('public_repos', 0)} repositorios públicos" + (f", sobre todo en {', '.join(langs)}" if langs else "")
    out.append({"texto": resumen, "resumen": f"GitHub ({u.get('public_repos', 0)} repos)"})
    for r in [r for r in repos if not r.get("fork")][:2]:
        out.append({"texto": f"Repositorio {r['name']}" + (f": {r['description'].strip()}" if r.get("description") else ""), "url": r.get("html_url")})
    for x in out:
        x.setdefault("url", perfil)
    return out, u.get("name") or "", u.get("company") or ""


def _pagina(url, nombre, scrape=None):
    """Title and up to two sentences that name the person, from a page read through Firecrawl."""
    if scrape is None:
        def scrape(u):
            d = fuera._post("https://api.firecrawl.dev/v2/scrape", {"url": u, "formats": ["markdown"], "onlyMainContent": True, "timeout": 20000},
                            os.environ["FIRECRAWL_API_KEY"], timeout=30).get("data") or {}
            return (d.get("metadata") or {}).get("title") or "", d.get("markdown") or ""
    titulo, md = scrape(url)
    texto = re.sub(r"!\[[^\]]*\]\([^)]*\)", " ", md)  # images out
    texto = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", texto)  # links keep their text
    texto = re.sub(r"[#*_>`|]+", " ", texto)
    palabras = _palabras(nombre)
    claves = {palabras[0], palabras[-1]} if palabras else set()  # bios name them by first name after the first line
    frases, vistas = [], set()
    texto = re.sub(r"<[^>]{0,200}>?", " ", texto)  # HTML leftovers
    for f in re.split(r"(?<=[.!?])\s+|\n+", texto):
        f = re.sub(r"\s+", " ", f).strip()
        n = _norm(f)
        pf = re.split(r"[^a-z0-9]+", n)
        if 40 <= len(f) <= 320 and claves & set(pf) and n not in vistas and not f.endswith("?") and not RUIDO.search(n):
            vistas.add(n)
            frases.append((pf[0] not in claves, len(frases), f))  # sentences that start with their name go first
    out = [{"texto": f, "detalle": titulo[:140] or None, "url": url} for _, _, f in sorted(frases)[:2]]
    if not out and titulo:
        out.append({"texto": titulo[:200], "url": url})
    return out, texto


def _elegir_menciones(menciones):
    usables = [m for m in menciones or [] if m.get("tipo") in ORDEN_TIPO]
    usables.sort(key=lambda m: (m.get("confianza") != "inferred", ORDEN_TIPO[m["tipo"]]))
    return usables[:MAX_ABRIR]


def ampliar(sala, pid, get=None, scrape=None, guardar=True):
    """Second read of someone already looked up live (V-…): opens their best web mentions and adds what they say.
    Answers {modo, pid, ampliado: {hechos, fuentes, resumen, leido}}; keeps it with the profile and the app feed, so
    the chat and another browser see it. Reads nothing if it was already done."""
    pid = str(pid or "").strip()[:60]
    antes = _guardado(None, None, ref=pid) if pid else None
    if not antes:
        return {"modo": "nothing found", "pid": pid, "nota": "Nobody kept under that id: look them up first."}
    r, _, persona_id = antes
    if r.get("ampliado"):
        return {"modo": "already expanded", "pid": pid, "ampliado": r["ampliado"]}
    medir.inicio()
    t0 = time.perf_counter()
    pf = r.get("perfil") or {}
    nombre = pf.get("nombre") or r.get("nombre") or ""
    empresa = _norm((r.get("ficha") or {}).get("empresa") or "")
    elegidas = _elegir_menciones(r.get("menciones"))
    fuentes, hechos, crudo = [], [], {}

    def abrir(m):
        t = time.perf_counter()
        try:
            if m["tipo"] == "GitHub":
                xs, gh_nombre, gh_empresa = _github(m["url"], get)
                suyo = _es(nombre, gh_nombre) if gh_nombre else False
                conf = "inferred" if (suyo and empresa and empresa in _norm(gh_empresa)) or m.get("confianza") == "inferred" else "doubtful"
                ev = "GitHub name matches" + (" and so does the company" if conf == "inferred" else "; company not checked") if suyo else "Same name in the search only: not verified"
            else:
                xs, txt = _pagina(m["url"], nombre, scrape)
                crudo[m["url"]] = txt[:4000]
                conf = "inferred" if m.get("confianza") == "inferred" or (empresa and empresa in _norm(txt)) else "doubtful"
                ev = m.get("evidencia") or "Same full name only: not verified"
            for x in xs:
                x.update(categoria="web_page", fuente=f"{m['tipo']} · {m['sitio']}", confianza=conf, evidencia=ev)
            return xs, {"fuente": m["sitio"], "proveedor": "github" if m["tipo"] == "GitHub" else "firecrawl", "ok": bool(xs),
                        "ms": round((time.perf_counter() - t) * 1000), "nota": f"{len(xs)} fact(s)"}
        except Exception as e:  # one page failing never stops the others
            return [], {"fuente": m["sitio"], "proveedor": "github" if m["tipo"] == "GitHub" else "firecrawl", "ok": False,
                        "ms": round((time.perf_counter() - t) * 1000), "nota": str(e)[:200]}
    if elegidas:
        with concurrent.futures.ThreadPoolExecutor(max_workers=MAX_ABRIR) as ex:
            for xs, paso in ex.map(abrir, elegidas):
                hechos += xs
                fuentes.append(paso)
    fuentes.append({"fuente": "Nova Recruiter", "proveedor": "nova", "ok": False, "ms": 0, "nota": "not connected: the project has no Nova Recruiter API key"})
    partes = []
    for h in hechos:
        etiqueta = h.pop("resumen", None) or h["fuente"].split(" · ")[-1]
        if etiqueta not in partes and not (h["fuente"].startswith("GitHub") and any(p.startswith("GitHub") for p in partes)):
            partes.append(etiqueta)
    amp = {"leido": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "hechos": hechos, "fuentes": fuentes,
           "resumen": (f"{len(hechos)} dato(s) nuevo(s): " + ", ".join(partes[:4])) if hechos else "Nada nuevo en las páginas que te nombran"}
    r["ampliado"] = amp
    if isinstance(r.get("feed"), dict):
        r["feed"].setdefault("quien", {})["ampliado"] = [{k: h.get(k) for k in ("texto", "fuente", "url", "confianza")} for h in hechos]
    if guardar:
        try:
            import bd
            if hechos:
                f = bd.guardar_fuente(persona_id, "web_pages", "", raw={"menciones": elegidas, "texto": crudo}, herramienta="abierto.py · second read")
                bd.guardar_datos(persona_id, [{"categoria": h["categoria"], "texto": h["texto"], "detalle": h.get("detalle"), "url": h.get("url"),
                                               "evidencia": h["evidencia"], "confianza": h["confianza"]} for h in hechos], fuente_id=f["id"])
            _guardar_lectura(persona_id, r)
        except ValueError as e:
            amp["guardado"] = {"guardado": False, "nota": str(e)}
    return {"modo": "expanded", "pid": pid, "ampliado": amp, "feed": r.get("feed"), "ms": round((time.perf_counter() - t0) * 1000), "meta": medir.meta()}
