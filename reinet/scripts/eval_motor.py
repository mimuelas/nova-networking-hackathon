"""ReiNet · evaluación del orden de la gente de fuera. Sin red y sin modelo: casos escritos a mano, el código decide.

    python -I reinet/scripts/eval_motor.py

Cada caso es un resultado de buscador inventado (ninguna persona real) con su etiqueta: "bueno" debe salir, y
"ruido", "pais" (perfil de otro país), "rol" (estudiante o buscando trabajo) y "duplicado" no deben salir.
Mide tres cosas: precisión de los 3 primeros, cuántos de los que sobran se quitan, y si cada motivo lleva su fuente.
Son pocos casos y los ha etiquetado el equipo: sirve para no empeorar al tocar el orden, no para presumir de cifra.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "motor"))
import fuera  # noqa: E402
import sala   # noqa: E402

L = "https://{h}.linkedin.com/in/{s}"
CASOS = [  # (etiqueta, host, slug, título, extracto)
    ("bueno", "es", "caso-01", "Marta Lopez Vera - CEO en una academia online", "Fundadora. Cursos para creadores y marketing digital. Madrid."),
    ("bueno", "es", "caso-02", "Jorge Sanz Rubio - Founder at an ecommerce brand", "Founder. Paid media and growth for online stores. Madrid, Spain."),
    ("bueno", "www", "caso-03", "Elena Ruiz Cano - Head of Marketing en una fintech", "Marketing y agentes de IA para captación. Madrid."),
    ("bueno", "es", "caso-04", "Pablo Gil Marin - Director de ciberseguridad", "Seguridad para tiendas online. Madrid."),
    ("bueno", "es", "caso-05", "Nuria Vega Soler - Fundadora de una agencia de creadores", "Creator economy, infoproductos y lanzamientos."),
    ("bueno", "www", "caso-06", "Raul Pena Ortiz - CEO & Co-Founder", "AI agents for sales teams. Based in Madrid."),
    ("rol", "es", "caso-07", "Lucia Mora Diaz - Estudiante de marketing", "Open to work. Busco prácticas en Madrid."),
    ("rol", "es", "caso-08", "Ivan Rey Pardo - Marketing intern", "Seeking opportunities in growth. Madrid."),
    ("rol", "www", "caso-09", "Sara Leon Gallego - Founder (en busca de empleo)", "Becaria de marketing. Madrid."),
    ("pais", "mx", "caso-10", "Diego Luna Rios - CEO en una agencia de marketing", "Marketing y agentes de IA. Ciudad de México."),
    ("pais", "ar", "caso-11", "Carla Paz Sosa - Founder", "Creators y marketing. Buenos Aires."),
    ("pais", "uk", "caso-12", "Tom Hale Reed - Head of Growth", "Marketing for creators. London."),
    ("ruido", "es", "caso-13", "Andres Cruz Vidal - Agente inmobiliario", "Real estate agent. Pisos en Madrid."),
    ("ruido", "es", "caso-14", "Olga Nieto Ramos - Profesora de yoga", "Clases en Madrid centro."),
    ("ruido", "www", "caso-15", "Hugo Marin Lara - Conductor", "Transporte de mercancías. Madrid."),
    ("ruido", "es", "caso-16", "Ines Madrid Costa - Enfermera", "Hospital público."),
    ("duplicado", "www", "caso-01", "Marta Lopez Vera - CEO en una academia online", "Fundadora. Cursos para creadores y marketing digital. Madrid."),
    ("ruido", "es", "empresa", "Academia Ejemplo", "Página de empresa, no de persona."),
]


def main():
    S = sala.Sala()
    quien = next(k for k, v in S.by.items() if "marketing" in (S.persona(v)["sala"].get("sectores") or []))
    filas = [{"titulo": t + " | LinkedIn", "extracto": e, "url": L.format(h=h, s=s)} for _, h, s, t, e in CASOS]
    r = fuera.buscar(S, quien, "vender", limite=20, ciudad="Madrid", fetch=lambda q, n: filas)
    etiqueta = {s: et for et, _, s, _, _ in CASOS if et != "duplicado"}
    salen = [g["url"].rstrip("/").rsplit("/", 1)[-1] for g in r["gente"]]
    buenos = [s for s, et in etiqueta.items() if et == "bueno"]
    sobran = [s for s, et in etiqueta.items() if et != "bueno"]
    top3 = salen[:3]
    motivos = [m for g in r["gente"] for m in g["motivos"]]
    res = {
        "casos": len(CASOS), "salen": len(salen),
        "precision_3": round(sum(etiqueta[s] == "bueno" for s in top3) / max(1, len(top3)), 2),
        "precision_total": round(sum(etiqueta[s] == "bueno" for s in salen) / max(1, len(salen)), 2),
        "recall_buenos": round(sum(s in salen for s in buenos) / len(buenos), 2),
        "descartes_acertados": round(sum(s not in salen for s in sobran) / len(sobran), 2),
        "duplicados": len(salen) - len(set(salen)),
        "motivos_con_fuente": round(sum(bool(m.get("fuente")) for m in motivos) / max(1, len(motivos)), 2),
    }
    for k, v in res.items():
        print(f"{k:22} {v}")
    fallos = [(s, etiqueta[s]) for s in salen if etiqueta[s] != "bueno"] + [(s, "bueno que no sale") for s in buenos if s not in salen]
    for s, et in fallos:
        print("  fallo:", s, "->", et)
    return res


if __name__ == "__main__":
    main()
