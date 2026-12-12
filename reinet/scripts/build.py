"""Genera web/data.js con el feed de cada persona (200 del dataset + perfiles preparados).
Uso: python -I reinet/scripts/build.py
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "motor"))
import motor  # noqa: E402

M = motor.Motor()
feeds = {}
for pid in list(M.R) + list(M.prep):
    f = M.feed(pid)
    for cards in f["barajas"].values():
        for c in cards:
            c["primer_paso"] = M.preparar_mensaje(pid, c)
    feeds[pid] = f

# Lado empresa: tres búsquedas de ejemplo (recruiter, empresa que busca freelance, organizador de eventos)
EMPRESA = [("recruiter", "Recruiter", "desarrollador backend", "Madrid"),
           ("freelance", "Empresa", "diseño producto freelance", None),
           ("ponentes", "Organizador", "producto", None)]
emp = {"quien": {"id": "EMPRESA", "nombre": "Empresa · recruiter · organizador", "rol": "Busca perfiles", "fuente": "preparado"},
       "importado": None, "barajas": {}, "busquedas": {}}
for k, quien, q, ciudad in EMPRESA:
    cards = M.buscar_perfiles(q, ciudad, limite=6)
    for c in cards:
        c["baraja"] = k
        c["primer_paso"] = M.preparar_mensaje("EMPRESA", dict(c, baraja="buscar"))
    emp["barajas"][k] = cards
    emp["busquedas"][k] = {"quien": quien, "consulta": q, "ciudad": ciudad}
feeds["EMPRESA"] = emp

# Modo sala: las personas reales del hackathon, enriquecidas con lo que publican (data/sala/enriquecida.json)
import sala  # noqa: E402
import oportunidades  # noqa: E402
S = sala.Sala()
O = oportunidades.Oportunidades()
sala_sel = []
_n = lambda d: sum(len(v) if isinstance(v, list) else 1 for x, v in (d or {}).items() if x != "linkedin")  # datos investigados (LinkedIn completo + web)
for k, a in S.by.items():
    jur = S.es_jurado(a)
    M.prep[k] = {"temas": [S.temas_evento(k)], "cargo": a.get("titular") or "", "ciudad": "Madrid"}
    ev = M.enrich(k, "eventos", M.eventos(k))
    del M.prep[k]
    barajas = {"ficha": [], "sala": S.en_sala(k)}
    if not jur:
        barajas["jurado"] = S.jurado(k)
    barajas["eventos"] = ev
    barajas["fuera"] = O.mazo(S, k)  # gente y vacantes de fuera de la sala (Nova y páginas de empleo)
    # Para qué buscas gente (contratar, vender, socio, inversión): la persona se rellena en la web desde su ficha, para no repetirla.
    objetivos = {o: S.en_sala(k, objetivo=o) for o in sala.OBJETIVOS} if not jur else {}
    for o, cs in objetivos.items():
        for c in cs:
            c["primer_paso"] = {"mensaje": S.mensaje(k, c), "redactado_por": "plantilla determinista",
                                "claude": {"activo": False, "nota": "In the real version Claude rewrites it in your voice; it never changes who or why."}}
            c["persona"] = {"id": c["persona"]["id"]}
    for deck in ("sala", "jurado"):
        for c in barajas.get(deck, []):
            c["primer_paso"] = {"mensaje": S.mensaje(k, c), "redactado_por": "plantilla determinista",
                                "claude": {"activo": False, "nota": "In the real version Claude rewrites it in your voice; it never changes who or why."}}
    for c in ev:
        e = c["evento"]
        c["primer_paso"] = {"mensaje": f"I'm going to “{e['nombre']}” ({e['inicio'][:10]}). Link: {e['url']}", "redactado_por": "plantilla determinista",
                            "claude": {"activo": False, "nota": ""}}
    ficha = S.persona(a)
    hechos = ficha["sala"]["hechos"]
    fuera = sum(1 for h in hechos if h.get("fuente") != "bio BuilderBase")
    feeds[k] = {"quien": {"id": k, "nombre": a["nombre"], "rol": ficha["rol"], "empresa": ficha["empresa"], "foto": ficha["foto"],
                          "fuente": "sala", "grupo": "jurado" if jur else "sala"},
                "importado": {"sala": True, "hechos": len(hechos) + _n(ficha.get("profundo")), "fuera_bio": fuera + _n(ficha.get("profundo")), "linkedin": sum(1 for h in hechos if h.get("fuente") == "LinkedIn") + sum(len(ficha.get("profundo", {}).get(x) or []) for x in ("trayectoria", "estudios", "skills", "posts")),
                              "enlaces": len(a.get("enlaces") or [])},
                "incompleto": (not jur) and S.incompleto(k),
                "ficha": ficha, "barajas": barajas, "objetivos": objetivos}
    sala_sel.append({"id": k, "nombre": a["nombre"], "rol": ficha["rol"], "equipo": (a.get("equipo") or "").rstrip(".") or None, "jurado": jur, "foto": ficha["foto"]})
sala_sel.sort(key=lambda x: (not x["jurado"], sala._norm(x["nombre"])))


def full(pid):
    return sum(1 for v in feeds[pid]["barajas"].values() if v)

buscan = [r for r in M.R.values() if r["p01_situacion_laboral"] in ("Empleado/a y buscando cambio", "Buscando empleo")]
selector = sorted(({"id": r["id"], "nombre": r["nombre_ficticio"], "rol": r["rol_actual"], "ciudad": r["ciudad"], "barajas": full(r["id"])}
                   for r in buscan), key=lambda x: (-x["barajas"], x["id"]))
demo = selector[0]["id"]
sala_cifras = {"personas": len(S.P), "datos": sum(len(feeds[k]["ficha"]["sala"]["hechos"]) + _n(feeds[k]["ficha"].get("profundo")) for k in S.by),
               "objetivos": sala.OBJETIVOS}
# Nova como fuente (solo lectura): empresas reconocidas en la sala y una búsqueda con una frase para contratar fuera de ella.
_nb = S.nova.busqueda or {}
nova = {"empresas": sum(1 for k in S.by if S.empresa(S.by[k])), "gente": sum(1 for k in S.by if S.nova.trayectoria(k)),
        "descartadas": S.nova.E.get("descartadas") or {}, "consultado": S.nova.E.get("consultado"), "creditos": S.nova.E.get("creditos"),
        "busqueda": {x: _nb.get(x) for x in ("frase", "criterios", "total", "perfiles", "nota")} if _nb else None}
data = {"feeds": feeds, "selector": selector, "sala": sala_sel, "sala_cifras": sala_cifras, "nova": nova, "demo": demo, "cifras": M.cifras(),
        "prep": [{"id": p["id"], "grupo": p["grupo"], "nombre": p["nombre"], "cargo": p["cargo"], "empresa": p["empresa"]} for p in M.prep.values()],
        "luma": {"fuente": M.luma["fuente"], "consultado": M.luma["consultado"]}}
out = ROOT / "web" / "data.js"
out.write_text("window.REINET = " + json.dumps(data, ensure_ascii=False) + ";\n", encoding="utf-8")
print("OK", out, f"{out.stat().st_size // 1024} KB · persona demo {demo} · cifras {json.dumps(data['cifras'], ensure_ascii=False)}")

# Cifras para las páginas estáticas (how.html): salen del motor, no se escriben a mano.
import api  # noqa: E402
(ROOT / "web" / "stats.js").write_text("window.REINET_STATS = " + json.dumps(api.stats(), ensure_ascii=False) + ";\n", encoding="utf-8")
