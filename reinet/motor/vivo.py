"""ReiNet · the app's feed for someone read live, computed on the spot.

The app (prototypes/app) reads one "feed" per person: who they are and their decks of cards. For the people of the
demo that feed is built ahead by scripts/build.py. This builds the same shape, in the app's language (Spanish), for a
person that abierto.py has just read, so they follow the same flow: summary, onboarding, first step, decks, Home.

Where each deck comes from:
  conocer   real people first: public profiles outside the room that fit (fuera.py, one search) and people in the room
            who work on the same things; then the engine's matches in the simulated dataset, labelled as such.
  rutas     the engine's routes in the simulated dataset (same rule as for the jury and the team).
  eventos   this week's real Luma events, matched by the person's topics; if none fits, the next three, without
            claiming that they fit.
  reactivar left out: it needs people the person already knows, and nothing public says who they are.

Code decides every card and its reason; no model is called. No emails or phones.
"""
import re
import threading
import time
import urllib.parse

import fuera
from sala import SECTOR, _norm

_LOCK = threading.Lock()  # the engine's prepared profiles are a shared dict: one live person at a time
MAX_FUERA, MAX_SALA, MAX_CONOCER = 5, 4, 12
VERSION = 2  # of the feed's rules: a feed kept with another number is built again (abierto.py)
SIN_EMAIL = {"valor": None, "tipo": "no_publicado", "fuente": "No consta un email publicado por la persona: contacto por su perfil público"}
CLAUDE = {"activo": False, "nota": "Plantilla del motor. En el chat, tu agente lo reescribe con tu tono; no cambia a quién ni por qué."}
TEMA_ES = {"AI agents": "Agentes de IA", "hackathons": "Hackathons", "startups and founding": "Startups", "product": "Producto",
           "data and ML": "Datos y ML", "security": "Seguridad", "fintech and banking": "Fintech", "health and biotech": "Salud",
           "robotics": "Robótica", "energy": "Energía", "teaching and talks": "Charlas y formación", "hiring": "Contratación"}
SECTOR_ES = {"agents": "agentes de IA", "ai": "IA", "marketing": "marketing", "cybersecurity": "ciberseguridad", "creators": "creadores",
             "sales": "ventas", "product": "producto", "talent": "talento", "fintech": "fintech", "education": "educación",
             "data": "datos", "health": "salud", "design": "diseño"}
# what the engine looks for in the simulated dataset for this person (motor._prep_conocer)
TEMA_DATASET = {"agents": "agente|ia\\b|automatiz", "ai": "ia\\b|inteligencia|automatiz", "data": "datos|analit", "marketing": "marketing|marca|visibilidad",
                "sales": "venta|cliente", "talent": "talento|seleccion|recruit", "product": "producto", "education": "formacion|aprend|curso",
                "fintech": "finanz|pago", "health": "salud", "design": "diseno", "cybersecurity": "seguridad", "creators": "contenido|creador"}


def _slug(texto):
    return re.sub(r"[^a-z0-9]+", "-", _norm(texto)).strip("-")[:40]


def pid_de(linkedin, nombre):
    """Stable app id of a live person: V- plus their LinkedIn public identifier (or their name if there is no link)."""
    m = re.search(r"linkedin\.com/in/([^/?#]+)", linkedin or "")
    return "V-" + (_slug(urllib.parse.unquote(m.group(1))) if m else _slug(nombre))


def _rol_corto(titular):
    """First title of a headline: 'Senior Data Engineer | Data Architect · …' -> 'Senior Data Engineer'."""
    h = re.split(r"\s[|·•]\s|\s@\s|\sat\s|\sen\s", (titular or "").strip())[0]
    return h.strip(" ,.-")[:70] or None


def _primero(nombre):
    return (nombre or "").split(" ")[0]


def _minus(t):
    return t[:1].lower() + t[1:] if t else t


def _lista(xs):
    xs = list(xs)
    if len(xs) == 1:
        return xs[0]
    return ", ".join(xs[:-1]) + (" e " if re.match(r"h?i", _norm(xs[-1])) else " y ") + xs[-1]


def _sectores(sala, ficha):
    """Sectors of the person, in the engine's keys (ai, agents, data…), read from headline, about and roles."""
    try:
        return [_norm(s) for s in fuera.ficha_de(sala, ficha)["sala"]["sectores"]]
    except ValueError:  # nothing in their text names a sector the engine knows
        return []


def _paso(yo, card, motivo):
    """The template message. `motivo` is the reason said to the person (second person), not the card's line about them."""
    p = card["persona"]
    txt = (f"Hola {_primero(p['nombre'])}, soy {_primero(yo)}. He visto tu perfil público" + (f" ({p['rol'][:80]})" if p.get("rol") else "")
           + f" y te escribo porque {motivo}. ¿Te va bien que te haga dos preguntas concretas?")
    return {"mensaje": txt, "lo_envia": "la persona, nunca el agente", "redactado_por": "plantilla determinista", "claude": CLAUDE, "para": p["email"]}


def _encaje(score, mx=11):
    return {"pct": round(100 * min(score, mx) / mx), "puntos": score, "max": mx,
            "como": "Suma de los pesos de los motivos comprobados, sobre el máximo posible en esta baraja. Lo calcula el código, no la IA."}


# engine reason (English) -> the card's line about the person, and the reason said to them in the message
MOTIVO_ES = [(r"^Works in (.+)$", lambda m: ("Trabaja en " + _lista(SECTOR_ES.get(_norm(s), s) for s in m.group(1).split(" and ")),
                                            "trabajas en " + _lista(SECTOR_ES.get(_norm(s), s) for s in m.group(1).split(" and ")) + ", que es en lo que estoy yo")),
             (r"^Their headline matches", lambda m: ("Su titular coincide con lo que buscas", "tu perfil coincide con lo que estoy buscando")),
             (r"^Their role says", lambda m: ("Su cargo encaja con lo que buscas", "tu cargo encaja con lo que estoy buscando")),
             (r"^Their public profile mentions (.+)$", lambda m: (f"Su perfil público menciona {m.group(1)}", f"estás en {m.group(1)}, como yo"))]


def _es(dato):
    for pat, fn in MOTIVO_ES:
        m = re.match(pat, dato)
        if m:
            return fn(m)
    return dato, _minus(dato)


# how each sector is written in a headline, for the search; with no goal yet, people who lead or build in the same field
BUSCA = {"ai": '"AI" OR "inteligencia artificial"', "agents": '"AI agents" OR "agentes de IA"', "data": '"data" OR "datos"', "marketing": '"marketing" OR "growth"',
         "cybersecurity": '"cybersecurity" OR "ciberseguridad"', "creators": '"creator economy" OR "creadores"', "sales": '"sales" OR "ventas"',
         "product": '"product" OR "producto"', "talent": '"talent" OR "talento"', "fintech": '"fintech"', "education": '"edtech" OR "formación"',
         "health": '"healthtech" OR "salud"', "design": '"design" OR "diseño"'}
ROLES = '("founder" OR "CEO" OR "CTO" OR "head of" OR "lead")'


def cartas_fuera(sala, pid, yo, ficha, sectores, fetch=None):
    """Real public profiles outside the room that fit the person: one search, code picks and explains.
    Without a sector read from their profile there is nothing to search for, and nothing is spent."""
    campos = [BUSCA[s] for s in sectores if s in BUSCA][:2]
    if not campos:
        return [], "skipped", "No sector could be read from the profile; the app asks what you look for and searches then"
    r = fuera.buscar(sala, dict(ficha, sectores=list(sectores)), None, consulta=f"({' OR '.join(campos)}) {ROLES}", limite=MAX_FUERA + 3, fetch=fetch)
    cards = []
    for g in r.get("gente") or []:
        # a search result that is not a person's name and headline (a page called "Data", a profile with no headline) is not shown
        suyo = re.sub(r"^https?://[^/]+/in/", "", g["url"]).strip("/")
        if "V-" + _slug(urllib.parse.unquote(suyo)) == pid or _norm(g["nombre"]) == _norm(yo):
            continue  # the search also finds the person themselves
        if len(cards) >= MAX_FUERA or len(g["titular"] or "") < 10 or not all(re.fullmatch(r"[^\W\d_]{2,}|[^\W\d_]\.?", w) for w in g["nombre"].replace("-", " ").split()):
            continue
        slug = re.sub(r"^https?://[^/]+/in/", "", g["url"]).strip("/")
        motivos = [{"texto": _es(m["dato"])[0], "fuente": "perfil público", "campo": g["url"], "peso": 2} for m in g["motivos"]]
        c = {"baraja": "conocer", "id": f"con-{pid}-X-{_slug(slug)}", "score": g["puntos"], "camino": "frio",
             "persona": {"id": "X-" + _slug(slug), "nombre": g["nombre"], "rol": g["titular"] or "", "empresa": "", "ciudad": "",
                         "email": SIN_EMAIL, "perfil": g["url"], "fuente": "perfil público",
                         "social": {"linkedin": {"valor": "linkedin.com/in/" + slug, "url": g["url"], "fuente": "perfil público"}}},
             "titular": g["titular"] or "Perfil público de LinkedIn",
             "contexto": [{"texto": "Fuera de la sala: perfil público encontrado ahora con una búsqueda", "fuente": "perfil público", "campo": g["url"]}],
             "motivos": motivos, "por_que": motivos[0]["texto"], "encaje": _encaje(g["puntos"])}
        c["primer_paso"] = _paso(yo, c, _es(g["motivos"][0]["dato"])[1])
        cards.append(c)
    return cards, r.get("modo"), r.get("nota")


def cartas_sala(sala, pid, yo, sectores, excluir=None):
    """People in the hackathon room who work on the same things. Only what they publish: name, headline, team."""
    cards = []
    for k, b in sala.by.items():
        if sala.es_jurado(b) or k == excluir:
            continue
        com = [s for s in (_norm(SECTOR.get(x, x)) for x in b.get("sectores") or []) if s in sectores][:2]
        if not com:
            continue
        li = sala.li.get(k) or {}
        titular = b.get("titular") or li.get("headline") or ""
        motivo = f"Los dos trabajáis en {_lista(SECTOR_ES.get(s, s) for s in com)}"
        equipo = (b.get("equipo") or "").rstrip(".")
        url = li.get("url")
        c = {"baraja": "conocer", "id": f"con-{pid}-{k}", "score": 2 + len(com), "camino": "frio",
             "persona": {"id": k, "nombre": b["nombre"], "rol": titular, "empresa": f"equipo {equipo}" if equipo else "", "ciudad": "Madrid",
                         "email": SIN_EMAIL, "perfil": url, "fuente": "perfil público", "foto": li.get("foto"),
                         "social": {"linkedin": {"valor": re.sub(r"^https?://(www\.)?", "", url).rstrip("/"), "url": url, "fuente": "perfil público"}} if url else None},
             "titular": titular,
             "contexto": [{"texto": "Está hoy en la sala del hackathon" + (f", en el equipo {equipo}" if equipo else ""), "fuente": "perfil público", "campo": ""}],
             "motivos": [{"texto": motivo, "fuente": "perfil público", "campo": "", "peso": len(com)}], "por_que": motivo,
             "encaje": _encaje(2 + len(com))}
        c["primer_paso"] = _paso(yo, c, f"los dos trabajamos en {_lista(SECTOR_ES.get(s, s) for s in com)} y coincidimos hoy en el hackathon")
        cards.append(c)
    cards.sort(key=lambda c: (-c["score"], c["persona"]["nombre"]))
    return cards[:MAX_SALA]


def feed(M, sala, r, pid=None, fetch=None):
    """The app's feed for the person in `r` (an answer of abierto.persona with `perfil`). Returns (feed, steps):
    steps are [{fuente, proveedor, ok, ms, nota}] like the ones of the lookup, for the progress the app shows."""
    pf = r.get("perfil") or {}
    nombre = pf.get("nombre") or r.get("nombre") or ""
    pid = pid or pid_de(pf.get("linkedin"), nombre)
    ficha = dict(r.get("ficha") or {"nombre": nombre, "rol": pf.get("titular")})
    sect = _sectores(sala, ficha)
    actual = next((e for e in pf.get("experiencia") or [] if e.get("empresa") and not e.get("hasta")), None)
    temas = [TEMA_ES.get(t["tema"], t["tema"]) for t in r.get("temas") or []]
    temas += [SECTOR_ES[s].capitalize() if SECTOR_ES[s] != "IA" else "IA" for s in sect if s in SECTOR_ES and SECTOR_ES[s].lower() not in " ".join(temas).lower()]
    if "Seguridad" in temas:
        temas = [t for t in temas if t != "Ciberseguridad"]
    cargo = (actual or {}).get("puesto") or _rol_corto(pf.get("titular")) or ""
    quien = {"id": pid, "grupo": "vivo", "nombre": nombre, "cargo": cargo, "empresa": (actual or {}).get("empresa") or ficha.get("empresa") or "",
             "ciudad": (pf.get("ciudad") or "").split(",")[0].strip(), "vacio": False, "temas": temas[:4], "titular": pf.get("titular"),
             "foto": pf.get("foto"), "linkedin": pf.get("linkedin"),
             "busca_en_dataset": {"usa_ia": bool({"ai", "agents"} & set(sect)) or not sect,
                                  "tema": "|".join(TEMA_DATASET[s] for s in sect if s in TEMA_DATASET) or TEMA_DATASET["ai"],
                                  "contrata": any(t["tema"] == "hiring" for t in r.get("temas") or [])}}
    # words the engine matches events with (motor.eventos reads topics and role, three letters or more)
    claves = [w for s, w in (("ai", "inteligencia artificial tecnologia software"), ("agents", "inteligencia artificial tecnologia software"),
                             ("data", "datos tecnologia"), ("product", "producto"), ("marketing", "marketing visibilidad marca")) if s in sect]
    if re.search(r"founder|fundador|ceo\b|emprend|startup", _norm(f"{pf.get('titular') or ''} {cargo}")):
        claves.append("founders startups emprender")
    pasos = []
    t0 = time.perf_counter()
    with _LOCK:
        M.prep[pid] = dict(quien, temas=quien["temas"] + claves)
        try:
            base = M.feed(pid)
            for cards in base["barajas"].values():
                for c in cards:
                    c["primer_paso"] = M.preparar_mensaje(pid, c)
        finally:
            del M.prep[pid]
    pasos.append({"fuente": "cards from the engine", "proveedor": "engine", "ok": True, "ms": round((time.perf_counter() - t0) * 1000),
                  "nota": ", ".join(f"{len(v)} {k}" for k, v in base["barajas"].items())})
    B = base["barajas"]
    t0 = time.perf_counter()
    try:
        fuera_, modo, nota = cartas_fuera(sala, pid, nombre, ficha, sect, fetch)
        pasos.append({"fuente": "people outside the room", "proveedor": (modo or "").replace("live (", "").rstrip(")") or "search", "ok": bool(fuera_) or str(modo).startswith(("live", "skipped")),
                      "ms": round((time.perf_counter() - t0) * 1000), "nota": nota or f"{len(fuera_)} public profile(s) that fit"})
    except ValueError as e:
        fuera_ = []
        pasos.append({"fuente": "people outside the room", "proveedor": "search", "ok": False, "ms": round((time.perf_counter() - t0) * 1000), "nota": str(e)})
    en_sala = cartas_sala(sala, pid, nombre, set(sect), excluir=pid if pid in sala.by else None)
    reales = fuera_ + en_sala
    conocer = (reales + B.get("conocer", []))[:max(MAX_CONOCER, len(reales))]
    eventos = B.get("eventos") or []
    if not eventos:  # nobody is left without events: the next three, with no claim that they fit (as the app does for the 14)
        for e in sorted(M.luma["eventos"], key=lambda e: e["inicio"])[:3]:
            c = {"baraja": "eventos", "id": f"eve-{pid}-{e['url'].rsplit('/', 1)[-1]}", "score": 1, "evento": e, "titular": e["nombre"],
                 "contexto": [{"texto": f"{e['inicio'][:10]} · {e['lugar']} · {e.get('inscritos', 0)} inscritos · {'gratis' if e.get('gratis') else 'de pago'}", "fuente": "luma", "campo": e["url"]}],
                 "motivos": [{"texto": "Evento abierto de esta semana en Madrid", "fuente": "luma", "campo": e["url"]}],
                 "por_que": "Evento real de esta semana en Madrid", "encaje": None}
            c["primer_paso"] = {"mensaje": f"Me apunto a «{e['nombre']}» ({e['inicio'][:10]}). Enlace: {e['url']}", "lo_envia": "la persona, nunca el agente",
                                "redactado_por": "plantilla determinista", "claude": CLAUDE, "para": None}
            eventos.append(c)
    barajas = {k: v for k, v in (("conocer", conocer), ("rutas", B.get("rutas") or []), ("eventos", eventos)) if v}
    q = {k: v for k, v in quien.items() if k != "busca_en_dataset"}
    q["fuente"] = "perfil público"
    return ({"v": VERSION, "quien": q,
             "importado": {"experiencias": len(pf.get("experiencia") or []) or None, "contactos": None, "publicaciones": r.get("publicaciones_leidas") or 0,
                           "fuente": "perfil público", "en_vivo": True, "reales": len(reales)},
             "barajas": barajas}, pasos)
