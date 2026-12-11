"""Pattern-assisted grouping of P22b mentoring topics (multi-label), printed for manual review."""
import json
import re
import sys
from collections import Counter

rows = json.load(open(sys.argv[1], encoding="utf-8-sig"))
CATS = [
    ("migracion_homologar_fuera", r"homolog|extranjer|viniendo de (Latinoam|Colombia|Argentina|Sudam|Centroam|Ucrania)|desde España|fuera de España|Londres|Holanda|Reino Unido|EE\. ?UU|Estados Unidos|alemana|Asia|Oriente|Centroam|volver a (Madrid|tu ciudad)|volver antes|papeles|residencia|llegando de|otro país|abroad|from Spain|remoto desde|a trabajar|recién llegado|de fuera|Latinoam|Brasil|migrante|Europa"),
    ("cambio_carrera", r"pasar de|pasar del|saltar|reciclar|reconver|reinvent|cambiar de|viniendo de|sin venir de|sin carrera|sin t[ií]tulo|sin estudios|sin saber|sin escuela|sin el curr[ií]culum|after|switching|moving from|into UX|de periodista|de mozo|de dependiente|desde la ense|empezando de|pasados los"),
    ("emprender_autonomo", r"montar|abrir|emprend|autónom|freelanc|propi[ao]|startup|despacho|cartera|clientes|negocio|estudio indie|semilla|rentable|franquicia|cerrar|winding|primeros encargos|sacar adelante"),
    ("entrar_primer_empleo_oposicion", r"prácticas|primer|becari|beca|oposici|bolsa|interin|empezar|entrar en|conseguir (las|una|trabajo)|recién|salir de la academia|después del doctorado|postdoc"),
    ("oficio_tecnico", r"BIM|algoritm|accesibilidad|cuadros de mando|datos|LBO|SAP|normativa|regulatori|certificaci|procesos|planta|invernadero|mejora|inyección|aerogener|ensayos|refino|patronaje|museograf|sonoriz|ilumin|fotograf|guisos|parrilla|nóminas|aduanas|despachos de aduanas|ML|equipos de|customer success|captación|ofertas|CV de|role play|localizaci|tarifa|precio|presupuesto|fondos europeos|prensa|exportar|distribuidores|feria|talleres|recaudar|plan financiero|venta|vender|derivaciones|juicio|cocina|carnes|negociar|contratos|redes|portfolio|dron|validar|calidad|inspecci|guardias|guiding|grupo|embarque|SDR|BDR|EMEA|IA generativa|comunicación interna|identidad|packaging|estampar|ilustración|infantil|accesib"),
    ("mujer_minoria_conciliacion", r"mujer|única|crí[oa]s|niños|maternidad|hijos|quemar|tomen en serio|te hagan caso|te respeten|intérprete"),
]
cnt = Counter()
for r in rows:
    t = r["p22_tema_mentoria"] or ""
    labs = [n for n, rx in CATS if re.search(rx, t, re.I)]
    for l in labs:
        cnt[l] += 1
    print(r["id"], "|", ",".join(labs) or "-", "|", t)
print(cnt)
