"""Extract solution/message/AI fields from the survey into a compact text file."""
import json
import sys

FIELDS = [
    ("edad", "edad_rango"), ("area", "area"), ("rol", "rol_actual"),
    ("sen", "seniority"), ("emp", "tipo_empresa"), ("P1", "p01_situacion_laboral"),
    ("P10", "p10_objetivos"), ("P12", "p12_mayor_frustracion"),
    ("P13", "p13_que_has_probado"), ("P14", "p14_satisfaccion_red"),
    ("P17", "p17_herramienta_ideal"), ("P18", "p18_pagaria"),
    ("P19", "p19_acepta_entrevista"), ("P20", "p20_usa_ia"),
    ("P20b", "p20_detalle"), ("P21", "p21_mensajes_ia"), ("P21b", "p21_detalle"),
    ("P22", "p22_puede_ayudar"), ("P22b", "p22_tema_mentoria"),
    ("P23", "p23_contratando"), ("P24", "p24_mensajes_mes"),
    ("P25", "p25_que_te_hace_contestar"),
]


def main(src, dst):
    with open(src, encoding="utf-8-sig") as f:
        rows = json.load(f)
    with open(dst, "w", encoding="utf-8") as out:
        for r in rows:
            head = " | ".join(str(r.get(k, "")) for _, k in FIELDS[:6])
            out.write(f"## {r['id']} | {head}\n")
            for label, key in FIELDS[6:]:
                v = r.get(key, "")
                v = "" if v is None else str(v).replace("\n", " ").strip()
                out.write(f"{label}: {v}\n")
            out.write("\n")
    print(len(rows), "rows written")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
