"""ReiNet · una ronda del vigía. Es lo que ejecuta la tarea programada.

  python -I scripts/vigia.py --suscribir S-84e428d3 tu@correo.com [--objetivo socio]
  python -I scripts/vigia.py                 # una ronda: borradores en out/vigia/, no envía
  python -I scripts/vigia.py --enviar        # una ronda y envía por SMTP (SMTP_HOST… en el entorno)
  python -I scripts/vigia.py --simular 2     # demo: finge que las 2 primeras novedades acaban de aparecer
  python -I scripts/vigia.py --baja S-84e428d3

Programarlo (parece 24/7, pero solo despierta un momento cada vez):
  cron (Linux/macOS):  0 8 * * *  cd /ruta/reinet && python3 -I scripts/vigia.py --enviar
  Windows:             schtasks /create /tn ReiNetVigia /sc daily /st 08:00 /tr "python -I C:\\ruta\\reinet\\scripts\\vigia.py --enviar"
  En producción:       un Worker con cron trigger o un job programado que llama a la misma ronda.
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "motor"))
import motor  # noqa: E402
import sala  # noqa: E402
import social  # noqa: E402
import vigia  # noqa: E402


def main(argv):
    S = sala.Sala()
    V = vigia.Vigia(motor.Motor(), S, social.Social(S))
    arg = lambda f, d=None: argv[argv.index(f) + 1] if f in argv and len(argv) > argv.index(f) + 1 else d
    if "--suscribir" in argv:
        i = argv.index("--suscribir")
        out = V.suscribir(argv[i + 1], argv[i + 2], arg("--objetivo"), arg("--frecuencia", "daily"))
    elif "--baja" in argv:
        out = V.baja(arg("--baja"))
    else:
        out = V.ronda(enviar="--enviar" in argv, simular=int(arg("--simular", 0)))
    print(json.dumps(out, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main(sys.argv[1:])
