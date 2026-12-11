"""P13 (what they tried) pattern-assisted grouping, plus segment payment stats for concepts."""
import json
import re
import sys
from collections import Counter

rows = {r["id"]: r for r in json.load(open(sys.argv[1], encoding="utf-8-sig"))}
codes = {}
for line in open(sys.argv[2], encoding="utf-8"):
    if line.startswith("R"):
        rid, p, s, c = line.strip().split(";")
        codes[rid] = (p, s)

CATS = {
    "linkedin_premium": r"premium",
    "open_to_work": r"open to work|abierto a trabajar|disponible|lo de abierto|'open to work'",
    "linkedin_publicar": r"publi(co|qu[eé]|car)|posts?\b|comentar|hilos|notas de tesis|escribo de vez",
    "mensajes_frio": r"mensajes?|escrib[íi]|escribo|escribir a|correos? en fr[íi]o|cold|mail(ing)?\b|mand[eé] (el deck|mensaje)|correos",
    "candidaturas_cv": r"\bCVs?\b|curr[íi]cul|candidatur|portfolio a|portafolio a|aplicar|ofertas en portales|portales",
    "eventos_meetups": r"evento|meetup|afterwork|jornada|desayuno|charla|quedada|cl[íi]nics|trobades|encuentro|cenas|foro|pases de cortos|festivales",
    "ferias_congresos": r"feria|congreso|fira|stand",
    "mentoring_programas": r"mentor",
    "plataformas_pago_agencias": r"plataforma|agencia de exportaci|pagu[eé]|pagué|membership|club de|publicidad",
    "cursos_formacion": r"curso|m[aá]ster|certificaci|clases",
    "aceleradoras": r"acelera|demo day|pitch",
    "instagram_redes": r"instagram|reels|x\b|behance|facebook",
    "web_propia": r"\bweb\b",
    "asociaciones_colegio": r"asociaci|colegio|c[aá]mara",
    "coworking": r"coworking",
    "excompaneros_referidos": r"excompa|ex compa|antig(u|ü)os? compa|compañera del máster|referid|recomend|boca a boca|me present|presentaciones de otros|presente|conocido|amig",
}
for k, rx in CATS.items():
    hit = [r for r in rows if re.search(rx, rows[r]["p13_que_has_probado"] or "", re.I)]
    print(f"{k}: {len(hit)} | {', '.join(hit)}")
print("empty P13:", sum(1 for r in rows.values() if not (r["p13_que_has_probado"] or "").strip()))

print("\n--- cold message numbers")
for rid in ["R003", "R011", "R017", "R020", "R026", "R038", "R051", "R054", "R058", "R081", "R092", "R095", "R106",
            "R125", "R126", "R132", "R137", "R151", "R154", "R161", "R165", "R167", "R179", "R182", "R184", "R186",
            "R188", "R195", "R196", "R007", "R036", "R104", "R062"]:
    print(rid, "|", rows[rid]["p13_que_has_probado"])

PAYS = {"No": "No", "Sí, hasta 10 €/mes": "<=10", "Sí, entre 10 y 30 €/mes": "10-30",
        "Sí, más de 30 €/mes": ">30", "Solo si lo paga mi empresa": "Empresa"}


def seg(name, ids):
    ids = sorted(set(ids))
    c = Counter(PAYS[rows[r]["p18_pagaria"]] for r in ids)
    paid = c["<=10"] + c["10-30"] + c[">30"]
    print(f"\n{name}: n={len(ids)} paid={paid} ge10={c['10-30'] + c['>30']} empresa={c['Empresa']} {dict(c)}")
    print("  P19=Si:", ", ".join(r for r in ids if rows[r]["p19_acepta_entrevista"] == "Sí"))
    return ids


seg("W primary+secondary", [r for r, (p, s) in codes.items() if "W" in (p, s)])
seg("Founders (P1)", [r for r in rows if rows[r]["p01_situacion_laboral"] == "Fundador/a o socio/a"])
seg("Founders+freelance in W/E", [r for r, (p, s) in codes.items() if p in "WE" and rows[r]["p01_situacion_laboral"] in ("Fundador/a o socio/a", "Autónomo/a o freelance")])
seg("Job changers (empleado buscando cambio) in W/I/B", [r for r, (p, s) in codes.items() if p in "WIB" and rows[r]["p01_situacion_laboral"] == "Empleado/a y buscando cambio"])
seg("I or B primary/secondary", [r for r, (p, s) in codes.items() if p in "IB" or s in ("I", "B")])
seg("P10 interview with insider", [r for r in rows if "Preparar entrevistas" in rows[r]["p10_objetivos"]])
seg("P10 mentor", [r for r in rows if "Encontrar mentor" in rows[r]["p10_objetivos"]])
seg("N primary+secondary", [r for r, (p, s) in codes.items() if "N" in (p, s)])
seg("Recruiters/TA (rol)", [r for r in rows if re.search(r"recruit|selecci|talent|headhunt|sourcer", rows[r]["rol_actual"], re.I)])
seg("Hiring now/6m (P23)", [r for r in rows if rows[r]["p23_contratando"].startswith("Sí")])
seg("P/peers", [r for r, (p, s) in codes.items() if "P" in (p, s)])
seg("E radar", [r for r, (p, s) in codes.items() if "E" in (p, s)])
for r in sorted(rows):
    if re.search(r"recruit|selecci|talent|headhunt|sourcer", rows[r]["rol_actual"], re.I):
        print("  recruiter", r, rows[r]["rol_actual"], "|", PAYS[rows[r]["p18_pagaria"]], "| P24", rows[r]["p24_mensajes_mes"])
