"""Blocks 1-5: who is in the sample, demand, willingness to pay, supply side, AI."""
import sys, os, collections, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

R, H, E, L = load(sys.argv[1])
N = len(R)
C = collections.Counter
RECRUITERS = ["R062", "R151", "R156", "R157", "R167", "R170", "R186", "R198"]

def dist(title, key, top=None):
    table(title, C(r[key] for r in R).most_common(top), N)

def multi(title, key):
    table(title, C(x for r in R for x in split(r[key])).most_common(), N)

def stats_by(title, keyf, groups=None, min_n=1):
    g = collections.defaultdict(list)
    for r in R:
        for k in (keyf(r) if isinstance(keyf(r), list) else [keyf(r)]):
            g[k].append(r)
    keys = groups or sorted(g, key=lambda k: -len(g[k]))
    print(f"\n### {title}")
    print("| Grupo | N | P14 media | P15 media | P3 mediana | P3 media | P16 mediana h |")
    print("|---|---|---|---|---|---|---|")
    for k in keys:
        rs = g.get(k, [])
        if len(rs) < min_n: continue
        print(f"| {k} | {len(rs)} | {mean([r['p14_satisfaccion_red'] for r in rs])} | {mean([r['p15_comodidad_networking'] for r in rs])} | "
              f"{median([r['p03_conexiones_nuevas_3m'] for r in rs])} | {mean([r['p03_conexiones_nuevas_3m'] for r in rs])} | {median([r['p16_horas_mes_networking'] for r in rs])} |")

def crosstab(title, rowf, colkey, cols, rows=None, min_n=1):
    g = collections.defaultdict(C)
    for r in R:
        ks = rowf(r)
        for k in (ks if isinstance(ks, list) else [ks]):
            g[k][r[colkey]] += 1
    keys = rows or sorted(g, key=lambda k: -sum(g[k].values()))
    print(f"\n### {title}")
    print("| Grupo | N | " + " | ".join(cols) + " |")
    print("|---|---|" + "---|" * len(cols))
    for k in keys:
        if sum(g[k].values()) < min_n: continue
        print(f"| {k} | {sum(g[k].values())} | " + " | ".join(str(g[k][c]) for c in cols) + " |")

# --- Block 1
print("## BLOQUE 1 · Quién hay")
for t, k in [("Área", "area"), ("Seniority", "seniority"), ("Edad", "edad_rango"), ("Género", "genero"),
             ("Tipo de empresa", "tipo_empresa"), ("P1 situación laboral", "p01_situacion_laboral"), ("Idioma", "idioma_respuesta")]:
    dist(t, k)
dist("Comunidad autónoma (top 8)", "comunidad_autonoma", 8)
dist("Ciudad (top 10)", "ciudad", 10)
xp = [r["anos_experiencia_total"] for r in R]
print(f"\nAños de experiencia: mediana {median(xp)}, min {min(xp)}, max {max(xp)}")
jr = [r["anos_experiencia_total"] for r in R if r["seniority"] == "Junior"]
print(f"Junior con >=10 años de experiencia: {sum(1 for x in jr if x >= 10)} de {len(jr)}")
print("P19 acepta entrevista:", C(r["p19_acepta_entrevista"] for r in R))

# --- Block 2
print("\n## BLOQUE 2 · Demanda")
multi("P10 objetivos (multi, hasta 3)", "p10_objetivos")
print("\nNº de objetivos por persona:", sorted(C(len(split(r["p10_objetivos"])) for r in R).items()))
multi("P5 canales (multi)", "p05_canales")
dist("P6 canal más útil", "p06_canal_mas_util")
li = sum(1 for r in R if "LinkedIn" in split(r["p05_canales"]))
li6 = sum(1 for r in R if r["p06_canal_mas_util"] == "LinkedIn")
print(f"\nUsan LinkedIn {li} de 200; lo eligen como más útil {li6} de 200 (de los {li} que lo usan: {sum(1 for r in R if 'LinkedIn' in split(r['p05_canales']) and r['p06_canal_mas_util']=='LinkedIn')})")
p3 = [r["p03_conexiones_nuevas_3m"] for r in R]
print(f"\nP3 conexiones útiles 3m: mediana {median(p3)}, media {mean(p3)}; 0-1: {sum(1 for x in p3 if x<=1)}; 0-2: {sum(1 for x in p3 if x<=2)}; >=6: {sum(1 for x in p3 if x>=6)}")
print("P3 dist:", sorted(C(p3).items()))
for k, lab in [("p14_satisfaccion_red", "P14 satisfacción red"), ("p15_comodidad_networking", "P15 comodidad")]:
    v = [r[k] for r in R]
    print(f"{lab}: media {mean(v)}; dist {sorted(C(v).items())}; 1-2: {sum(1 for x in v if x<=2)}; 4-5: {sum(1 for x in v if x>=4)}")
p16 = [r["p16_horas_mes_networking"] for r in R]
print(f"P16 horas/mes: mediana {median(p16)}, media {mean(p16)}; 0-2 h: {sum(1 for x in p16 if x<=2)}; >=10 h: {sum(1 for x in p16 if x>=10)}")
low = [r for r in R if r["p14_satisfaccion_red"] <= 2 and r["p15_comodidad_networking"] <= 2]
print(f"P14<=2 y P15<=2 a la vez: {len(low)} de 200")

stats_by("P14/P15/P3 por seniority", lambda r: r["seniority"], SEN_ORDER)
stats_by("P14/P15/P3 por P1", lambda r: r["p01_situacion_laboral"])
stats_by("P14/P15/P3 por área (N>=10)", lambda r: r["area"], min_n=10)
stats_by("P14/P15/P3 por género", lambda r: r["genero"])
stats_by("P14/P15/P3 por edad", lambda r: r["edad_rango"], ["18-24", "25-34", "35-44", "45-54", "55+"])
stats_by("P14/P15/P3 por tipo de empresa", lambda r: r["tipo_empresa"])

# cambios_recientes: keyword categorization (heuristic)
CATS = [
    ("Mudanza / llegada a España", r"mud|traslad|lleg[óo] a españa|volvi[óo] de|vuelta de|se fue a|emigr|regres|reubic|relocat|moved"),
    ("Despido / ERE / cierre / paro", r"despid|ere\b|\berte\b|cierre|cerr[óo]|paro|desemple|reestructur|laid off|redundan|perdi[óo] (el|su) (trabajo|empleo)"),
    ("Cambio de empresa / puesto / ascenso", r"cambi[óo] de (empresa|trabajo)|nuevo (trabajo|puesto|empleo)|fich[óo]|ascen|promoc|se incorpor|entr[óo] (en|a)|pas[óo] a|empez[óo] (en|a trabajar)"),
    ("Cambio de sector / reconversión", r"cambi[óo] de sector|reconver|reorient|dej[óo] .{0,30}para|career change|formaci[óo]n|bootcamp|m[áa]ster|curso"),
    ("Autónomo / emprender", r"aut[óo]nom|freelance|fund[óo]|emprend|mont[óo]|su propi[ao]|cuenta propia|startup propia"),
    ("Familia / cuidados / pausa", r"hij|matern|patern|cuidad|excedencia|sab[áa]tic|baja|embaraz|madre|padre"),
    ("Ninguno relevante", r"ningun|sin cambios|nada relevante|no ha habido|none|res rellevant"),
]
def cat_cambios(r):
    t = r["cambios_recientes"].lower()
    out = [name for name, rx in CATS if re.search(rx, t)]
    return out or ["Sin categoría"]
cc = C(c for r in R for c in cat_cambios(r))
table("cambios_recientes por palabras clave (HEURÍSTICA, una persona puede caer en varias)", cc.most_common(), N)
stats_by("P14/P15/P3 por cambios_recientes (heurística)", cat_cambios)

# --- Block 3: money
print("\n## BLOQUE 3 · Dinero (P18)")
PAY = ["No", "Sí, hasta 10 €/mes", "Sí, entre 10 y 30 €/mes", "Sí, más de 30 €/mes", "Solo si lo paga mi empresa"]
dist("P18", "p18_pagaria")
crosstab("P18 × P1", lambda r: r["p01_situacion_laboral"], "p18_pagaria", PAY)
crosstab("P18 × seniority", lambda r: r["seniority"], "p18_pagaria", PAY, SEN_ORDER)
crosstab("P18 × objetivo P10 (multi)", lambda r: split(r["p10_objetivos"]), "p18_pagaria", PAY)
crosstab("P18 × área", lambda r: r["area"], "p18_pagaria", PAY)
crosstab("P18 × tipo de empresa", lambda r: r["tipo_empresa"], "p18_pagaria", PAY)
crosstab("P18 × edad", lambda r: r["edad_rango"], "p18_pagaria", PAY, ["18-24", "25-34", "35-44", "45-54", "55+"])
payers = [r for r in R if r["p18_pagaria"].startswith("Sí")]
p10 = [r for r in R if r["p18_pagaria"] in ("Sí, entre 10 y 30 €/mes", "Sí, más de 30 €/mes")]
print(f"\nPagarían algo: {len(payers)} de 200; >=10 €/mes: {len(p10)} de 200")
print("Pagan >=10 por P1:", C(r["p01_situacion_laboral"] for r in p10).most_common())
print("Pagan >=10 por P10:", C(x for r in p10 for x in split(r["p10_objetivos"])).most_common(6))
print("Pagan >30: ", [(r["id"], r["seniority"], r["p01_situacion_laboral"], r["area"], r["p10_objetivos"]) for r in R if r["p18_pagaria"] == "Sí, más de 30 €/mes"])
emp = [r for r in R if r["p18_pagaria"] == "Solo si lo paga mi empresa"]
print(f"\nSolo si lo paga mi empresa: {len(emp)}")
print(" por P1:", C(r["p01_situacion_laboral"] for r in emp).most_common())
print(" por seniority:", C(r["seniority"] for r in emp).most_common())
print(" por tipo_empresa:", C(r["tipo_empresa"] for r in emp).most_common())
print(" por P10:", C(x for r in emp for x in split(r["p10_objetivos"])).most_common(5))
print(" ids:", [(r["id"], r["rol_actual"][:50]) for r in emp])
cw = [r for r in R if "Cambiar de trabajo" in split(r["p10_objetivos"])]
print(f"\nP18 de los 80 'Cambiar de trabajo':", C(r["p18_pagaria"] for r in cw).most_common())
print("P18 × P19 (acepta entrevista):", C((r["p18_pagaria"][:12], r["p19_acepta_entrevista"]) for r in R).most_common())
# Pay vs satisfaction
for p in PAY:
    rs = [r for r in R if r["p18_pagaria"] == p]
    print(f"P18={p}: N {len(rs)}, P14 media {mean([r['p14_satisfaccion_red'] for r in rs])}, P15 media {mean([r['p15_comodidad_networking'] for r in rs])}, P16 mediana {median([r['p16_horas_mes_networking'] for r in rs])}")

# --- Block 4: supply side
print("\n## BLOQUE 4 · El otro lado del mercado")
multi("P22 en qué puede ayudar (multi)", "p22_puede_ayudar")
print("\nNº de opciones P22 por persona:", sorted(C(len(split(r["p22_puede_ayudar"])) for r in R).items()))
dist("P23 contratando", "p23_contratando")
dist("P24 mensajes de desconocidos/mes", "p24_mensajes_mes")
P24 = ["Ninguno", "1-5", "6-20", "21-50", "Más de 50"]
P23 = ["Sí, ahora mismo", "Sí, en los próximos 6 meses", "No decido yo, pero influyo", "No"]
crosstab("P24 × seniority", lambda r: r["seniority"], "p24_mensajes_mes", P24, SEN_ORDER)
crosstab("P23 × seniority", lambda r: r["seniority"], "p23_contratando", P23, SEN_ORDER)
crosstab("P23 × área", lambda r: r["area"], "p23_contratando", P23)
crosstab("P24 × P23", lambda r: r["p23_contratando"], "p24_mensajes_mes", P24, P23)
print("\nRecruiters:")
byid = {r["id"]: r for r in R}
for i in RECRUITERS:
    r = byid[i]
    print(f"| {i} | {r['nombre_ficticio']} | {r['rol_actual']} | {r['seniority']} | P23 {r['p23_contratando']} | P24 {r['p24_mensajes_mes']} | P22 {r['p22_puede_ayudar']} | P18 {r['p18_pagaria']} |")
hiring = [r for r in R if r["p23_contratando"] == "Sí, ahora mismo"]
print("Contratando ahora (ids, área):", [(r["id"], r["area"], r["seniority"]) for r in hiring])

# --- Block 5: AI
print("\n## BLOQUE 5 · IA")
dist("P20 usa IA", "p20_usa_ia")
dist("P21 mensajes que parecen IA", "p21_mensajes_ia")
P21 = ["No que yo sepa", "Alguna vez", "A menudo", "Casi todos los que recibo"]
crosstab("P21 × P24", lambda r: r["p24_mensajes_mes"], "p21_mensajes_ia", P21, P24)
P20 = ["No", "Lo he probado alguna vez", "Sí, de vez en cuando", "Sí, casi siempre"]
crosstab("P20 × edad", lambda r: r["edad_rango"], "p20_usa_ia", P20, ["18-24", "25-34", "35-44", "45-54", "55+"])
crosstab("P20 × seniority", lambda r: r["seniority"], "p20_usa_ia", P20, SEN_ORDER)
crosstab("P20 × P18", lambda r: r["p18_pagaria"], "p20_usa_ia", P20, PAY)
