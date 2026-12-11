"""Data quality checks and oddities."""
import sys, os, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

R, H, E, L = load(sys.argv[1])
C = collections.Counter
cur = collections.defaultdict(set); past = collections.defaultdict(set)
for h in H:
    if h["empresa_id"]:
        (cur if h["actual"] == "Sí" else past)[h["persona_id"]].add(h["empresa_id"])
selfc = [(r["id"], t) for r in R for t in p26_ids(r["p26_empresas_objetivo"]) if t in cur[r["id"]]]
selfp = [(r["id"], t) for r in R for t in p26_ids(r["p26_empresas_objetivo"]) if t in past[r["id"]] and t not in cur[r["id"]]]
print(f"P26 incluye su empresa ACTUAL: {len(selfc)} pares, {len({x[0] for x in selfc})} personas; ejemplos {selfc[:6]}")
print(f"P26 incluye una empresa donde YA trabajó: {len(selfp)} pares, {len({x[0] for x in selfp})} personas")
nact = C(h["persona_id"] for h in H if h["actual"] == "Sí")
print("Personas con 0 etapas actuales:", [r["id"] + " " + r["p01_situacion_laboral"] for r in R if nact[r["id"]] == 0])
print("Personas con >1 etapa actual:", sum(1 for v in nact.values() if v > 1))
print("Etapas por persona:", sorted(C(C(h["persona_id"] for h in H).values()).items()))
print("Etapas 'Por cuenta propia' sin empresa_id:", sum(1 for h in H if not h["empresa_id"]))
print("P14 valores:", sorted(C(r["p14_satisfaccion_red"] for r in R).items()))
print("Vacíos en respuestas:", {k: sum(1 for r in R if r[k] in ("", None)) for k in R[0] if sum(1 for r in R if r[k] in ("", None))})
print("Confianza 'Sí' según último contacto:", C(e["ultimo_contacto"] for e in L if e["confianza_para_pedir_ayuda"] == "Sí"))
print("Cercanía 'Fuerte':", sum(1 for e in L if e["cercania"] == "Fuerte"))
print("Relaciones con desde > 2026 o < 1980:", sum(1 for e in L if not 1980 <= e["desde"] <= 2026))
print("anos_experiencia_total tipo:", C(type(r["anos_experiencia_total"]).__name__ for r in R))
print("Seniority × situación 'Buscando empleo':", C(r["seniority"] for r in R if r["p01_situacion_laboral"] == "Buscando empleo"))
print("tipo_empresa 'Sin empresa' vs P1:", C(r["p01_situacion_laboral"] for r in R if r["tipo_empresa"] == "Sin empresa actualmente"))
print("Idioma en/ca ids:", [(r["id"], r["idioma_respuesta"]) for r in R if r["idioma_respuesta"] != "es"])
print("ciudad vs comunidad: ciudades distintas", len({r["ciudad"] for r in R}))
emp_in_hist = {h["empresa_id"] for h in H if h["empresa_id"]}
emp_in_p26 = {t for r in R for t in p26_ids(r["p26_empresas_objetivo"])}
print("Empresas: en historial", len(emp_in_hist), "| en P26", len(emp_in_p26), "| solo en P26", len(emp_in_p26 - emp_in_hist), "| en ninguno", len({e['empresa_id'] for e in E} - emp_in_hist - emp_in_p26))
