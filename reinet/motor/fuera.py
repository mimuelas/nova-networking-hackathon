"""ReiNet · gente de fuera de la sala.

La sala son 47 personas. Esto busca fuera: para una persona de la sala y un objetivo, lanza consultas a un buscador
(Firecrawl; si no hay clave, un actor de búsqueda de Apify), se queda con los perfiles profesionales públicos que
devuelve el índice y los ordena con la misma regla que el resto del motor: código, no modelo.

Qué hace y qué no:
  - Lee resultados de buscador (título, extracto y enlace). No entra en LinkedIn, no inicia sesión y no guarda nada.
  - Cada persona sale con su motivo, la consulta que la encontró y el enlace público. Sin email ni teléfono.
  - Sin clave no inventa: devuelve modo "not connected" y dice qué variable falta.

Las claves viven en reinet/.env (plantilla: reinet/env.example). Nunca se imprimen ni se devuelven.
"""
import concurrent.futures
import json
import os
import re
import urllib.error
import urllib.request
from pathlib import Path

import medir
from sala import GENERICO, _first, _norm, _stems

ROOT = Path(__file__).resolve().parent.parent
AVISO = ("People outside the room did not give us this data. It is what a search engine shows publicly, read on demand "
         "and not stored. If you write to them, say where you found them (GDPR art. 14).")

# proveedor → (variable, para qué sirve). Solo los que este fichero o social.py usan de verdad.
PROVEEDORES = {
    "firecrawl": ("FIRECRAWL_API_KEY", "web search for people outside the room"),
    "apify": ("APIFY_TOKEN", "search fallback, and Instagram or LinkedIn posts by profile link"),
}

# Qué se le pide al buscador según para qué busca gente la persona. {s} es un sector suyo y {c} su ciudad.
PLANTILLAS = {
    "vender": 'site:linkedin.com/in ("founder" OR "CEO" OR "head of") {s} {c}',
    "contratar": 'site:linkedin.com/in ("engineer" OR "developer" OR "designer") {s} {c}',
    "socio": 'site:linkedin.com/in ("co-founder" OR "CTO" OR "technical founder") {s} {c}',
    "inversion": 'site:linkedin.com/in ("investor" OR "business angel" OR "venture partner") {s} {c}',
    None: 'site:linkedin.com/in {s} {c}',
}
CLAVE = {"vender": r"founder|ceo|head of|director|owner|fundador", "contratar": r"engineer|developer|designer|ingenier|desarrollad|diseñad",
         "socio": r"co-?founder|cto|cofundador", "inversion": r"invest|angel|venture|inversor"}
# Un sector de la ficha (en inglés) y cómo aparece en un titular en inglés o en español.
SINONIMOS = {"agents": "agents|agentes|agentic|ai agent", "ai": "ai|ia|artificial intelligence|inteligencia artificial|genai|llm",
             "marketing": "marketing|growth|paid media|performance", "cybersecurity": "cybersecurity|ciberseguridad|infosec|security|seguridad",
             "creators": "creators?|creadores|creator economy|influencers?|infoproduct\\w*", "sales": "sales|ventas|revenue|comercial",
             "product": "product|producto", "talent": "talent|talento|rrhh|hr|recruit\\w*|people", "fintech": "fintech|payments|pagos|banking",
             "education": "education|educacion|edtech|formacion|cursos|courses", "data": "data|datos|analytics|analitica",
             "health": "health|salud|healthtech|medtech", "design": "design|diseno|ux|ui"}
NO_SON = {k: r"\b(student|estudiante|intern|becari[oa]|practicas|trainee|open to work|seeking|looking for|en busca de|busco empleo)\b" for k in ("vender", "inversion")}
ESPANA = {"madrid", "barcelona", "valencia", "sevilla", "bilbao", "malaga", "zaragoza"}
PORQUE = {"vender": "could buy what you offer", "contratar": "could join your team", "socio": "could build with you",
          "inversion": "invests or moves money", None: "works on what you work on"}


def cargar_env(path=None):
    """Lee reinet/.env y después el .env de la raíz del repo (el de la app), CLAVE=valor, sin pisar lo que ya esté en el
    entorno. Devuelve qué nombres cargó, nunca valores."""
    nuevos = []
    for p in [Path(path)] if path else [ROOT / ".env", ROOT.parent / ".env"]:
        if not p.exists():
            continue
        for line in p.read_text(encoding="utf-8").splitlines():
            m = re.match(r"\s*([A-Z][A-Z0-9_]*)\s*=\s*(.*?)\s*$", line)
            if m and m.group(2) and m.group(1) not in os.environ:
                os.environ[m.group(1)] = m.group(2).strip("\"'")
                nuevos.append(m.group(1))
    return nuevos


def estado():
    """Qué proveedores tienen clave. Solo sí o no."""
    cargar_env()
    return [{"proveedor": k, "variable": v, "para": para, "conectado": all(os.environ.get(x) for x in v.split("+"))} for k, (v, para) in PROVEEDORES.items()]


def _post(url, payload, token, timeout=60):
    req = urllib.request.Request(url, data=json.dumps(payload).encode(),
                                 headers={"Content-Type": "application/json", "Authorization": f"Bearer {token}"})
    medir.llamada("firecrawl" if "firecrawl" in url else "apify" if "apify" in url else "otro")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.loads(r.read().decode("utf-8"))
    except urllib.error.HTTPError as e:  # el mensaje dice qué pasó, sin la clave
        raise ValueError(f"The provider answered {e.code}: check the key and the plan") from None
    except urllib.error.URLError as e:
        raise ValueError(f"The provider could not be reached: {e.reason}") from None


def _firecrawl(q, n):
    d = _post("https://api.firecrawl.dev/v2/search", {"query": q, "limit": n}, os.environ["FIRECRAWL_API_KEY"]).get("data") or []
    rows = d.get("web") or [] if isinstance(d, dict) else d
    return [{"titulo": r.get("title") or "", "extracto": r.get("description") or "", "url": r.get("url") or ""} for r in rows]


def _apify(q, n):
    actor = os.environ.get("APIFY_SEARCH_ACTOR", "apify~google-search-scraper")
    rows = _post(f"https://api.apify.com/v2/acts/{actor}/run-sync-get-dataset-items?timeout=60",
                 {"queries": q, "resultsPerPage": n, "maxPagesPerQuery": 1}, os.environ["APIFY_TOKEN"], timeout=90)
    out = []
    for page in rows if isinstance(rows, list) else []:
        for r in page.get("organicResults") or []:
            out.append({"titulo": r.get("title") or "", "extracto": r.get("description") or "", "url": r.get("url") or ""})
    return out


def buscador():
    """El buscador disponible, o None. Firecrawl primero: es el que está probado."""
    cargar_env()
    if os.environ.get("FIRECRAWL_API_KEY"):
        return "firecrawl", _firecrawl
    if os.environ.get("APIFY_TOKEN"):
        return "apify", _apify
    return None, None


def consultas(a, objetivo=None, consulta=None, ciudad=None, pais=None):
    """Las consultas que se lanzan. Salen de los sectores y la ciudad de la persona; con `consulta`, manda ella."""
    c = ciudad if ciudad is not None else (a.get("ciudad") or "")
    sitio = f"{pais}.linkedin.com/in" if pais else "linkedin.com/in"  # con país, el buscador ya trae perfiles de allí
    if consulta:
        return [f"site:{sitio} {consulta.strip()} {c}".strip()]
    t = PLANTILLAS.get(objetivo, PLANTILLAS[None]).replace("site:linkedin.com/in", f"site:{sitio}")
    return [re.sub(r"\s+", " ", t.format(s=s, c=c)).strip() for s in (a.get("sectores") or [])[:2]] or [t.format(s="", c=c).strip()]


def _persona(r):
    """De un resultado de buscador a una persona, o None si no es un perfil."""
    if not re.search(r"linkedin\.com/in/[^/?#]+", r["url"]):
        return None
    t = re.sub(r"\s*[|·]\s*LinkedIn.*$", "", r["titulo"]).strip()
    nombre, _, titular = t.partition(" - ")
    nombre = nombre.strip()
    if not 2 <= len(nombre.split()) <= 6:
        return None
    return {"nombre": nombre, "titular": titular.strip(" .…") or None, "extracto": r["extracto"][:240], "url": r["url"].split("?")[0]}


def puntuar(a, p, objetivo=None, ciudad=None):
    """Puntos y motivos de una persona de fuera para A. Misma idea que Sala.encaje: lo que A busca y sus sectores."""
    txt = " ".join(x for x in (p["titular"], p["extracto"]) if x)
    st, motivos, pts = _stems(txt) - GENERICO, [], 0
    nt = _norm(txt)
    if objetivo in NO_SON and re.search(NO_SON[objetivo], nt):
        return 0, []  # estudiante, becario o buscando trabajo: no es a quien vender ni quien invierte
    # palabra entera y en los dos idiomas: «agents» no es «real estate agent», pero sí «agentes de IA»
    comun = [s for s in a.get("sectores") or [] if re.search(rf"\b(?:{SINONIMOS.get(_norm(s), re.escape(_norm(s)))})\b", nt)]
    if comun:
        pts += min(2, len(comun))
        motivos.append(f"Works in {' and '.join(comun[:2])}")
    busca = next((b for b in a.get("busca") or [] if len((_stems(b) - GENERICO) & st) >= 2), None)
    if busca:
        pts += 3
        motivos.append("Their headline matches what you said you are looking for")
    if objetivo in CLAVE and re.search(CLAVE[objetivo], txt, re.I):
        pts += 2
        motivos.append(f"Their role says they {PORQUE[objetivo]}")
    if motivos and ciudad and re.search(rf"\b{re.escape(_norm(ciudad))}\b", nt):
        pts += 1
        motivos.append(f"Their public profile mentions {ciudad}")
    return pts, motivos


def ficha_de(sala, persona):
    """`persona` es un id de la sala (S-…) o una ficha suelta, para apps que tienen sus propios ids:
    {nombre, rol, empresa, ciudad, sectores, busca, ofrece, texto}. Si no trae sectores, salen de rol, texto, busca y ofrece."""
    if isinstance(persona, dict):
        lista = lambda v: [v.strip()] if isinstance(v, str) and v.strip() else [str(x) for x in (v or []) if x] if not isinstance(v, str) else []  # noqa: E731
        busca, ofrece = lista(persona.get("busca")), lista(persona.get("ofrece"))
        txt = _norm(" ".join([str(persona.get("rol") or ""), str(persona.get("texto") or "")[:2000]] + busca + ofrece))
        sect = lista(persona.get("sectores")) or [k for k, pat in SINONIMOS.items() if re.search(rf"\b(?:{pat})\b", txt)]
        if not str(persona.get("nombre") or "").strip() or not (sect or busca):
            raise ValueError("perfil: needs nombre, and sectores or busca (or a rol that names a sector)")
        return {"id": None, "nombre": str(persona["nombre"]).strip()[:80], "rol": persona.get("rol"), "empresa": persona.get("empresa"),
                "ciudad": persona.get("ciudad"), "sala": {"sectores": sect[:4], "busca": busca[:5], "ofrece": ofrece[:5]}}
    if persona not in sala.by:
        raise ValueError(f"Persona desconocida en la sala: {persona}")
    return sala.persona(sala.by[persona])


def buscar(sala, persona, objetivo=None, consulta=None, limite=8, ciudad=None, fetch=None, pais=None, excluir=None, min_puntos=0):
    """Gente de fuera de la sala para `persona`. `fetch(q, n)` se puede inyectar (tests); si no, usa el buscador con clave."""
    if objetivo not in PLANTILLAS:
        raise ValueError("Objetivo no válido: contratar, vender, socio o inversion")
    f = ficha_de(sala, persona)  # la ficha en inglés: sectores, lo que busca y la ciudad
    persona = persona if isinstance(persona, str) else f["nombre"]
    a = {"sectores": f["sala"].get("sectores") or [], "busca": f["sala"].get("busca") or [], "ciudad": f.get("ciudad")}
    pais = (pais or "").strip().lower()[:2] or ("es" if _norm(ciudad or a["ciudad"] or "") in ESPANA else None)
    qs = consultas(a, objetivo, consulta, ciudad, pais)
    base = {"persona": persona, "objetivo": objetivo, "consultas": qs, "aviso": AVISO}
    nombre_prov = "test"
    if fetch is None:
        nombre_prov, fetch = buscador()
        if not fetch:
            return dict(base, modo="not connected", gente=[],
                        nota="Add FIRECRAWL_API_KEY (or APIFY_TOKEN) to reinet/.env to search outside the room. Nothing is made up without it.")
    limite = max(1, min(int(limite or 8), 20))
    en_sala = {_norm(b["nombre"]) for b in sala.P}
    vistos, gente, fuera_filtro = set(), [], 0
    vetadas = [_norm(x) for x in (excluir or []) if x and x.strip()]
    with concurrent.futures.ThreadPoolExecutor(max_workers=len(qs)) as ex:  # las consultas a la vez, no en fila
        tandas = list(ex.map(lambda q: (q, fetch(q, limite + 4)), qs))
    for q, filas in tandas:
        for r in filas:
            p = _persona(r)
            clave = re.sub(r"^https?://[^/]+", "", p["url"]).rstrip("/").lower() if p else None  # es.linkedin y www.linkedin son la misma persona
            if not p or clave in vistos or _norm(p["nombre"]) in en_sala:
                continue
            if a["ciudad"] and _norm(p["nombre"]).split()[-1] == _norm(a["ciudad"]):
                continue  # la ciudad coincidía con su apellido, no con dónde está
            vistos.add(clave)
            sub = re.match(r"https?://([a-z]{2})\.linkedin\.com", p["url"])
            if pais and sub and sub.group(1) != pais:
                fuera_filtro += 1  # el enlace es de otro país (mx., uk.…); «www» no dice nada y se queda
                continue
            if any(x in _norm(f"{p['titular'] or ''} {p['extracto']}") for x in vetadas):
                fuera_filtro += 1
                continue
            pts, motivos = puntuar(a, p, objetivo, ciudad or a["ciudad"])
            if not motivos or pts < min_puntos:
                continue  # sin motivo comprobable no sale
            gente.append({"nombre": p["nombre"], "titular": p["titular"], "puntos": pts,
                          "por_que": f"{_first(p['nombre'])} {PORQUE.get(objetivo, PORQUE[None])}: {p['titular'] or p['extracto']}",
                          "motivos": [{"dato": m, "fuente": "public search result"} for m in motivos],
                          "url": p["url"], "encontrado_con": q})
    gente.sort(key=lambda x: (-x["puntos"], x["nombre"]))
    if nombre_prov != "test":  # faces already kept in ReiNet's database come with the list
        import bd
        hay = bd.fotos_de([g["url"] for g in gente[:limite]])
        for g in gente[:limite]:
            if g["url"] in hay:
                g["foto"] = hay[g["url"]]
    return dict(base, modo=f"live ({nombre_prov})", gente=gente[:limite], descartados=len(vistos) - len(gente) - fuera_filtro,
                filtros={"pais": pais, "excluir": vetadas, "min_puntos": min_puntos, "fuera_por_filtro": fuera_filtro})
