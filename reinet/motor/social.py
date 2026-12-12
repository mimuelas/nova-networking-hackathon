"""ReiNet · lectura de lo que una persona publica (LinkedIn, Instagram) para escribirle mejor.

Saca de sus publicaciones de qué habla, qué le pasa en la vida (la faceta humana) y un gancho para el primer mensaje.
Todo determinista, cada dato con su fuente. Nunca guarda la lista de seguidores ni el contacto de nadie.

Dos modos:
- Sala (real, sin red): las 47 personas del hackathon. Usa los posts de LinkedIn y lo publicado en web que ya se leyó
  (data/sala/profundo.json y github_web.json, con su fecha). No hace llamadas.
- Perfil externo (bajo demanda, uno a uno): Instagram o LinkedIn por URL a través de Apify, solo si hay APIFY_TOKEN
  en el entorno. Sin token devuelve «no conectado» y no inventa nada. Este camino no se ha probado en vivo en el
  hackathon: está para la versión real, con aviso RGPD art. 14 a la persona analizada.
"""
import json
import os
import re
import unicodedata
import urllib.parse
import urllib.request

AVISO = ("Public posts only, read on demand for one person, not stored. Tell them where you found them (GDPR art. 14) "
         "and drop it if they ask.")

# Temas que se pueden nombrar en un mensaje. Clave legible → raíces que lo delatan (texto sin tildes, en minúsculas).
TEMAS = {
    "AI agents": ["agent", "agente", "llm", "claude", "mcp", "gpt", "rag", "langgraph"],
    "hackathons": ["hackathon", "hackaton", "hack "],
    "startups and founding": ["startup", "founder", "fundador", "cofund", "co-found", "emprend", "pre-seed", "seed"],
    "product": ["product", "producto", "ux", "user research"],
    "data and ML": ["data scien", "machine learning", "datos", "deep learning", "vision"],
    "security": ["security", "seguridad", "cyber", "owasp", "pentest"],
    "fintech and banking": ["fintech", "banking", "banca", "pagos", "payments", "core banking"],
    "health and biotech": ["health", "salud", "medic", "biomed", "clinic", "rehab"],
    "robotics": ["robot", "exoesquelet", "exoskeleton"],
    "energy": ["energy", "energia", "power system", "grid"],
    "teaching and talks": ["talk", "charla", "ponencia", "speaker", "keynote", "clase", "lesson", "course", "curso", "workshop"],
    "hiring": ["hiring", "we're hiring", "contratando", "buscamos", "join our team", "vacante"],
}
# La faceta humana: lo que no es trabajo y abre una conversación de verdad.
HUMANO = {
    "a graduation": ["graduat", "graduacion", "gradue", "graduado", "titulo", "convocation"],
    "a first time": ["my first", "mi primer", "mi primera", "first time", "por primera vez"],
    "a move or a trip": ["moving to", "moved to", "me mudo", "new city", "viaje", "trip to", "travel"],
    "sport": ["running", "marathon", "maraton", "half marathon", "gym", "padel", "climbing", "escalada", "triathlon", "futbol", "football", "cycling"],
    "a win or award": ["won ", "winner", "ganamos", "ganador", "premio", "award", "1st place", "first place", "finalist"],
    "family": ["family", "familia", "my son", "my daughter", "mi hijo", "mi hija", "baby", "bebe"],
    "a new job": ["new position", "nuevo puesto", "starting a new", "empiezo", "happy to share that i", "joined", "me incorporo"],
}
RECIENTE = 60  # días: un post más viejo no sirve de excusa para escribir hoy
FELICITAR = {"a graduation", "a first time", "a win or award", "a new job"}
SENALES = {
    "is looking for opportunities": ["seeking opportunit", "open to work", "busco trabajo", "looking for my next", "buscando oportunidad", "seeking"],
    "just launched something": ["launched", "lanzamos", "lanzado", "we're live", "now live", "release", "beta"],
    "is hiring": ["hiring", "contratando", "buscamos", "join our team", "join us"],
}


def _norm(s):
    s = unicodedata.normalize("NFKD", (s or "").lower())
    return "".join(c for c in s if not unicodedata.combining(c))


def _dias(hace):
    """«2 semanas» → 14. None si no hay fecha (lo más antiguo)."""
    m = re.match(r"(\d+)\s*(hora|hour|h\b|d[ií]a|day|semana|week|mes|month|a[nñ]o|year)", _norm(hace or ""))
    if not m:
        return None
    n, u = int(m.group(1)), m.group(2)
    return n / 24 if u.startswith("h") else n * {"d": 1, "s": 7, "w": 7, "m": 30, "a": 365, "y": 365}[u[0]]


def en_hace(t):
    """«2 días» → «2 days»: LinkedIn en español da la antigüedad así y la demo va en inglés."""
    for a, b in (("hora", "hour"), ("día", "day"), ("dia", "day"), ("semana", "week"), ("mes", "month"), ("año", "year")):
        if a in (t or ""):
            n = (t.split() or ["1"])[0]
            return f"{n} {b}{'' if n == '1' else 's'}"
    return t


def _hits(txt, mapa):
    t = _norm(txt)
    return [k for k, raices in mapa.items() if any(r in t for r in raices)]


def _frase(t, n=12):
    w = re.sub(r"\s+", " ", t or "").strip().split(" ")
    return " ".join(w[:n]).rstrip(",.;:!…") + ("…" if len(w) > n else "")


def analizar_textos(items, nombre):
    """items: [{texto, dias, fuente, url}] → temas, faceta humana, señales y el gancho para el mensaje."""
    items = sorted(items, key=lambda x: x["dias"] if x["dias"] is not None else 10 ** 6)
    temas, humano, senal = {}, {}, {}
    for it in items:
        for k in _hits(it["texto"], TEMAS):
            temas.setdefault(k, it)
        for k in _hits(it["texto"], HUMANO):
            humano.setdefault(k, it)
        for k in _hits(it["texto"], SENALES):
            senal.setdefault(k, it)
    first = nombre.split()[0] if nombre else "they"
    ref = lambda it: {"fuente": it["fuente"], "url": it.get("url"), "cuando": it.get("cuando")}
    gancho = None
    reciente = lambda it: it["dias"] is not None and it["dias"] <= RECIENTE
    hum = {k: v for k, v in humano.items() if reciente(v)}
    if hum:  # lo humano y reciente abre mejor que lo profesional
        k, it = min(hum.items(), key=lambda kv: kv[1]["dias"])
        cierre = " Congrats, that's not small." if k in FELICITAR else ""
        gancho = dict(texto=f"I saw your post about {k}: “{_frase(it['texto'])}”.{cierre}", **ref(it))
    elif items and reciente(items[0]):
        it = items[0]
        tema = next((t for t in _hits(it["texto"], TEMAS)), None)
        gancho = dict(texto=f"I read your post{' about ' + tema if tema else ''}: “{_frase(it['texto'])}”.", **ref(it))
    else:  # sin posts recientes: lo que ha construido o escrito
        it = next((x for x in items if x["fuente"] in ("project", "article")), None)
        if it:
            que = "project" if it["fuente"] == "project" else "article"
            gancho = dict(texto=f"I came across your {que} “{_frase(it['texto'].split('. ')[0], 10)}”.", **ref(it))
    return {"publicaciones_leidas": len(items),
            "temas": [dict(tema=k, **ref(v)) for k, v in temas.items()][:5],
            "faceta_humana": [dict(que=k, texto=_frase(v["texto"], 16), **ref(v)) for k, v in humano.items()],
            "senales": [dict(senal=f"{first} {k}", **ref(v)) for k, v in senal.items()],
            "gancho": gancho,
            "aviso": AVISO}


class Social:
    def __init__(self, sala):
        self.S = sala
        root = sala_root(sala)
        self.deep = _load(root / "data" / "sala" / "profundo.json").get("personas") or {}
        self.web = _load(root / "data" / "sala" / "github_web.json").get("personas") or {}

    def items_sala(self, k):
        d, w = self.deep.get(k) or {}, self.web.get(k) or {}
        li = d.get("linkedin")
        out = [{"texto": p.get("texto") or "", "dias": _dias(p.get("hace")), "cuando": en_hace(p.get("hace")) or "older",
                "fuente": "LinkedIn post", "url": li} for p in d.get("posts") or [] if p.get("texto")]
        for p in (w.get("publicaciones") or []) + (d.get("publicaciones") or []):
            out.append({"texto": (p.get("titulo") or "") + ". " + (p.get("resumen") or ""), "dias": None, "cuando": p.get("fecha") or "published",
                        "fuente": "article", "url": p.get("url")})
        for p in w.get("proyectos") or []:
            out.append({"texto": (p.get("nombre") or "") + ". " + (p.get("resumen") or ""), "dias": None, "cuando": "project",
                        "fuente": "project", "url": p.get("url")})
        return out

    def analizar(self, persona=None, url=None):
        if persona:
            if persona not in self.S.by:
                raise ValueError(f"Persona desconocida en la sala: {persona}")
            b = self.S.by[persona]
            r = analizar_textos(self.items_sala(persona), b["nombre"])
            return dict({"persona": persona, "nombre": b["nombre"], "modo": "room (already read, no network call)"}, **r)
        if url:
            return analizar_url(url)
        raise ValueError("Pasa una persona de la sala o la URL de un perfil de Instagram o LinkedIn")


def sala_root(sala):
    from sala import ROOT
    return ROOT


def _load(p):
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}


# ---------- perfil externo por URL (Apify, solo con APIFY_TOKEN) ----------
def _red(url):
    h = urllib.parse.urlparse(url if "://" in url else "https://" + url).netloc.lower()
    return "instagram" if "instagram.com" in h else "linkedin" if "linkedin.com" in h else None


def _apify(actor, payload, token):
    u = f"https://api.apify.com/v2/acts/{actor}/run-sync-get-dataset-items?timeout=60"  # la clave va en la cabecera, no en la URL
    req = urllib.request.Request(u, data=json.dumps(payload).encode(),
                                 headers={"Content-Type": "application/json", "Authorization": f"Bearer {token}"})
    with urllib.request.urlopen(req, timeout=90) as r:
        return json.loads(r.read().decode("utf-8"))


def analizar_url(url):
    red = _red(url)
    if not red:
        raise ValueError("Solo perfiles de instagram.com o linkedin.com")
    token = os.environ.get("APIFY_TOKEN")
    base = {"url": url, "red": red, "aviso": AVISO}
    if not token:
        return dict(base, modo="not connected", nota="Add APIFY_TOKEN to analyse external profiles. Nothing is made up without it.")
    if red == "instagram":
        user = urllib.parse.urlparse(url if "://" in url else "https://" + url).path.strip("/").split("/")[0]
        rows = _apify(os.environ.get("APIFY_INSTAGRAM_ACTOR", "apify~instagram-profile-scraper"), {"usernames": [user]}, token)
        p = rows[0] if rows else {}
        posts = [{"texto": x.get("caption") or "", "dias": None, "cuando": x.get("timestamp"), "fuente": "Instagram post", "url": x.get("url")}
                 for x in (p.get("latestPosts") or [])[:12]]
        perfil = {"usuario": p.get("username"), "nombre": p.get("fullName"), "bio": p.get("biography"),
                  "seguidores": p.get("followersCount"), "siguiendo": p.get("followsCount"), "publicaciones": p.get("postsCount"),
                  "verificado": p.get("verified"), "web": p.get("externalUrl")}  # cuántos, nunca quiénes
        return dict(base, modo="live (Apify)", perfil=perfil, **analizar_textos(posts, p.get("fullName") or user))
    actor = os.environ.get("APIFY_LINKEDIN_ACTOR")
    if not actor:
        return dict(base, modo="not connected", nota="Set APIFY_LINKEDIN_ACTOR (a LinkedIn posts actor) to read LinkedIn posts.")
    rows = _apify(actor, {"targetUrls": [url], "maxPosts": 12}, token)
    posts = [{"texto": x.get("content") or x.get("text") or "", "dias": None, "cuando": (x.get("postedAt") or {}).get("date") if isinstance(x.get("postedAt"), dict) else x.get("postedAt"),
              "fuente": "LinkedIn post", "url": x.get("linkedinUrl") or x.get("url")} for x in rows[:12]]
    return dict(base, modo="live (Apify)", **analizar_textos(posts, ""))
