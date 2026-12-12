import sys, json, os, re
sys.stdout.reconfigure(encoding="utf-8")
R = json.load(open(os.path.join(sys.argv[1], "respuestas.json"), encoding="utf-8"))
pats = {
 "estafa/fraude/phishing/malware/suplantar/engaño": r"estafa|fraud|phishing|malware|suplant|engañ|scam|\btimo\b|timad",
 "verificar/comprobar/identidad/autentico": r"verific|comprob|identidad|auténtic|autentic|legítim|legitim",
 "bot(s)": r"\bbots?\b",
 "confianza/fiar/desconfiar": r"confian|\bfiar|\bfío\b|desconf|fiable",
 "quién es / quién está detrás / serio": r"qui[eé]n es\b|qui[eé]n est[aá] detr[aá]s|no sé qui[eé]n|es serio|sea serio",
 "presentado por alguien": r"present[eaó]|de parte de|recomiend|recomend|referid",
}
for name, p in pats.items():
    rx = re.compile(p, re.I)
    print("\n==", name)
    for k in ("p25_que_te_hace_contestar","p17_herramienta_ideal","p12_mayor_frustracion","p21_detalle","p20_detalle","p08_problemas_comunidades","p13_que_has_probado","p09_reto_profesional"):
        hits = [r for r in R if rx.search(r.get(k) or "")]
        print(f"{k}: {len(hits)} de 200", [r["id"] for r in hits] if len(hits) <= 40 else "")
    if name.startswith(("estafa","verific","bot")):
        for r in R:
            for k in ("p08_problemas_comunidades","p13_que_has_probado","p20_detalle","p09_reto_profesional","p21_detalle","p25_que_te_hace_contestar","p17_herramienta_ideal","p12_mayor_frustracion"):
                if rx.search(r.get(k) or ""):
                    print("  ", r["id"], k, "|", r[k][:260])
# recruiters en p21_detalle
rx = re.compile(r"recruit|headhunt|selecci|oferta", re.I)
h = [r for r in R if rx.search(r.get("p21_detalle") or "")]
print("\np21_detalle con recruiter/headhunter/seleccion/oferta:", len(h))
d = [r for r in h if r["p01_situacion_laboral"]=="Empleado/a y buscando cambio"]
print("de ellos diana:", len(d))
for r in h[:60]:
    print("  ", r["id"], "|", r["p21_detalle"][:230])
for i in ("R185","R149","R140","R026","R164","R135"):
    r = next(x for x in R if x["id"]==i)
    print(i, "| P25:", r["p25_que_te_hace_contestar"], "| P21b:", r.get("p21_detalle"))
