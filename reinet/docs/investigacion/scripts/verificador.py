import sys, json, os, re
from collections import Counter, defaultdict
sys.stdout.reconfigure(encoding="utf-8")
base = sys.argv[1]
def load(n):
    with open(os.path.join(base, n + ".json"), encoding="utf-8") as f:
        return json.load(f)
R = load("respuestas"); H = load("historial_laboral"); E = load("empresas")
emp = {e["empresa_id"]: e for e in E}
byid = {r["id"]: r for r in R}
def multi(r, k):
    return [x.strip() for x in (r.get(k) or "").split(";") if x.strip()]

print("## P1"); print(Counter(r["p01_situacion_laboral"] for r in R).most_common())
D1 = [r for r in R if r["p01_situacion_laboral"] == "Empleado/a y buscando cambio"]
D2 = [r for r in R if r["p01_situacion_laboral"] in ("Empleado/a y buscando cambio", "Buscando empleo")]
P10job = [r for r in R if "Cambiar de trabajo" in multi(r, "p10_objetivos")]
P10sec = [r for r in R if "Cambiar de sector" in multi(r, "p10_objetivos")]
emp_all = [r for r in R if r["p01_situacion_laboral"].startswith("Empleado")]
D3 = [r for r in emp_all if "Cambiar de trabajo" in multi(r, "p10_objetivos") or "Cambiar de sector" in multi(r, "p10_objetivos") or r["p01_situacion_laboral"] == "Empleado/a y buscando cambio"]
print("diana estricta (P1 empleado y buscando cambio):", len(D1))
print("busqueda activa (P1 buscando cambio o buscando empleo):", len(D2))
print("P10 cambiar de trabajo:", len(P10job), "| P10 cambiar de sector:", len(P10sec))
print("empleados (P1 empieza por Empleado):", len(emp_all), "| empleados con senal de cambio (P1 o P10 trabajo/sector):", len(D3))
print("D1 y P10 cambiar de trabajo:", sum(1 for r in D1 if r in P10job))
ids1 = {r["id"] for r in D1}

print("\n## Diana por area (area) y total del area")
tot = Counter(r["area"] for r in R)
for a, n in Counter(r["area"] for r in D1).most_common():
    print(f"{a}: {n} de {tot[a]}")
print("\n## Diana por sector (top 12)")
print(Counter(r["sector"] for r in D1).most_common(12))
print("\n## Diana por seniority / tipo_empresa / ciudad / edad")
for k in ("seniority", "tipo_empresa", "ciudad", "edad_rango"):
    print(k, Counter(r[k] for r in D1).most_common(8))
print("\n## Diana: P24 mensajes/mes, P21 mensajes IA, P20 usa IA, P19")
for k in ("p24_mensajes_mes", "p21_mensajes_ia", "p20_usa_ia", "p19_acepta_entrevista", "p18_pagaria"):
    print(k, Counter(r[k] for r in D1).most_common())

print("\n## Empresa actual (historial actual=Sí) de las dianas")
cur = defaultdict(list)
for h in H:
    if h["actual"] == "Sí":
        cur[h["persona_id"]].append(h)
print("dianas con etapa actual:", sum(1 for i in ids1 if cur.get(i)), "| con >1 etapa actual:", sum(1 for i in ids1 if len(cur.get(i, [])) > 1), "| actual sin empresa_id:", sum(1 for i in ids1 for h in cur.get(i, []) if not h.get("empresa_id")))
# plantilla en la muestra por empresa (todas las personas con etapa actual ahi)
staff = defaultdict(set); expo = defaultdict(set)
for pid, hs in cur.items():
    for h in hs:
        key = h.get("empresa_id") or ("(sin id) " + h["empresa"])
        staff[key].add(pid)
        if pid in ids1:
            expo[key].add(pid)
print("empresas distintas con >=1 diana:", len(expo))
print("empresas con >=2 dianas:", sum(1 for k, v in expo.items() if len(v) >= 2))
rank = sorted(expo.items(), key=lambda kv: (-len(kv[1]), kv[0]))
for k, v in rank[:15]:
    e = emp.get(k, {})
    print(f"{k} {e.get('nombre', '')} | {e.get('area', '')} | {e.get('tamano', '')} | {e.get('ciudad', '')} | expuestos {len(v)} de {len(staff[k])} en muestra | {sorted(v)}")
print("dianas por tamano de empresa actual (empresas.tamano):", Counter(emp.get(h.get("empresa_id"), {}).get("tamano", "sin id") for i in ids1 for h in cur.get(i, [])).most_common())
print("dianas por area de empresa actual (empresas.area):", Counter(emp.get(h.get("empresa_id"), {}).get("area", "sin id") for i in ids1 for h in cur.get(i, [])).most_common())
# variante amplia D3
expo3 = defaultdict(set)
ids3 = {r["id"] for r in D3}
for pid, hs in cur.items():
    for h in hs:
        if pid in ids3 and h.get("empresa_id"):
            expo3[h["empresa_id"]].add(pid)
print("variante amplia (D3): empresas con >=2:", [(k, emp[k]["nombre"], len(v), len(staff[k])) for k, v in sorted(expo3.items(), key=lambda kv: -len(kv[1])) if len(v) >= 2])

print("\n## Spiderman P20 x P21")
ct = Counter((r["p20_usa_ia"], r["p21_mensajes_ia"]) for r in R)
p20v = ["No", "Lo he probado alguna vez", "Sí, de vez en cuando", "Sí, casi siempre"]
p21v = ["No que yo sepa", "Alguna vez", "A menudo", "Casi todos los que recibo"]
print("filas P20, columnas P21:", p21v)
for a in p20v:
    print(a, [ct[(a, b)] for b in p21v], "total", sum(ct[(a, b)] for b in p21v))
usa_hab = {r["id"] for r in R if r["p20_usa_ia"] in p20v[2:]}
usa_alg = {r["id"] for r in R if r["p20_usa_ia"] != "No"}
rec_hab = {r["id"] for r in R if r["p21_mensajes_ia"] in p21v[2:]}
rec_alg = {r["id"] for r in R if r["p21_mensajes_ia"] != "No que yo sepa"}
print("usa habitual:", len(usa_hab), "recibe a menudo+:", len(rec_hab), "ambos:", len(usa_hab & rec_hab))
print("usa alguna vez+:", len(usa_alg), "recibe alguna vez+:", len(rec_alg), "ambos:", len(usa_alg & rec_alg))
print("ni usa ni recibe:", sum(1 for r in R if r["p20_usa_ia"] == "No" and r["p21_mensajes_ia"] == "No que yo sepa"))
esc = re.compile(r"mensaj|escrib|redact|correo|email|mail|carta|pulir|contestar|respuest", re.I)
esc_ids = {r["id"] for r in R if r["p20_usa_ia"] != "No" and esc.search(r.get("p20_detalle") or "")}
print("P20 != No y p20_detalle menciona escribir/mensajes/correos/cartas:", len(esc_ids), "| y recibe alguna vez+:", len(esc_ids & rec_alg), "| y recibe a menudo+:", len(esc_ids & rec_hab))
print("diana: usa habitual", len(ids1 & usa_hab), "recibe a menudo+", len(ids1 & rec_hab), "ambos", len(ids1 & usa_hab & rec_hab))
recr = re.compile(r"recruit|headhunt|selecci|rrhh|recursos humanos|oferta|talent", re.I)
print("p21_detalle menciona recruiters/ofertas/seleccion:", sum(1 for r in R if recr.search(r.get("p21_detalle") or "")))

print("\n## Confianza / verificacion: coincidencias por campo")
trust = re.compile(r"verific|fiab|fiar|confian|estafa|fraud|timo\b|timad|fals[oa]|fake|\bbots?\b|legítim|legitim|de verdad|quién es|quien es|existe|comprob|engañ|sospech|suplant|real(es)?\b|humano|persona real|phishing|malware|seguridad|identidad|auténtic|autentic|huele|desconf", re.I)
for k in ("p25_que_te_hace_contestar", "p17_herramienta_ideal", "p12_mayor_frustracion", "p21_detalle", "p08_problemas_comunidades", "p13_que_has_probado", "p20_detalle", "p09_reto_profesional"):
    hits = [r for r in R if trust.search(r.get(k) or "")]
    print(f"\n### {k}: {len(hits)} de 200")
    if k in ("p25_que_te_hace_contestar", "p17_herramienta_ideal", "p12_mayor_frustracion", "p21_detalle"):
        for r in hits:
            m = sorted({x.group(0).lower() for x in trust.finditer(r[k])})
            print(f"- {r['id']} [{','.join(m)}] {'DIANA ' if r['id'] in ids1 else ''}{r[k]}")

print("\n## P10 top (todas) y en diana")
c = Counter(x for r in R for x in multi(r, "p10_objetivos"))
cd = Counter(x for r in D1 for x in multi(r, "p10_objetivos"))
for k, v in c.most_common():
    print(f"{k}: {v} de 200 | diana {cd[k]} de {len(D1)}")

print("\n## P19")
acc = {r["id"] for r in R if r["p19_acepta_entrevista"] == "Sí"}
print("aceptan:", len(acc), "| diana estricta:", len(acc & ids1), "| busqueda activa:", len(acc & {r['id'] for r in D2}), "| P10 cambiar trabajo:", len(acc & {r['id'] for r in P10job}), "| D3:", len(acc & ids3))
print("aceptan y diana y recibe IA a menudo+:", len(acc & ids1 & rec_hab), sorted(acc & ids1 & rec_hab))
print("aceptan y diana, area Tecnologia/Finanzas:", sorted(i for i in acc & ids1 if byid[i]["area"] in ("Tecnología", "Finanzas y seguros")))

print("\n## Recruiters (rol_actual)")
rr = [r for r in R if re.search(r"recruit|selecci|talent|headhunt", r["rol_actual"], re.I)]
for r in rr:
    hs = cur.get(r["id"], [])
    print(r["id"], r["rol_actual"], "|", r["ciudad"], "|", [(h["empresa"], h.get("empresa_id"), h["inicio"]) for h in hs], "| P20", r["p20_usa_ia"])

print("\n## R007 completo")
print(json.dumps(byid["R007"], ensure_ascii=False, indent=1))
for h in H:
    if h["persona_id"] == "R007":
        print(h)
for x in multi(byid["R007"], "p26_empresas_objetivo"):
    m = re.search(r"\((E\d+)\)", x)
    if m:
        print(emp[m.group(1)])
