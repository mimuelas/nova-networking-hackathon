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

def full(pid):
    return sum(1 for v in feeds[pid]["barajas"].values() if v)

buscan = [r for r in M.R.values() if r["p01_situacion_laboral"] in ("Empleado/a y buscando cambio", "Buscando empleo")]
selector = sorted(({"id": r["id"], "nombre": r["nombre_ficticio"], "rol": r["rol_actual"], "ciudad": r["ciudad"], "barajas": full(r["id"])}
                   for r in buscan), key=lambda x: (-x["barajas"], x["id"]))
demo = selector[0]["id"]
data = {"feeds": feeds, "selector": selector, "demo": demo, "cifras": M.cifras(),
        "prep": [{"id": p["id"], "grupo": p["grupo"], "nombre": p["nombre"], "cargo": p["cargo"], "empresa": p["empresa"]} for p in M.prep.values()],
        "luma": {"fuente": M.luma["fuente"], "consultado": M.luma["consultado"]}}
out = ROOT / "web" / "data.js"
out.write_text("window.REINET = " + json.dumps(data, ensure_ascii=False) + ";\n", encoding="utf-8")
print("OK", out, f"{out.stat().st_size // 1024} KB · persona demo {demo} · cifras {json.dumps(data['cifras'], ensure_ascii=False)}")
