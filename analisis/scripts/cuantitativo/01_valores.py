"""Distinct values of categorical fields, to check formats before analysis."""
import sys, os, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

R, H, E, L = load(sys.argv[1])
for k in ["tipo_relacion", "contexto", "ultimo_contacto", "cercania", "confianza_para_pedir_ayuda", "desde"]:
    print(k, collections.Counter(r[k] for r in L).most_common(25))
for k in ["actual", "ciudad"]:
    print("H", k, collections.Counter(r[k] for r in H).most_common(12))
print("H inicio samples", collections.Counter(len(r["inicio"]) for r in H), collections.Counter(len(r["fin"]) for r in H))
print("H bad dates", [ (r["persona_id"], r["inicio"], r["fin"]) for r in H if r["inicio"] and r["fin"] and r["fin"] < r["inicio"]][:10])
print("H actual=Sí with fin", sum(1 for r in H if r["actual"] == "Sí" and r["fin"]), "actual=No without fin", sum(1 for r in H if r["actual"] != "Sí" and not r["fin"]))
print("persons with 0 actual", sum(1 for p in {r['id'] for r in R} if not any(h['persona_id']==p and h['actual']=='Sí' for h in H)))
print("persons with >1 actual", sum(1 for p in {r['id'] for r in R} if sum(1 for h in H if h['persona_id']==p and h['actual']=='Sí')>1))
print("empresa_id empty & actual", collections.Counter((r["actual"], r["empresa"][:30]) for r in H if not r["empresa_id"]).most_common(8))
for k in ["genero","edad_rango","area","seniority","tipo_empresa","p01_situacion_laboral","p06_canal_mas_util","p18_pagaria","p19_acepta_entrevista","p20_usa_ia","p21_mensajes_ia","p23_contratando","p24_mensajes_mes","idioma_respuesta","comunidad_autonoma"]:
    print(k, collections.Counter(r[k] for r in R).most_common())
for k in ["p05_canales","p10_objetivos","p22_puede_ayudar"]:
    print(k, collections.Counter(x for r in R for x in split(r[k])).most_common())
print("p26 samples", [r["p26_empresas_objetivo"] for r in R[:6]])
bad = [r["p26_empresas_objetivo"] for r in R if r["p26_empresas_objetivo"] and len(p26_ids(r["p26_empresas_objetivo"])) != len(split(r["p26_empresas_objetivo"]))]
print("p26 items without id:", len(bad), bad[:5])
eids = {e["empresa_id"] for e in E}; enames = {e["empresa_id"]: e["nombre"] for e in E}
miss = [i for r in R for i in p26_ids(r["p26_empresas_objetivo"]) if i not in eids]
print("p26 ids not in empresas:", miss)
mism = [(r["id"], x) for r in R for x in split(r["p26_empresas_objetivo"]) for i in p26_ids(x) if i in enames and enames[i] not in x]
print("p26 name/id mismatch:", mism[:10], len(mism))
print("H empresa_id not in empresas", sum(1 for h in H if h["empresa_id"] and h["empresa_id"] not in eids))
print("L ids not in R", [x for r in L for x in (r["persona_a"], r["persona_b"]) if x not in {q['id'] for q in R}])
pairs = collections.Counter(tuple(sorted((r["persona_a"], r["persona_b"]))) for r in L)
print("dup pairs", [p for p, c in pairs.items() if c > 1], "self loops", sum(1 for r in L if r["persona_a"] == r["persona_b"]))
print("p03", collections.Counter(r["p03_conexiones_nuevas_3m"] for r in R).most_common())
print("p16", sorted(collections.Counter(r["p16_horas_mes_networking"] for r in R).items()))
print("cambios_recientes samples", [r["cambios_recientes"][:90] for r in R[:8]])
print("fechas", min(r["fecha_respuesta"] for r in R), max(r["fecha_respuesta"] for r in R))
print("rol recruiter", [(r["id"], r["rol_actual"]) for r in R if "ecruit" in r["rol_actual"] or "alent" in r["rol_actual"] or "selecci" in r["rol_actual"].lower()])
