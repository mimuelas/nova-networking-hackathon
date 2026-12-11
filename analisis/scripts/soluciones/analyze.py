"""Cross manual codes (codes.txt) with closed survey answers. Prints tables to stdout."""
import json
import re
import sys
from collections import Counter, defaultdict

DATA, CODES = sys.argv[1], sys.argv[2]
rows = {r["id"]: r for r in json.load(open(DATA, encoding="utf-8-sig"))}
codes = {}
for line in open(CODES, encoding="utf-8"):
    if not line.startswith("R"):
        continue
    rid, p, s, c = line.strip().split(";")
    c = [x.replace("EFFORT", "PERS") for x in c.split(",") if x]
    codes[rid] = {"p": p, "s": s, "c": sorted(set(c))}

PAY = ["No", "Sí, hasta 10 €/mes", "Sí, entre 10 y 30 €/mes", "Sí, más de 30 €/mes", "Solo si lo paga mi empresa"]
PAYS = {"No": "No", "Sí, hasta 10 €/mes": "<=10", "Sí, entre 10 y 30 €/mes": "10-30",
        "Sí, más de 30 €/mes": ">30", "Solo si lo paga mi empresa": "Empresa"}


def ids(lst):
    return ", ".join(sorted(lst))


def section(t):
    print("\n" + "=" * 8, t, "=" * 8)


section("P17 primary x P18")
byp = defaultdict(list)
for rid, c in codes.items():
    byp[c["p"]].append(rid)
for cat in sorted(byp, key=lambda k: -len(byp[k])):
    lst = byp[cat]
    pay = Counter(PAYS[rows[r]["p18_pagaria"]] for r in lst)
    sec = [r for r, c in codes.items() if c["s"] == cat]
    print(f"{cat}: n={len(lst)} | {dict(pay)} | +secondary {len(sec)}")
    print("   ids:", ids(lst))
    print("   payers(<=10,10-30,>30):", ids([r for r in lst if PAYS[rows[r]['p18_pagaria']] in ('<=10', '10-30', '>30')]))
    print("   empresa:", ids([r for r in lst if PAYS[rows[r]['p18_pagaria']] == 'Empresa']))
    print("   P1:", dict(Counter(rows[r]["p01_situacion_laboral"] for r in lst)))
    print("   sen:", dict(Counter(rows[r]["seniority"] for r in lst)))
    print("   area:", dict(Counter(rows[r]["area"] for r in lst).most_common(5)))
    print("   secondary ids:", ids(sec))

section("P18 overall and by P1 / seniority")
print(Counter(PAYS[r["p18_pagaria"]] for r in rows.values()))
for key in ["p01_situacion_laboral", "seniority", "tipo_empresa"]:
    t = defaultdict(Counter)
    for r in rows.values():
        t[r[key]][PAYS[r["p18_pagaria"]]] += 1
    print("--", key)
    for k, v in sorted(t.items(), key=lambda kv: -sum(kv[1].values())):
        n = sum(v.values())
        paid = v["<=10"] + v["10-30"] + v[">30"]
        print(f"  {k}: n={n} paid={paid} (>=10:{v['10-30'] + v['>30']}) empresa={v['Empresa']} no={v['No']} {dict(v)}")

section("High willingness: 10-30 or >30")
hi = [r for r in rows if PAYS[rows[r]["p18_pagaria"]] in ("10-30", ">30")]
print(len(hi), ids(hi))
for r in sorted(hi):
    x = rows[r]
    print(f"  {r} {codes[r]['p']} {PAYS[x['p18_pagaria']]} | {x['p01_situacion_laboral']} | {x['seniority']} | {x['area']} | P23={x['p23_contratando']}")
print("Empresa payers:")
for r in sorted(rows):
    x = rows[r]
    if PAYS[x["p18_pagaria"]] == "Empresa":
        print(f"  {r} {codes[r]['p']} | {x['rol_actual']} | {x['seniority']} | {x['tipo_empresa']} | P23={x['p23_contratando']} | P24={x['p24_mensajes_mes']}")

section("P25 codes")
cc = Counter()
byc = defaultdict(list)
for rid, c in codes.items():
    for k in c["c"]:
        cc[k] += 1
        byc[k].append(rid)
for k, n in cc.most_common():
    print(f"{k}: {n} | {ids(byc[k])}")

section("P25 codes x P24")
P24 = ["Ninguno", "1-5", "6-20", "21-50", "Más de 50"]
print("P24 dist:", Counter(r["p24_mensajes_mes"] for r in rows.values()))
for k, _ in cc.most_common():
    t = Counter(rows[r]["p24_mensajes_mes"] for r in byc[k])
    print(f"  {k}: " + " ".join(f"{p}={t[p]}" for p in P24))
section("P25 codes x seniority")
SEN = ["Junior", "Intermedio", "Senior", "Mánager", "Director/a", "C-level"]
print("sen dist:", Counter(r["seniority"] for r in rows.values()))
for k, _ in cc.most_common():
    t = Counter(rows[r]["seniority"] for r in byc[k])
    print(f"  {k}: " + " ".join(f"{p}={t[p]}" for p in SEN))
section("High-volume receivers (21-50, >50) P25 codes")
hv = [r for r in rows if rows[r]["p24_mensajes_mes"] in ("21-50", "Más de 50")]
print(len(hv), ids(hv))
print(Counter(k for r in hv for k in codes[r]["c"]).most_common())
lv = [r for r in rows if rows[r]["p24_mensajes_mes"] in ("Ninguno", "1-5")]
print("low volume", len(lv), Counter(k for r in lv for k in codes[r]["c"]).most_common())

section("AI P20 x P21")
print(Counter(r["p20_usa_ia"] for r in rows.values()))
print(Counter(r["p21_mensajes_ia"] for r in rows.values()))
t = defaultdict(Counter)
for r in rows.values():
    t[r["p20_usa_ia"]][r["p21_mensajes_ia"]] += 1
for k, v in t.items():
    print(" ", k, dict(v))
print("P21 x P24:")
t = defaultdict(Counter)
for r in rows.values():
    t[r["p24_mensajes_mes"]][r["p21_mensajes_ia"]] += 1
for k in P24:
    print(" ", k, dict(t[k]))
print("P20 x seniority / age:")
for key in ["seniority", "edad_rango"]:
    t = defaultdict(Counter)
    for r in rows.values():
        t[r[key]][r["p20_usa_ia"]] += 1
    for k, v in sorted(t.items()):
        print("  ", k, dict(v))

section("P20b regex: uses and refusals")
USES = {
    "cv_cartas": r"\bCV\b|curr[ií]cul|cartas?\b|carta de|cover|extracto",
    "idioma_traduccion": r"traduc|espa[ñn]ol|castellano|ingl[eé]s|alem[aá]n|franc[eé]s|catal[àa]|portugu|my spanish|subjuntivo|neerland|voseo|suene (más )?de aquí|formato de aquí",
    "entrevistas": r"entrevist|interview|pruebas? t[eé]cnic|negociaci",
    "investigar": r"investig|resum|listas? de|research|mirar qui[eé]n",
    "contenido_posts": r"\bposts?\b|instagram|hilos|contenido|web\b|ofertas?\b de|descripciones",
    "mensajes_personas": r"mensaje|correo|email|mail|DMs?|escrib",
    "trabajo_diario": r"en el (curro|trabajo|laburo)|para currar|a diario|informes",
}
REFUSE = r"se nota|se notar|suena|sonar|no (era|parec[ií]a|sonaba) (yo|a m[ií])|robot|reescrib|rehíce|lo borr|no lo mand|lo tir|a mano|escribo yo|los escribo yo|prefiero (hacerlo|que)|no me reconozco|pomposa|pomposo|relamido|folleto|rimbombante|pelota|falso|no me fío|no me f[ií]o|invent|no exist"
for k, rx in USES.items():
    hit = [r for r in rows if re.search(rx, rows[r]["p20_detalle"] or "", re.I)]
    print(f"{k}: {len(hit)} | {ids(hit)}")
hit = [r for r in rows if re.search(REFUSE, rows[r]["p20_detalle"] or "", re.I)]
print(f"refuse/rewrite/distrust: {len(hit)} | {ids(hit)}")
inv = [r for r in rows if re.search(r"invent|no exist|no se los cree|no se la cree|norma que no", rows[r]["p20_detalle"] or "", re.I)]
print(f"hallucination: {len(inv)} | {ids(inv)}")
threat = [r for r in rows if re.search(r"quitando|quitar|competencia|bajando las tarifas|va a (acabar|hacer)|se lo va a comer|quedar poco|por dos mangos|me está|me revienta|me da (bastante )?rabia|amenaza", (rows[r]["p20_detalle"] or ""), re.I)]
print(f"job threat mention: {len(threat)} | {ids(threat)}")
empty20 = [r for r in rows if not (rows[r]["p20_detalle"] or "").strip()]
print("empty P20b:", len(empty20))

section("P21b regex: signals and reactions")
SIG = {
    "halago_generico": r"impresion|impressive|trayectoria|incre[ií]ble|encant|me ha llamado|inspirador|visionari|felicit|enhorabuena|loved your|elogi|piropo|alab|gran aporte|great insights|fascinating|interesante reflexi|bonit|prestigios|flattering|apasionad|apasiona|thrilled",
    "nombre_mal": r"nombre (mal|de otr)|mal (escrito|puesto)|cambi[oó] (hasta )?el nombre|otro nombre|nombre del (restaurante|estudio|concesionario)|spelled wrong|\[nombre\]|accent|otra editorial|otro fondo|otra empresa|otra startup|ni cambia",
    "no_encaja_perfil": r"nada que ver|no toco|no tiene nada|cuando yo|que no es la m[ií]a|no han le[ií]do|sin haber mirado|ni se han fijado|palabras clave|por palabras|porque pone|lo mismo que ya|no es lo que busco|cuando llevo|nunca he escrito|no lo es|seniors?\b|otro motor|de otra persona|no saben ni qu[eé] hago|en vez del m[ií]o",
    "plantilla_calco": r"plantilla|calcad|copia y pega|copia-pega|mismo (texto|mensaje|molde|párrafo|arranque|tono)|misma (frase|carta|plantilla|estructura|felicitación|oferta)|todos iguales|todas iguales|todos igual|igualitas|clavad|template|sequence|en masa|de manual|estructura|mil m[eé]dicos|doscientos|para cualquiera|cualquiera",
    "formula_apertura": r"espero que (est|este)|hope|encuentre bien|estimad|querida|reto apasionante|oportunidad (única|increíble)|tu perfil encaja|encajas perfectamente|justo lo que buscamos",
    "emojis_formato": r"emoji|exclamaci|tres puntos|tres p[aá]rrafos|larg[uí]simo|perfect[ao]s? y vac|pulidos y muy vac|impecable|calcos del ingl|puntuaci",
    "venta_detras": r"vend|curso|demo|m[aá]ster|formaci|leads?|software|proveedor|agencia",
}
REACT_IGN = r"papelera|borr|archiv|ignor|ni (los |las )?(abro|contest|leo)|no (los |las |les )?(contest|respond|abro|hago caso)|paso\b|pasa?mos|en visto|en leído|sin leer|al cajón|van fuera|, fuera\b|sin contestar|ni respond|siguiente|bandeja|pila de abajo|no paso del|ni contest|straight to|delete|don.t bother|limpieza|diagonal"
REACT_OK = r"contesto igual|si el fondo|si encaja|me da (bastante )?igual|el envoltorio|aun así|igual,|les doy una oportunidad|llamo igual|lo miro igual|les contesto igual|if.*real buyer|si traen|si veo|si la herramienta me interesa|si el tema me interesa|si el puesto|por si acaso|les respondo|contesto con|no descarto"
for k, rx in SIG.items():
    hit = [r for r in rows if re.search(rx, rows[r]["p21_detalle"] or "", re.I)]
    print(f"{k}: {len(hit)} | {ids(hit)}")
ig = [r for r in rows if re.search(REACT_IGN, rows[r]["p21_detalle"] or "", re.I)]
ok = [r for r in rows if re.search(REACT_OK, rows[r]["p21_detalle"] or "", re.I)]
print(f"ignore/delete: {len(ig)} | {ids(ig)}")
print(f"answers if substance fits: {len(ok)} | {ids(ok)}")
print(f"both: {ids(set(ig) & set(ok))}")
empty21 = [r for r in rows if not (rows[r]["p21_detalle"] or "").strip()]
print("empty P21b:", len(empty21))

section("Tension")
users = [r for r in rows if rows[r]["p20_usa_ia"] in ("Sí, de vez en cuando", "Sí, casi siempre")]
tried = [r for r in rows if rows[r]["p20_usa_ia"] != "No"]
recv = [r for r in rows if rows[r]["p21_mensajes_ia"] in ("A menudo", "Casi todos los que recibo")]
print("use (vez/siempre):", len(users), "| tried or more:", len(tried), "| receive often/almost all:", len(recv))
both = sorted(set(users) & set(recv))
print("use AND receive often:", len(both), ids(both))
both_ig = sorted(set(users) & set(ig))
print("use AND ignore/delete AI-like msgs:", len(both_ig), ids(both_ig))
tried_ig = sorted(set(tried) & set(ig))
print("tried-or-more AND ignore/delete:", len(tried_ig))
msg_self = [r for r in rows if re.search(r"(mensajes?|escrib|correos?).{0,60}(los escribo yo|escribo yo|a mano|a mi manera|m[aá]s m[ií]o|que suene a m[ií]|prefiero hacerlo yo|prefiero que|no la uso|no, que|no la dejo|no,? me da|se notar|se nota|suenan a robot|me daría|reescrib)|para escribir (a (la )?gente|a nadie|a alguien)[^.]{0,30}no|ni para escribir|para escribir no|escribir a gente (poco|no)", rows[r]["p20_detalle"] or "", re.I)]
print("explicitly keep person-to-person messages human / rewrite:", len(msg_self), ids(msg_self))
print("  of them users(vez/siempre):", len(set(msg_self) & set(users)))

section("Offer side P22 / P23 / P24 / P14")
opts = Counter()
for r in rows.values():
    for o in (r["p22_puede_ayudar"] or "").split(";"):
        o = o.strip()
        if o:
            opts[o] += 1
print(opts.most_common())
beyond = [r for r in rows if len([o for o in rows[r]["p22_puede_ayudar"].split(";") if o.strip()]) >= 2]
print("offer >=2 kinds of help:", len(beyond))
intro = [r for r in rows if "Presentar a gente de mi red" in rows[r]["p22_puede_ayudar"]]
lowmsg = [r for r in rows if rows[r]["p24_mensajes_mes"] in ("Ninguno", "1-5")]
print("offer intros:", len(intro), "| of them receive <=5 msgs:", len(set(intro) & set(lowmsg)))
prep = [r for r in rows if "Preparar entrevistas" in rows[r]["p22_puede_ayudar"]]
print("offer interview prep:", len(prep), "| <=5 msgs:", len(set(prep) & set(lowmsg)), ids(set(prep) & set(lowmsg)))
cv = [r for r in rows if "Revisar CV" in rows[r]["p22_puede_ayudar"]]
print("offer CV review:", len(cv), "| <=5 msgs:", len(set(cv) & set(lowmsg)))
work = [r for r in rows if "Dar trabajo" in rows[r]["p22_puede_ayudar"]]
print("give work:", len(work), ids(work), "| <=5 msgs:", ids(set(work) & set(lowmsg)))
inv = [r for r in rows if "Invertir" in rows[r]["p22_puede_ayudar"]]
print("invest:", len(inv), ids(inv))
print("P23:", Counter(r["p23_contratando"] for r in rows.values()))
hiring = [r for r in rows if rows[r]["p23_contratando"].startswith("Sí")]
print("hiring now/6m:", len(hiring), ids(hiring))
print("  hiring & <=5 msgs:", ids(set(hiring) & set(lowmsg)))
print("P14:", Counter(r["p14_satisfaccion_red"] for r in rows.values()))
unsat = [r for r in rows if int(rows[r]["p14_satisfaccion_red"]) <= 2]
print("P14<=2:", len(unsat), "| P14<=2 & <=5 msgs:", len(set(unsat) & set(lowmsg)))
print("idle mentors (P24<=5):", len(lowmsg), "| idle & P14<=2:", len(set(lowmsg) & set(unsat)))
print("P24 x seniority:")
t = defaultdict(Counter)
for r in rows.values():
    t[r["seniority"]][r["p24_mensajes_mes"]] += 1
for k in SEN:
    print("  ", k, " ".join(f"{p}={t[k][p]}" for p in P24))
print("P10 Encontrar mentor/a:", len([r for r in rows if "Encontrar mentor" in rows[r]["p10_objetivos"]]))
print("P10 Preparar entrevistas dentro:", len([r for r in rows if "Preparar entrevistas" in rows[r]["p10_objetivos"]]))
print("P19 Si:", len([r for r in rows if rows[r]["p19_acepta_entrevista"] == "Sí"]))
for cat in sorted(byp):
    print(f"  P19=Si in {cat}:", ids([r for r in byp[cat] if rows[r]['p19_acepta_entrevista'] == 'Sí']))
