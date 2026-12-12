"""Exporta lo que el motor sabe de más sobre cada persona de la sala, listo para fundir en una base de datos.

    python -I scripts/exportar_enriquecimiento.py        ->  data/export/enriquecimiento_sala.json

Por persona: la empresa según Nova, hechos nuevos en el formato {text, source} de la ficha de la app, las vacantes abiertas
de su empresa, quién de la sala encaja en ellas y las vacantes y proyectos que encajan con lo que hace o busca.
No llama a ninguna red: sale de data/. Se cruza con otra base por `nombre` (los ids S-… son de este motor).
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "motor"))
import oportunidades  # noqa: E402
import sala  # noqa: E402



def main():
    S, O = sala.Sala(), oportunidades.Oportunidades()
    out = []
    for k, b in S.by.items():
        emp = S.empresa(b)
        facts, vac_emp = [], []
        if emp and not emp.get("pasado"):
            bits = [x for x in (emp.get("ronda"), (emp.get("tamano") or "").replace("employees", "personas"),
                                f"fundada en {emp['fundada']}" if emp.get("fundada") else None) if x]
            facts.append({"text": f"Empresa según Nova: {' · '.join([emp['nombre']] + bits)}", "source": "Nova Recruiter"})
            vac_emp = O.vacantes_de(emp["nombre"])
            if vac_emp:
                facts.append({"text": f"{emp['nombre']} tiene {len(vac_emp)} vacantes abiertas", "source": vac_emp[0]["fuente"]})
            elif any(e["empresa"] == emp["nombre"] for e in O.sin_vacantes()):
                facts.append({"text": f"{emp['nombre']} no tiene vacantes abiertas ahora", "source": next(e["fuente"] for e in O.sin_vacantes() if e["empresa"] == emp["nombre"])})
        tr = S.nova.trayectoria(k)
        if tr:
            facts.append({"text": "Trayectoria: " + " · ".join(tr), "source": "Nova Recruiter"})
        texto = " ".join([S.t(b, "titular") or ""] + [S.t(b, "busca", x) or x for x in (b.get("busca") or [])])
        op = O.para(texto, 3, empresa_propia=(emp or {}).get("nombre")) if not S.es_jurado(b) else {"vacantes": [], "proyectos": []}
        out.append({"id": k, "nombre": b["nombre"], "jurado": S.es_jurado(b), "empresa": (emp or {}).get("nombre"), "facts": facts,
                    "vacantes_de_su_empresa": [{x: v.get(x) for x in ("titulo", "lugar", "modo", "url")} for v in vac_emp],
                    "encajan_en_sus_vacantes": O.candidatos(S, k), "vacantes_para_el": op["vacantes"], "proyectos_para_el": op["proyectos"]})
    doc = {"consultado": O.consultado(), "fuentes": ["Nova Recruiter (empresas y trayectoria)", "páginas públicas de empleo", "Shakers (proyectos abiertos)"],
           "nota": "Foto con fecha, no en vivo. El cruce es por familia de rol y va explicado en por_que o motivo; no hay puntuaciones. "
                   "Los proyectos de Shakers son de uso interno de la demo.",
           "mercado": O.mercado(), "empresas_sin_vacantes": O.sin_vacantes(), "personas": out}
    dst = ROOT / "data" / "export" / "enriquecimiento_sala.json"
    dst.parent.mkdir(parents=True, exist_ok=True)
    dst.write_text(json.dumps(doc, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    con = [p for p in out if p["facts"]]
    print(f"{dst.relative_to(ROOT)} · {len(out)} personas · {len(con)} con hechos nuevos · {sum(1 for p in out if p['empresa'])} con empresa de Nova · "
          f"{sum(1 for p in out if p['encajan_en_sus_vacantes'])} con gente de la sala para sus vacantes · "
          f"{sum(1 for p in out if p['vacantes_para_el'])} con vacantes que les encajan")


if __name__ == "__main__":
    main()
