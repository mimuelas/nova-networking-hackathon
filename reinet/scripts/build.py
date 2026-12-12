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
S = sala.Sala()
sala_sel = []
for k, a in S.by.items():
    jur = S.es_jurado(a)
    M.prep[k] = {"temas": [S.temas_evento(k)], "cargo": a.get("titular") or "", "ciudad": "Madrid"}
    ev = M.enrich(k, "eventos", M.eventos(k))
    del M.prep[k]
    barajas = {"ficha": [], "sala": S.en_sala(k)}
    if not jur:
        barajas["jurado"] = S.jurado(k)
    barajas["eventos"] = ev
    for deck in ("sala", "jurado"):
        for c in barajas.get(deck, []):
            c["primer_paso"] = {"mensaje": S.mensaje(k, c), "redactado_por": "plantilla determinista",
                                "claude": {"activo": False, "nota": "En la versión real Claude lo reescribe con tu tono; no cambia a quién ni por qué."}}
    for c in ev:
        e = c["evento"]
        c["primer_paso"] = {"mensaje": f"Me apunto a «{e['nombre']}» ({e['inicio'][:10]}). Enlace: {e['url']}", "redactado_por": "plantilla determinista",
                            "claude": {"activo": False, "nota": ""}}
    hechos = a.get("hechos") or []
    fuera = sum(1 for h in hechos if h.get("fuente") != "bio BuilderBase")
    feeds[k] = {"quien": {"id": k, "nombre": a["nombre"], "rol": a.get("titular") or "", "empresa": ("equipo " + a["equipo"]) if a.get("equipo") else ("jurado" if jur else ""),
                          "fuente": "sala", "grupo": "jurado" if jur else "sala"},
                "importado": {"sala": True, "hechos": len(hechos), "fuera_bio": fuera, "enlaces": len(a.get("enlaces") or [])},
                "ficha": S.persona(a), "barajas": barajas}
    sala_sel.append({"id": k, "nombre": a["nombre"], "rol": a.get("titular") or "", "equipo": a.get("equipo"), "jurado": jur})
sala_sel.sort(key=lambda x: (not x["jurado"], sala._norm(x["nombre"])))


def full(pid):
    return sum(1 for v in feeds[pid]["barajas"].values() if v)

buscan = [r for r in M.R.values() if r["p01_situacion_laboral"] in ("Empleado/a y buscando cambio", "Buscando empleo")]
selector = sorted(({"id": r["id"], "nombre": r["nombre_ficticio"], "rol": r["rol_actual"], "ciudad": r["ciudad"], "barajas": full(r["id"])}
                   for r in buscan), key=lambda x: (-x["barajas"], x["id"]))
demo = selector[0]["id"]
data = {"feeds": feeds, "selector": selector, "sala": sala_sel, "demo": demo, "cifras": M.cifras(),
        "prep": [{"id": p["id"], "grupo": p["grupo"], "nombre": p["nombre"], "cargo": p["cargo"], "empresa": p["empresa"]} for p in M.prep.values()],
        "luma": {"fuente": M.luma["fuente"], "consultado": M.luma["consultado"]}}
out = ROOT / "web" / "data.js"
out.write_text("window.REINET = " + json.dumps(data, ensure_ascii=False) + ";\n", encoding="utf-8")
print("OK", out, f"{out.stat().st_size // 1024} KB · persona demo {demo} · cifras {json.dumps(data['cifras'], ensure_ascii=False)}")
