"""ReiNet · modo sala: las personas reales del hackathon, enriquecidas con lo que publican, y a quién le conviene hablar.

Entrada: data/sala/enriquecida.json (un objeto por persona: titular, roles, sectores, ofrece, busca, hechos con fuente, enlaces).
Cada recomendación es determinista: mismos datos, mismo orden y mismo porcentaje. Solo datos profesionales públicos.
"""
import json
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SALA = ROOT / "data" / "sala" / "enriquecida.json"

SECTOR = {"ia-llm": "IA", "agentes": "agentes", "salud": "salud", "educacion": "educación", "fintech": "fintech", "legal": "legal",
          "talento-rrhh": "talento", "marketing-growth": "marketing", "ecommerce": "e-commerce", "industria": "industria",
          "movilidad": "movilidad", "clima-energia": "clima", "ciberseguridad": "ciberseguridad", "datos": "datos",
          "apps-moviles": "apps", "devtools": "herramientas para desarrolladores", "saas-b2b": "SaaS B2B", "creadores": "creadores",
          "investigacion": "investigación", "impacto-social": "impacto social", "inmobiliario": "inmobiliario", "deporte": "deporte",
          "musica-cultura": "cultura", "turismo": "turismo"}
ROL = {"fundador": "fundador", "ingeniero": "ingeniería", "diseño": "diseño", "producto": "producto", "datos-ia": "datos e IA",
       "estudiante": "estudiante", "inversor": "inversión", "negocio": "negocio", "investigador": "investigación", "jurado": "jurado"}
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
ROL3 = {"fundador": "monta empresa", "ingeniero": "construye software", "datos-ia": "trabaja con datos e IA", "diseño": "diseña producto",
        "producto": "lleva producto", "negocio": "vende y hace crecer negocio", "estudiante": "está estudiando", "investigador": "investiga",
        "inversor": "invierte"}
ROL_YO = {"fundador": "monto empresa", "ingeniero": "construyo software", "datos-ia": "trabajo con datos e IA", "diseño": "diseño producto",
          "producto": "llevo producto", "negocio": "vendo y hago crecer negocio", "estudiante": "estoy estudiando", "investigador": "investigo",
          "inversor": "invierto"}
ROL_TU = {"fundador": "montas empresa", "ingeniero": "construyes software", "datos-ia": "trabajas con datos e IA", "diseño": "diseñas producto",
          "producto": "llevas producto", "negocio": "vendes y haces crecer negocio", "estudiante": "estás estudiando", "investigador": "investigas",
          "inversor": "inviertes"}
MAX = 9   # 3 (busca ↔ ofrece) + 2 (le puedes ayudar) + 2 (perfiles que se complementan) + 2 (sectores en común)


def _norm(s):
    s = unicodedata.normalize("NFD", (s or "").lower())
    return "".join(c for c in s if unicodedata.category(c) != "Mn")


def _stems(txt):
    return {w[:5] for w in re.findall(r"[a-z0-9]{4,}", _norm(txt)) if w not in STOP}


def _cruce(x, y):
    """Raíces con significado que comparten lo que uno busca y lo que otro ofrece (o dice que hace)."""
    return (_stems(x) & _stems(y)) - GENERICO


def _limpio(t):
    return re.sub(r"^probable:\s*", "", t or "", flags=re.I).strip().rstrip(".")


def _bajo(t):
    t = _limpio(t)
    return (t[0].lower() + t[1:]) if t and not t[:2].isupper() else t


def _first(n):
    return (n or "").split()[0] if n else ""


def _lista(xs):
    xs = list(xs)
    return xs[0] if len(xs) == 1 else ", ".join(xs[:-1]) + " y " + xs[-1]


def sid(pid):
    """Id corto y estable para la URL: S- + 8 primeros caracteres."""
    return "S-" + re.sub(r"[^a-z0-9]", "", pid.lower())[:8]


class Sala:
    def __init__(self, path=SALA):
        self.P = []
        if Path(path).exists():
            self.P = json.loads(Path(path).read_text(encoding="utf-8"))
        self.by = {sid(p["id"]): p for p in self.P}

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
                    mot.append({"texto": f"Buscas «{_limpio(x)}» y {fb} " + ("es: " if es_tit else "ofrece ") + f"«{_limpio(y)}»",
                                "fuente": "perfil público", "peso": 3,
                                "msg": f"busco {_bajo(x)}, y he visto " + (f"tu perfil: {_bajo(y)}" if es_tit else f"que ofreces {_bajo(y)}")})
                    break
            if score:
                break
        # 2) Lo que B busca y A puede dar
        for x in b.get("busca") or []:
            hit = next((y for y in (a.get("ofrece") or []) + [a.get("titular") or ""] if y and _cruce(x, y)), None)
            if hit:
                score += 2
                mot.append({"texto": f"Le puedes ayudar: busca «{_limpio(x)}»", "fuente": "perfil público", "peso": 2,
                            "msg": f"buscas {_bajo(x)} y creo que te puedo echar una mano"})
                break
        # 3) Perfiles que se complementan
        ra, rb = [r for r in a.get("roles") or [] if r != "jurado"], [r for r in b.get("roles") or [] if r != "jurado"]
        par = next(((x, y) for x in ra for y in rb if y in COMPLEMENTA.get(x, ())), None)
        if par:
            score += 2
            mot.append({"texto": f"Os complementáis: tú {ROL_TU[par[0]]} y {fb} {ROL3[par[1]]}", "fuente": "perfil público", "peso": 2,
                        "msg": f"nos complementamos: yo {ROL_YO[par[0]]} y tú {ROL_TU[par[1]]}"})
        # 4) Sectores en común
        com = [s for s in a.get("sectores") or [] if s in (b.get("sectores") or [])][:2]
        if com:
            score += len(com)
            mot.append({"texto": f"Los dos en {_lista(SECTOR.get(s, s) for s in com)}", "fuente": "perfil público", "peso": len(com),
                        "msg": f"los dos trabajamos en {_lista(SECTOR.get(s, s) for s in com)}"})
        return score, mot

    def afinidad(self, a, b):
        t = lambda p: " ".join([p.get("titular") or ""] + (p.get("ofrece") or []) + (p.get("busca") or []) + [h.get("texto", "") for h in p.get("hechos") or []])
        return len((_stems(t(a)) & _stems(t(b))) - GENERICO)

    def _card(self, a, b, deck):
        score, mot = self.encaje(a, b)
        fb = _first(b["nombre"])
        equipo = b.get("equipo")
        return {"baraja": deck, "id": f"{deck}-{sid(a['id'])}-{sid(b['id'])}", "score": score,
                "encaje": {"pct": min(99, round(100 * score / MAX)), "puntos": score, "max": MAX,
                           "como": "busca↔ofrece 3 · le puedes ayudar 2 · os complementáis 2 · sectores 1 c/u"},
                "persona": self.persona(b),
                "titular": b.get("titular") or "",
                "por_que": mot[0]["texto"] if mot else f"{fb} está hoy en la sala",
                "motivos": mot[1:] + ([{"texto": f"Equipo {equipo}: búscale en su mesa", "fuente": "perfil público", "peso": 0}] if equipo else []),
                "contexto": [],
                "msg": mot[0].get("msg") if mot else "coincidimos hoy en la sala"}

    def persona(self, b):
        """Lo que se enseña de B: solo lo que publica, cada hecho con su fuente. Sin email, teléfono ni dirección."""
        return {"id": sid(b["id"]), "nombre": b["nombre"], "rol": b.get("titular") or "",
                "empresa": ("equipo " + b["equipo"]) if b.get("equipo") else ("jurado" if "jurado" in (b.get("roles") or []) else ""),
                "ciudad": b.get("ciudad"),
                "sala": {"hechos": b.get("hechos") or [], "enlaces": b.get("enlaces") or [], "ofrece": b.get("ofrece") or [],
                         "busca": b.get("busca") or [], "sectores": [SECTOR.get(s, s) for s in b.get("sectores") or []],
                         "roles": [ROL.get(r, r) for r in b.get("roles") or []]}}

    def es_jurado(self, p):
        return "jurado" in (p.get("roles") or []) or p.get("id", "").startswith("judge-")

    def en_sala(self, k, limite=8):
        a = self.by[k]
        otros = [b for b in self.P if b["id"] != a["id"] and not self.es_jurado(b)
                 and not (a.get("equipo") and b.get("equipo") == a.get("equipo"))]
        cards = [c for c in (self._card(a, b, "sala") for b in otros) if c["score"] >= 2]
        for c, b in ((c, self.by[c["persona"]["id"]]) for c in cards):
            c["afinidad"] = self.afinidad(a, b)
        cards.sort(key=lambda c: (-c["score"], -c["afinidad"], c["persona"]["nombre"]))
        return cards[:limite]

    def jurado(self, k):
        a = self.by[k]
        if self.es_jurado(a):
            return []
        cards = []
        for b in (p for p in self.P if self.es_jurado(p)):
            c = self._card(a, b, "jurado")
            c["por_que"] = (f"Qué le importa: {_limpio((b.get('ofrece') or [''])[0])}" if b.get("ofrece") else c["por_que"])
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
        de = f", del equipo {a['equipo'].rstrip('.')}" if a.get("equipo") else ""
        return (f"Hola {_first(b['nombre'])}, soy {_first(a['nombre'])}{de}. "
                f"Estamos los dos en el hackathon de Claude Community × Nova: {card.get('msg') or 'coincidimos hoy en la sala'}. "
                "¿Te robo cinco minutos en el próximo descanso?")
