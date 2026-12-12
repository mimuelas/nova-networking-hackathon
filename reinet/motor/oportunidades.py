"""ReiNet · oportunidades: vacantes públicas, proyectos abiertos y mercado de talento (solo lectura, sin red).

Lee tres ficheros con fecha, sacados una vez y guardados con su fuente:
- data/vacantes.json: lo que publican en su página de empleo las empresas del jurado y de la sala.
- data/shakers_proyectos.json: proyectos abiertos en Shakers (rol, horas, modalidad). Sin empresa, sin descripción y sin ids.
- data/nova/mercado.json: cuánta gente hay fuera de la sala para cada objetivo, según Nova Recruiter.
El cruce es por familia de rol (IA, full-stack, ventas…): se enseña la familia que coincide y la fuente, nunca una puntuación.
"""
import json
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"

# Familia de rol -> cómo se nombra en un titular o en una oferta (ES/EN, sin acentos).
FAMILIAS = {
    "AI engineering": r"ai|ia|ml|llms?|rag|genai|agents?|agentes?|agentic|machine learning|inteligencia artificial|deep learning|harness|evals?",
    "full-stack and product engineering": r"full[- ]?stack|front[- ]?end|back[- ]?end|react|next\.?js|node|typescript|product engineer|software engineer|"
                                          r"ingenier[oa] de software|desarrollador[a]?|developer|staff engineer|engineering lead",
    "sales": r"sales|ventas|account executive|business developer|partnerships?|comercial",
    "data": r"data|datos|analytics|data scien\w+|bi",
    "product": r"product manager|product owner|head of product|producto",
    "design": r"design\w*|disen\w*|ux|ui",
    "security": r"security|seguridad|ciberseguridad|cyber\w*|secops|devsecops|pentest\w*",
    "cloud and devops": r"devops|cloud|aws|azure|gcp|kubernetes|sre|infraestructura",
    "forward deployed": r"forward deployed|fde|solutions? engineer|solutions? architect|preventa",
    "customer success": r"customer success",
    "marketing": r"marketing|growth|content|brand|captacion",
    "people": r"talent (?:engineer|acquisition|partner)|recruit\w*|recursos humanos|seleccion de personal",
}
_RX = {k: re.compile(rf"\b(?:{v})\b") for k, v in FAMILIAS.items()}
JUNIOR = re.compile(r"\b(junior|new grads?|intern\w*|practicas|estudiante|student|primer puesto|graduad\w+|trainee)\b")
BUSCA_EMPLEO = re.compile(r"\b(puesto|roles?|practicas|unirse|trabajo|empleo|job|position|internship|tesis|proyectos? como)\b")
EN_ESPANA = re.compile(r"\b(madrid|spain|espana|barcelona|remote|remoto)\b")


def _norm(s):
    s = unicodedata.normalize("NFD", str(s or "").lower())
    return "".join(c for c in s if unicodedata.category(c) != "Mn")


def familias(texto):
    t = _norm(texto)
    return [k for k, rx in _RX.items() if rx.search(t)]


def familias_puesto(titulo):
    """La familia de una oferta sale solo de su título. Un puesto comercial es comercial aunque diga «AI» o «Developer»."""
    f = familias(titulo)
    return ["sales"] if "sales" in f else f


def _load(rel):
    p = DATA / rel
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}


class Oportunidades:
    def __init__(self):
        self.V = _load("vacantes.json")
        self.P = _load("shakers_proyectos.json")
        self.M = _load("nova/mercado.json")
        self.vac = [dict(v, empresa=e, fuente=d.get("url"), fam=familias_puesto(v["titulo"]))
                    for e, d in (self.V.get("empresas") or {}).items() for v in d.get("vacantes") or []]
        self.proy = [dict(p, fam=familias_puesto(p["titulo"])) for p in self.P.get("proyectos") or []]

    def consultado(self):
        return {"vacantes": self.V.get("consultado"), "proyectos": self.P.get("consultado"), "mercado": self.M.get("consultado")}

    def sin_vacantes(self):
        """Empresas cuya página de empleo se leyó y no tenía nada abierto: también es un dato."""
        return [{"empresa": e, "fuente": d.get("url")} for e, d in (self.V.get("empresas") or {}).items() if not d.get("vacantes")]

    def vacantes_de(self, empresa):
        return [v for v in self.vac if v["empresa"] == empresa]

    @staticmethod
    def _vista(v, comun):
        return {"titulo": v["titulo"], "empresa": v["empresa"], "lugar": v.get("lugar"), "modo": v.get("modo"), "url": v.get("url"),
                "por_que": f"Role family in common: {', '.join(comun)}", "fuente": v.get("fuente")}

    def para(self, texto, limite=5, empresa_propia=None):
        """Vacantes y proyectos cuya familia de rol coincide con lo que la persona hace o busca. `texto`: rol, lo que busca y ofrece."""
        mias = set(familias(texto))
        junior = bool(JUNIOR.search(_norm(texto)))

        def orden(x):
            comun = [f for f in x["fam"] if f in mias]
            return (len(comun), bool(JUNIOR.search(_norm(x["titulo"]))) == junior), comun

        vac = sorted(((orden(v), v) for v in self.vac if v["empresa"] != empresa_propia), key=lambda t: t[0][0], reverse=True)
        proy = sorted(((orden(p), p) for p in self.proy), key=lambda t: (t[0][0], -(t[1].get("horas_mes") or 0)), reverse=True)
        return {
            "vacantes": [self._vista(v, c) for ((n, _), c), v in vac if n][:limite],
            "proyectos": [{"titulo": p["titulo"], "horas_mes": p.get("horas_mes"), "modo": p.get("modo"), "pais": p.get("pais"),
                           "idiomas": p.get("idiomas"), "por_que": f"Role family in common: {', '.join(c)}", "fuente": "Shakers"}
                          for ((n, _), c), p in proy if n][:limite],
        }

    def candidatos(self, sala, k, limite=3):
        """Para alguien cuya empresa tiene vacantes en España: quién de la sala encaja en cada una, con el motivo.
        Solo cuenta lo que la persona ha dicho de sí misma (titular, lo que busca); no sale gente de la misma empresa ni el jurado."""
        b = sala.by[k]
        emp = sala.empresa(b)
        if not emp or emp.get("pasado"):
            return []
        out = []
        for v in self.vacantes_de(emp["nombre"]):
            if not v["fam"] or not EN_ESPANA.search(_norm(v.get("lugar"))):
                continue
            jr = bool(JUNIOR.search(_norm(v["titulo"] + " " + (v.get("nivel") or ""))))
            gente = []
            for k2, p in sala.by.items():
                e2 = sala.empresa(p)
                if k2 == k or sala.es_jurado(p) or (e2 and e2["nombre"] == emp["nombre"]):
                    continue
                busca = " ".join(sala.t(p, "busca", x) or x for x in (p.get("busca") or []))
                comun = [f for f in v["fam"] if f in familias((sala.t(p, "titular") or "") + " " + busca)]
                if not comun:
                    continue
                quiere = bool(BUSCA_EMPLEO.search(_norm(busca)))
                pj = bool(JUNIOR.search(_norm((p.get("titular") or "") + " " + busca)))
                if pj and not jr:
                    continue  # una vacante sin «junior» no se le ofrece a quien busca su primer puesto
                motivo = f"Their profile mentions {', '.join(comun)}" + (f"; they say they look for: “{busca[:110]}”" if quiere and busca else "")
                gente.append((quiere + (pj == jr), {"id": k2, "nombre": p["nombre"], "rol": sala.t(p, "titular"), "motivo": motivo, "fuente": "public profile"}))
            gente.sort(key=lambda t: t[0], reverse=True)
            if gente:
                out.append({"vacante": v["titulo"], "lugar": v.get("lugar"), "url": v.get("url"), "personas": [g for _, g in gente[:limite]]})
        return out

    # Qué búsquedas de Nova enseñar a cada persona: por su empresa si es jurado, y por lo que dice que busca si no.
    POR_EMPRESA = {"Nova": ["dealflow", "clientes_talento"], "Karumi": ["contratar_freelance", "socio"], "Shakers": ["ventas_saas", "contratar_freelance"]}
    POR_BUSCA = [(r"drone|edge ai|embedded", ["edge_ai", "inversion"], "people in edge AI"),
                 (r"quality of their ai|evaluat", ["evaluacion_ia"], "companies running AI assistants"),
                 (r"invest|inversi|raise|funding", ["inversion"], "investment"),
                 (r"client|compan|business|pilot|commerciali|pharmac|sell|process", ["vender", "clientes_talento"], "clients"),
                 (r"co-?founder|start business|emprender|socio", ["socio", "inversion"], "a co-founder"),
                 (r"hire|contratar|talent", ["contratar_freelance"], "people to hire")]

    def mazo(self, sala, k, limite=8):
        """Baraja «fuera»: gente, vacantes y proyectos de fuera de la sala para esta persona, con el porqué y la fuente.
        Los perfiles de Nova vienen de una cuenta de pruebas sin nombre: la tarjeta enseña cargo y empresa."""
        b = sala.by[k]
        emp = (sala.empresa(b) or {}).get("nombre")
        busca = " ".join(sala.t(b, "busca", x) or x for x in (b.get("busca") or []))
        cita = (busca.split(" ; ")[0] or "")[:90]
        claves, motivo = [], None
        if sala.es_jurado(b):
            claves, motivo = self.POR_EMPRESA.get(emp, ["socio"]), f"Outside the room, for {emp}" if emp else "Outside the room"
        else:
            for rx, ks, que in self.POR_BUSCA:
                if re.search(rx, _norm(busca)):
                    claves, motivo = ks, f"You look for {que}: “{cita}”"
                    break
        cards = []
        for c in claves:
            m = (self.M.get("busquedas") or {}).get(c) or {}
            for i, p in enumerate((m.get("perfiles") or [])[:3]):
                cards.append({"baraja": "fuera", "tipo": "perfil", "id": f"fue-{k}-{c}-{i}",
                              "persona": {"id": f"N-{c}-{i}", "nombre": p["cargo"], "rol": None, "empresa": p.get("empresa"), "ciudad": p.get("ciudad"), "fuente": "nova"},
                              "titular": f"{p['cargo']}" + (f" at {p['empresa']}" if p.get("empresa") else ""), "por_que": motivo,
                              "contexto": [{"tipo": "fuera", "texto": f"One of {m.get('total')}{'+' if m.get('tope') else ''} profiles Nova finds for: {m.get('criterios')}", "fuente": "Nova Recruiter"}]
                                          + ([{"tipo": "fuera", "texto": f"{p['anos']} years of experience", "fuente": "Nova Recruiter"}] if p.get("anos") else [])
                                          + [{"tipo": "fuera", "texto": "Name hidden: Nova test account", "fuente": "Nova Recruiter"}]})
        if not sala.es_jurado(b):
            texto = " ".join([sala.t(b, "titular") or "", busca])
            r = self.para(texto, 3, empresa_propia=emp)
            for i, v in enumerate(r["vacantes"]):
                cards.append({"baraja": "fuera", "tipo": "vacante", "id": f"fue-{k}-vac-{i}", "url": v.get("url"),
                              "persona": {"id": f"V-{i}", "nombre": v["empresa"], "rol": v["titulo"], "empresa": None, "ciudad": v.get("lugar"), "fuente": "web"},
                              "titular": f"{v['titulo']} at {v['empresa']}", "por_que": "Open role that fits what you do",
                              "contexto": [{"tipo": "fuera", "texto": v["por_que"], "fuente": "role family match"}, {"tipo": "fuera", "texto": v.get("url") or "", "fuente": "company careers page"}]})
        return cards[:limite]

    def mercado(self, objetivo=None):
        b = self.M.get("busquedas") or {}
        if objetivo:
            return b.get(objetivo)
        return {k: {"total": v.get("total"), "tope": v.get("tope"), "criterios": v.get("criterios")} for k, v in b.items()}
