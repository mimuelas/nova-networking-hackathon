"""ReiNet · modo sala: las personas reales del hackathon, enriquecidas con lo que publican, y a quién le conviene hablar.

Entrada: data/sala/enriquecida.json (un objeto por persona: titular, roles, sectores, ofrece, busca, hechos con fuente, enlaces).
Cada recomendación es determinista: mismos datos, mismo orden y mismo porcentaje. Solo datos profesionales públicos.
"""
import json
import re
import unicodedata
from pathlib import Path

try:
    from nova import Nova
except ImportError:  # importado como motor.sala
    from .nova import Nova

ROOT = Path(__file__).resolve().parent.parent
SALA = ROOT / "data" / "sala" / "enriquecida.json"
EN = ROOT / "data" / "sala" / "en.json"            # la misma ficha traducida al inglés (la demo se enseña en inglés)
LINKEDIN = ROOT / "data" / "sala" / "linkedin.json"  # titular, empresa, estudios, extracto y foto, leídos de su LinkedIn
# Investigación de Miguel (analisis/sala): LinkedIn completo, web, GitHub, hackathons y coincidencias. En inglés si ya está traducida.
# Lo que publican en GitHub y en su web, leído el 12-dic (filtrado: solo hechos profesionales con enlace) y qué construyen este fin de semana.
GITHUB_WEB = ROOT / "data" / "sala" / "github_web.json"
PROFUNDO = next((f for f in (ROOT / "data" / "sala" / "profundo_en.json", ROOT / "data" / "sala" / "profundo.json") if f.exists()), None)
COIN = {"school": ("You both studied at {}", "we both studied at {}", 2), "company": ("You both worked at {}", "we both worked at {}", 2),
        "event": ("You were both at {}", "we were both at {}", 1), "github": ("You already follow each other on {}", "we already follow each other on {}", 1)}

SECTOR = {"ia-llm": "AI", "agentes": "agents", "salud": "health", "educacion": "education", "fintech": "fintech", "legal": "legal",
          "talento-rrhh": "talent", "marketing-growth": "marketing", "ecommerce": "e-commerce", "industria": "industry",
          "movilidad": "mobility", "clima-energia": "climate", "ciberseguridad": "cybersecurity", "datos": "data",
          "apps-moviles": "apps", "devtools": "developer tools", "saas-b2b": "B2B SaaS", "creadores": "creators",
          "investigacion": "research", "impacto-social": "social impact", "inmobiliario": "real estate", "deporte": "sport",
          "musica-cultura": "culture", "turismo": "tourism"}
ROL = {"fundador": "founder", "ingeniero": "engineering", "diseño": "design", "producto": "product", "datos-ia": "data & AI",
       "estudiante": "student", "inversor": "investing", "negocio": "business", "investigador": "research", "jurado": "jury"}
# Quién completa a quién (de A hacia B): el que construye con el que vende, el que funda con el que programa...
COMPLEMENTA = {"fundador": {"ingeniero", "diseño", "producto", "datos-ia", "negocio", "inversor"},
               "ingeniero": {"fundador", "producto", "diseño", "negocio"},
               "datos-ia": {"fundador", "producto", "negocio"},
               "diseño": {"fundador", "ingeniero", "producto"},
               "producto": {"ingeniero", "diseño", "datos-ia", "fundador"},
               "negocio": {"ingeniero", "fundador", "producto", "datos-ia"},
               "estudiante": {"fundador", "investigador", "ingeniero"},
               "investigador": {"fundador", "estudiante", "datos-ia"},
               "inversor": {"fundador"}}
# Palabras de sector para cruzar con los eventos de Luma (motor.eventos ya sabe leerlas).
SECTOR_EVENTO = {"ia-llm": "ia tecnologia producto", "agentes": "ia tecnologia producto", "datos": "datos tecnologia",
                 "devtools": "software desarrolladores", "saas-b2b": "startups producto", "marketing-growth": "marketing visibilidad",
                 "creadores": "marca visibilidad", "deporte": "deporte", "musica-cultura": "cultura", "impacto-social": "barrio"}
STOP = set("para como con que una uno los las del por sus mas muy sin sobre entre desde hasta todo toda cada esta este estos "
           "probable busca buscar ofrece ayudar ayuda gente personas proyecto proyectos the and for with you your from".split())
# Raíces demasiado genéricas para decir por sí solas que lo que uno busca es lo que otro ofrece.
GENERICO = {"softw", "siste", "medid", "madri", "remot", "equip", "produ", "tecni", "inteli", "artif", "negoc", "empre",
            "traba", "desar", "solu", "conoc", "nuevo", "real", "otros", "tecno", "digit", "aplic", "herra", "basad", "usuar",
            "proye", "busco", "quien", "quier", "ideas", "tiemp", "gran", "mejor", "forma", "parte", "hacer", "mundo", "cosas",
            "inter", "perso", "pequ", "rapid", "nivel", "mismo", "puede", "estan", "tener", "sobre", "ayuda", "build"}
# Cómo se dice cada rol en la tarjeta (tercera persona) y en el mensaje (yo / tú).
ROL3 = {"fundador": "is building a company", "ingeniero": "builds software", "datos-ia": "works with data and AI", "diseño": "designs product",
        "producto": "runs product", "negocio": "sells and grows business", "estudiante": "is studying", "investigador": "does research",
        "inversor": "invests"}
ROL_YO = {"fundador": "I'm building a company", "ingeniero": "I build software", "datos-ia": "I work with data and AI", "diseño": "I design product",
          "producto": "I run product", "negocio": "I sell and grow business", "estudiante": "I'm studying", "investigador": "I do research",
          "inversor": "I invest"}
ROL_TU = {"fundador": "you're building a company", "ingeniero": "you build software", "datos-ia": "you work with data and AI", "diseño": "you design product",
          "producto": "you run product", "negocio": "you sell and grow business", "estudiante": "you're studying", "investigador": "you do research",
          "inversor": "you invest"}
MAX = 9   # 3 (busca ↔ ofrece) + 2 (le puedes ayudar) + 2 (perfiles que se complementan) + 2 (sectores en común)

# Para qué buscas gente. Cada objetivo suma hasta 3 puntos con un motivo comprobable y filtra a quien no lo cumple.
# Un founder sin equipo hace estos cuatro trabajos él solo.
OBJETIVOS = {"contratar": "Hire", "vender": "Sell", "socio": "Co-founder", "inversion": "Investment"}
MAX_OBJ = MAX + 3
FICHAJE = {"ingeniero", "diseño", "producto", "datos-ia"}
RE_EMPLEO = re.compile(r"trabaj|emple|practic|oportunid|unirme|incorpor|equipo|job|role", re.I)
RE_SOCIO = re.compile(r"cofund|co-?found|socio|partner|\bcto\b|\bceo\b", re.I)
RE_INVIERTE = re.compile(r"inversi[oó]n|inversor|invierte|invertir|\binvest(or|ors|ing|ment|ments)?\b|financiaci|capital riesgo|venture|\bvc\b|business angel|ronda de", re.I)


def _norm(s):
    s = unicodedata.normalize("NFD", (s or "").lower())
    return "".join(c for c in s if unicodedata.category(c) != "Mn")


def _stems(txt):
    return {w[:5] for w in re.findall(r"[a-z0-9]{4,}", _norm(txt)) if w not in STOP}


def _cruce(x, y):
    """Raíces con significado que comparten lo que uno busca y lo que otro ofrece (o dice que hace)."""
    return (_stems(x) & _stems(y)) - GENERICO


def _limpio(t):
    return re.sub(r"^(probable|likely):\s*", "", t or "", flags=re.I).strip().rstrip(".")


def _bajo(t):
    t = _limpio(t)
    return (t[0].lower() + t[1:]) if t and not t[:2].isupper() else t


def _first(n):
    return (n or "").split()[0] if n else ""


def _lista(xs):
    xs = list(xs)
    return xs[0] if len(xs) == 1 else ", ".join(xs[:-1]) + " and " + xs[-1]


def sid(pid):
    """Id corto y estable para la URL: S- + 8 primeros caracteres."""
    return "S-" + re.sub(r"[^a-z0-9]", "", pid.lower())[:8]


class Sala:
    def __init__(self, path=SALA):
        self.P = []
        if Path(path).exists():
            self.P = json.loads(Path(path).read_text(encoding="utf-8"))
        self.by = {sid(p["id"]): p for p in self.P}
        self.nova = Nova()   # fuente Nova (solo lectura, datos consultados antes)
        self.en = json.loads(EN.read_text(encoding="utf-8")) if EN.exists() else {}
        self.li = json.loads(LINKEDIN.read_text(encoding="utf-8")) if LINKEDIN.exists() else {}
        prof = json.loads(PROFUNDO.read_text(encoding="utf-8")) if PROFUNDO else {}
        self.deep = prof.get("personas") or {}
        gw = json.loads(GITHUB_WEB.read_text(encoding="utf-8")).get("personas") or {} if GITHUB_WEB.exists() else {}
        for k, extra in gw.items():
            d = self.deep.setdefault(k, {"id": k})
            for campo, v in extra.items():
                if isinstance(v, list):
                    clave = lambda x: (x.get("url"), x.get("nombre") or x.get("titulo") or x.get("proyecto")) if isinstance(x, dict) else x
                    vistos = {clave(x) for x in d.get(campo) or []}
                    d[campo] = (d.get(campo) or []) + [x for x in v if clave(x) not in vistos]
                elif not d.get(campo):
                    d[campo] = v
        self.coin = {}
        gw_c = json.loads(GITHUB_WEB.read_text(encoding="utf-8")).get("coincidencias") or [] if GITHUB_WEB.exists() else []
        for c in (prof.get("coincidencias") or []) + gw_c:
            for x in c["ids"]:
                for y in c["ids"]:
                    if x != y:
                        self.coin.setdefault((x, y), []).append(c)

    def t(self, p, campo, x=None):
        """El texto en inglés de un campo (o de un elemento de una lista) si existe; si no, el original."""
        e = self.en.get(p["id"]) or {}
        if x is None:
            return e.get(campo) or p.get(campo)
        orig = p.get(campo) or []
        try:
            return (e.get(campo) or [])[orig.index(x)]
        except (ValueError, IndexError):
            return x

    def incompleto(self, k):
        """Perfil sin «busca» ni «ofrece»: las recomendaciones salen peores y se le dice."""
        a = self.by[k]
        return not (a.get("busca") or a.get("ofrece"))

    # A cuánto encaja B para A, con los motivos (cada uno con su fuente).
    def encaje(self, a, b):
        score, mot = 0, []
        fb = _first(b["nombre"])
        # 1) Lo que A busca y B ofrece
        for x in a.get("busca") or []:
            for y in (b.get("ofrece") or []) + [b.get("titular") or ""]:
                if y and _cruce(x, y):
                    score += 3
                    es_tit = y == b.get("titular")
                    xe, ye = self.t(a, "busca", x), (self.t(b, "titular") if es_tit else self.t(b, "ofrece", y))
                    mot.append({"texto": f"You're looking for “{_limpio(xe)}” and {fb} " + ("is: " if es_tit else "offers ") + f"“{_limpio(ye)}”",
                                "fuente": "public profile", "peso": 3,
                                "msg": f"I'm looking for “{_limpio(xe)}”, and I saw " + (f"your profile: “{_limpio(ye)}”" if es_tit else f"you offer “{_limpio(ye)}”")})
                    break
            if score:
                break
        # 2) Lo que B busca y A puede dar
        for x in b.get("busca") or []:
            hit = next((y for y in (a.get("ofrece") or []) + [a.get("titular") or ""] if y and _cruce(x, y)), None)
            if hit:
                score += 2
                xe = self.t(b, "busca", x)
                mot.append({"texto": f"You can help: {fb} is looking for “{_limpio(xe)}”", "fuente": "public profile", "peso": 2,
                            "msg": f"you're looking for “{_limpio(xe)}” and I think I can help"})
                break
        # 3) Perfiles que se complementan
        ra, rb = [r for r in a.get("roles") or [] if r != "jurado"], [r for r in b.get("roles") or [] if r != "jurado"]
        par = next(((x, y) for x in ra for y in rb if y in COMPLEMENTA.get(x, ())), None)
        if par:
            score += 2
            mot.append({"texto": f"You complement each other: {ROL_TU[par[0]]} and {fb} {ROL3[par[1]]}", "fuente": "public profile", "peso": 2,
                        "msg": f"we complement each other: {ROL_YO[par[0]]} and {ROL_TU[par[1]]}"})
        # 4) Sectores en común
        com = [s for s in a.get("sectores") or [] if s in (b.get("sectores") or [])][:2]
        if com:
            score += len(com)
            mot.append({"texto": f"Both in {_lista(SECTOR.get(s, s) for s in com)}", "fuente": "public profile", "peso": len(com),
                        "msg": f"we both work in {_lista(SECTOR.get(s, s) for s in com)}"})
        # Lo que compartís de verdad (misma universidad, misma empresa, mismo evento): el mejor motivo para presentarse en frío.
        for c in (self.coin.get((sid(a["id"]), sid(b["id"]))) or [])[:2]:
            txt, msg, peso = COIN.get(c["tipo"], COIN["event"])
            score += peso
            mot.append({"texto": txt.format(c["nombre"]), "fuente": "GitHub" if c["tipo"] == "github" else "LinkedIn", "peso": peso, "msg": msg.format(c["nombre"])})
        mot.sort(key=lambda m: -m["peso"])
        return score, mot

    def objetivo(self, a, b, obj):
        """Puntos extra (0-3) y motivo según para qué busca gente A. Determinista y con fuente."""
        fb = _first(b["nombre"])
        rb = [r for r in b.get("roles") or [] if r != "jurado"]
        busca_b, ofrece_b = b.get("busca") or [], (b.get("ofrece") or []) + [b.get("titular") or ""]
        if obj == "contratar":
            r = next((r for r in rb if r in FICHAJE), None)
            if not r:
                return 0, None
            quiere = next((x for x in busca_b if RE_EMPLEO.search(x)), None)
            txt = f"A profile for your team: {fb} {ROL3[r]}" + (f" and is looking for “{_limpio(self.t(b, 'busca', quiere))}”" if quiere else "")
            return (3 if quiere else 2), {"texto": txt, "fuente": "public profile", "peso": 3 if quiere else 2,
                                          "msg": f"I'm building a team and your profile fits: {ROL_TU[r]}"}
        if obj == "vender":
            for x in busca_b:
                hit = next((y for y in (a.get("ofrece") or []) + [a.get("titular") or ""] if y and _cruce(x, y)), None)
                if hit:
                    xe = self.t(b, "busca", x)
                    return 3, {"texto": f"Potential client: looking for “{_limpio(xe)}”, which is what you do", "fuente": "public profile", "peso": 3,
                               "msg": f"you're looking for {_bajo(xe)} and that's exactly what I do"}
            emp = self.empresa(b)
            if self.nova.con_presupuesto(emp):
                return 2, {"texto": f"Potential client: {fb} works at {self.nova.resumen(emp)}", "fuente": "Nova", "peso": 2,
                           "msg": f"I think what I do could be useful at {emp['nombre']}"}
            if {"fundador", "negocio"} & set(rb):
                return 1, {"texto": f"Potential client: {fb} {ROL3['fundador' if 'fundador' in rb else 'negocio']}", "fuente": "public profile", "peso": 1,
                           "msg": "I think what I do could be useful for your company"}
            return 0, None
        if obj == "socio":
            x = next((x for x in busca_b if RE_SOCIO.search(x)), None)
            if x:
                xe = self.t(b, "busca", x)
                return 3, {"texto": f"Looking for a co-founder: “{_limpio(xe)}”", "fuente": "public profile", "peso": 3,
                           "msg": f"I saw you're looking for {_bajo(xe)}, and I'm also looking for someone to build with"}
            ra = [r for r in a.get("roles") or [] if r != "jurado"]
            par = next(((p, q) for p in ra for q in rb if q in COMPLEMENTA.get(p, ())), None)
            if par and "fundador" in set(ra) | set(rb):
                return 1, {"texto": f"You could build something together: {ROL_TU[par[0]]} and {fb} {ROL3[par[1]]}", "fuente": "public profile",
                           "peso": 1, "msg": f"{ROL_YO[par[0]]} and {ROL_TU[par[1]]}: we could build something together"}
            return 0, None
        if obj == "inversion":
            if "inversor" in rb:
                return 3, {"texto": f"{fb} invests", "fuente": "public profile", "peso": 3,
                           "msg": "I'm raising and I saw you invest"}
            y = next((y for y in ofrece_b if y and RE_INVIERTE.search(y)), None)
            if y:
                ye = _limpio(self.t(b, "ofrece", y)) if y in (b.get("ofrece") or []) else _limpio(self.t(b, "titular"))
                return 2, {"texto": f"Could open the door to investment: “{ye}”", "fuente": "public profile", "peso": 2,
                           "msg": f"I'm raising and I saw you work in “{ye}”"}
            return 0, None
        return 0, None

    def afinidad(self, a, b):
        li = lambda p: self.li.get(sid(p["id"])) or {}
        dp = lambda p: self.deep.get(sid(p["id"])) or {}
        t = lambda p: " ".join([p.get("titular") or "", li(p).get("headline") or "", li(p).get("about") or ""]
                               + (dp(p).get("skills") or []) + [x.get("titulo") or "" for x in dp(p).get("trayectoria") or []]
                               + [x.get("resumen") or "" for x in dp(p).get("proyectos") or []] + (p.get("ofrece") or [])
                               + (p.get("busca") or []) + [h.get("texto", "") for h in p.get("hechos") or []])
        return len((_stems(t(a)) & _stems(t(b))) - GENERICO)

    def _card(self, a, b, deck):
        score, mot = self.encaje(a, b)
        fb = _first(b["nombre"])
        equipo = b.get("equipo")
        return {"baraja": deck, "id": f"{deck}-{sid(a['id'])}-{sid(b['id'])}", "score": score,
                "encaje": {"pct": min(99, round(100 * score / MAX)), "puntos": score, "max": MAX,
                           "como": "looking for ↔ offers 3 · you can help 2 · complementary roles 2 · same school or company 2 · sectors 1 each"},
                "persona": self.persona(b),
                "titular": self.t(b, "titular") or "",
                "por_que": mot[0]["texto"] if mot else f"{fb} is in the room today",
                "motivos": mot[1:] + ([{"texto": f"Team {equipo.rstrip('.')}: find them at their table", "fuente": "public profile", "peso": 0}] if equipo else []),
                "contexto": [],
                "msg": mot[0].get("msg") if mot else "we're both in the room today"}

    def empresa(self, b):
        """La empresa de la persona según Nova: por su titular, su trayectoria de Nova o su LinkedIn ya leído."""
        k = next((kk for kk, v in self.by.items() if v is b), None)
        return self.nova.empresa_de(k, b.get("titular"), (self.li.get(k) or {}).get("org"))

    def persona(self, b):
        """Lo que se enseña de B: solo lo que publica, cada hecho con su fuente. Sin email, teléfono ni dirección."""
        k = sid(b["id"])
        li = self.li.get(k) or {}
        e = self.en.get(b["id"]) or {}
        hechos = [dict(h, texto=(e.get("hechos") or [])[i]) if i < len(e.get("hechos") or []) else h for i, h in enumerate(b.get("hechos") or [])]
        if li.get("leido") and li.get("url"):
            pieza = " · ".join(x for x in (li.get("headline"), li.get("org"), li.get("estudios")) if x)
            hechos = ([{"texto": li["about"], "fuente": "LinkedIn", "url": li["url"]}] if li.get("about") else []) + \
                     ([{"texto": pieza, "fuente": "LinkedIn", "url": li["url"]}] if pieza else []) + hechos
        emp = self.empresa(b)
        if emp:
            hechos = hechos + [self.nova.hecho(emp)]
        tr = self.nova.hecho_trayectoria(k)
        if tr:
            hechos = hechos + [tr]
        return {"id": k, "nombre": b["nombre"], "rol": self.t(b, "titular") or li.get("headline") or "",
                "empresa": ("team " + b["equipo"].rstrip(".")) if b.get("equipo") else ("jury" if "jurado" in (b.get("roles") or []) else ""),
                "ciudad": b.get("ciudad") or li.get("ciudad"), "foto": li.get("foto"),
                "profundo": {x: v for x, v in (self.deep.get(k) or {}).items() if x not in ("id",) and v},
                "sala": {"hechos": hechos, "enlaces": b.get("enlaces") or [], "ofrece": e.get("ofrece") or b.get("ofrece") or [],
                         "busca": e.get("busca") or b.get("busca") or [], "sectores": [SECTOR.get(s, s) for s in b.get("sectores") or []],
                         "roles": [ROL.get(r, r) for r in b.get("roles") or []]}}

    def es_jurado(self, p):
        return "jurado" in (p.get("roles") or []) or p.get("id", "").startswith("judge-")

    def en_sala(self, k, limite=8, objetivo=None):
        a = self.by[k]
        otros = [b for b in self.P if b["id"] != a["id"] and not self.es_jurado(b)
                 and not (a.get("equipo") and b.get("equipo") == a.get("equipo"))]
        if objetivo:
            cards = []
            for b in otros:
                pts, mot = self.objetivo(a, b, objetivo)
                if not pts:
                    continue
                c = self._card(a, b, "sala")
                c["score"] += pts
                c["objetivo"] = objetivo
                c["id"] = f"{c['id']}-{objetivo}"
                c["encaje"].update(pct=min(99, round(100 * c["score"] / MAX_OBJ)), puntos=c["score"], max=MAX_OBJ,
                                   como=f"{OBJETIVOS[objetivo].lower()} 1-3 · " + c["encaje"]["como"])
                if c["por_que"] and not c["por_que"].endswith("está hoy en la sala"):
                    c["motivos"] = [{"texto": c["por_que"], "fuente": "public profile", "peso": 0}] + c["motivos"]
                c["por_que"], c["msg"] = mot["texto"], mot["msg"]
                cards.append(c)
        else:
            todas = [self._card(a, b, "sala") for b in otros]
            cards = [c for c in todas if c["score"] >= 2]
            if len(cards) < 3:
                # Perfil incompleto: no hay motivo fuerte, así que se rellena por afinidad y se marca como débil.
                for c in todas:
                    if c["score"] < 2:
                        b = self.by[c["persona"]["id"]]
                        c["debil"] = True
                        c["por_que"] = f"Weaker match (your profile is incomplete): {_first(b['nombre'])} — {_limpio(c['titular'])}"
                        c["encaje"]["pct"] = max(5, min(c["encaje"]["pct"], 25))
                        cards.append(c)
        for c, b in ((c, self.by[c["persona"]["id"]]) for c in cards):
            c["afinidad"] = self.afinidad(a, b)
        cards.sort(key=lambda c: (c.get("debil", False), -c["score"], -c["afinidad"], c["persona"]["nombre"]))
        return cards[:limite]

    def jurado(self, k):
        a = self.by[k]
        if self.es_jurado(a):
            return []
        cards = []
        for b in (p for p in self.P if self.es_jurado(p)):
            c = self._card(a, b, "jurado")
            c["por_que"] = (f"What they care about: {_limpio(self.t(b, 'ofrece', b['ofrece'][0]))}" if b.get("ofrece") else c["por_que"])
            cards.append(c)
        cards.sort(key=lambda c: (-c["score"], c["persona"]["nombre"]))
        return cards

    def temas_evento(self, k):
        a = self.by[k]
        t = " ".join(SECTOR_EVENTO.get(s, "") for s in a.get("sectores") or [])
        if "fundador" in (a.get("roles") or []):
            t += " startups founders emprend"
        return t

    def mensaje(self, k, card):
        a, b = self.by[k], card["persona"]
        de = f" from team {a['equipo'].rstrip('.')}" if a.get("equipo") else ""
        b = self.by.get(card["persona"]["id"]) or card["persona"]
        return (f"Hi {_first(b['nombre'])}, I'm {_first(a['nombre'])}{de}. "
                f"We're both at the Claude Community × Nova hackathon: {card.get('msg') or 'we are both in the room today'}. "
                "Could I steal five minutes at the next break?")
