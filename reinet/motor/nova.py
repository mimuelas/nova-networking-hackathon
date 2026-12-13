"""ReiNet · Nova como fuente de la cascada (solo lectura, sin créditos).

Lee lo que se sacó del MCP de Nova Recruiter (data/nova/*.json) y lo cruza con lo que publica cada persona:
- empresas.json: ficha pública de la empresa donde trabaja (tamaño, ronda, año, modelo). Solo empresas cuya identidad cuadra;
  las dudosas están en «descartadas» con el motivo y no se usan.
- busqueda_*.json: una búsqueda de Nova en lenguaje natural para contratar fuera de la sala (perfiles anonimizados en staging).
No llama a ninguna API: los datos se consultaron antes y llevan fecha.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NOVA = ROOT / "data" / "nova"
FUNDED = {"Seed", "Series A", "Series B", "Series C", "Series D", "Series E+", "Growth", "Late Stage", "IPO", "Private Equity"}


def _load(name):
    p = NOVA / name
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}


class Nova:
    def __init__(self):
        self.E = _load("empresas.json")
        self.emp = self.E.get("empresas") or {}
        self.busqueda = _load("busqueda_contratar.json")
        # Trayectoria de cada persona sacada de Nova (jurado y participantes), clave «S-<id8>». Solo confianza alta.
        self.gente = {}
        for f in ("jurado.json", "participantes.json"):
            for k, v in (_load(f).get("personas") or {}).items():
                if v.get("confianza") == "alta" and v.get("experiencia"):
                    self.gente[k] = v
        # Empleador: «en X», «de X», «at X», «of X» en el titular que escribe la persona. Evita «equipo … Nova» o «hackathon × Nova».
        self._re = {n: re.compile(rf"\b(?:en|de|at|of|in)\s+(?:la\s+|el\s+|the\s+)?{re.escape(n)}\b", re.I) for n in self.emp}

    def empresa(self, titular):
        """La empresa que Nova conoce y que la persona nombra como suya en su titular. None si no hay o es dudosa."""
        hits = [n for n, rx in self._re.items() if rx.search(titular or "")]
        if not hits:
            return None
        n = max(hits, key=len)  # «Align Technology» antes que «Align»
        pasado = bool(re.search(rf"(experiencia|experience|ex-?|former|antes)\s+(?:en|at|in)\s+{re.escape(n)}\b", titular, re.I))
        return dict(self.emp[n], nombre=n, pasado=pasado)

    def _clave(self, nombre):
        """El nombre con el que Nova o LinkedIn llaman al empleador -> la clave de empresas.json. «Karumi (YC F25)» es «Karumi»."""
        nombre = (nombre or "").strip()
        for n in sorted(self.emp, key=len, reverse=True):
            if not self.emp[n].get("solo_titular") and (nombre == n or nombre.startswith(n + " (")):
                return n
        return None

    def empresa_de(self, k, titular, org=None):
        """La empresa de la persona: la que nombra en su titular; si no nombra ninguna (o solo una pasada), su empleador actual
        según la trayectoria de Nova o según su LinkedIn ya leído. Las marcadas «solo_titular» (Nova: muchos miembros la ponen
        como organización sin trabajar allí) solo valen si la persona las nombra."""
        e = self.empresa(titular)
        if e and not e["pasado"]:
            return e
        actual = next((x.get("empresa") for x in (self.gente.get(k) or {}).get("experiencia") or [] if not x.get("hasta")), None)
        for nombre in (actual, org):
            n = self._clave(nombre)
            if n:
                return dict(self.emp[n], nombre=n, pasado=False)
        return e

    @staticmethod
    def resumen(e):
        """Una línea legible: «Shakers · Series A · 51-200 employees · founded 2021 · B2B/B2C»."""
        bits = [e["nombre"]]
        if e.get("ronda"):
            bits.append(e["ronda"])
        if e.get("tamano"):
            bits.append(e["tamano"])
        if e.get("fundada"):
            bits.append(f"founded {e['fundada']}")
        if e.get("modelo"):
            bits.append("/".join(e["modelo"]))
        return " · ".join(bits)

    def hecho(self, e):
        """El dato de empresa como un hecho más de la ficha, con su fuente."""
        return {"texto": f"{'Past company' if e.get('pasado') else 'Company'} per Nova: {self.resumen(e)}", "fuente": "Nova",
                "url": f"https://{e['dominio']}" if e.get("dominio") else None}

    @staticmethod
    def con_presupuesto(e):
        """Señal de posible cliente: empresa financiada o con más de 50 personas (dato de Nova)."""
        if not e or e.get("pasado"):
            return False
        grande = bool(re.match(r"(51|201|501|1001|5001|10001)", e.get("tamano") or ""))
        return grande or (e.get("ronda") in FUNDED)

    @staticmethod
    def _anio(x):
        return (x or "")[:4]

    def trayectoria(self, k, n=3):
        """Las n experiencias más recientes según Nova: «Founding Engineer at Evios (2026–)»."""
        exp = (self.gente.get(k) or {}).get("experiencia") or []
        out = []
        for e in exp[:n]:
            rango = f"{self._anio(e.get('desde'))}–{self._anio(e.get('hasta'))}" if e.get("hasta") else f"{self._anio(e.get('desde'))}–"
            out.append(f"{e['cargo']} at {e['empresa']} ({rango})")
        return out

    def hecho_trayectoria(self, k):
        t = self.trayectoria(k)
        return {"texto": "Career per Nova: " + " · ".join(t), "fuente": "Nova", "url": None} if t else None
