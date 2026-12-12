"""Arranca ReiNet: regenera los datos, detecta la IP de la red local y sirve la web.
Uso: python -I reinet/scripts/serve.py            (red local, para escanear el QR con el móvil)
     python -I reinet/scripts/serve.py --local    (solo este ordenador)
"""
import functools
import http.server
import json
import socket
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / "web"
PORT = 8766
local = "--local" in sys.argv

subprocess.run([sys.executable, "-I", str(ROOT / "scripts" / "build.py")], check=True)

ip = "127.0.0.1"
if not local:
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("10.255.255.255", 1))   # no envía nada: solo elige la interfaz de salida
        ip = s.getsockname()[0]
        s.close()
    except OSError:
        pass
url = f"http://{ip}:{PORT}/"
(WEB / "config.js").write_text("window.REINET_URL = " + json.dumps(url) + ";\n", encoding="utf-8")

bind = "127.0.0.1" if local else "0.0.0.0"
Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(WEB))
print(f"ReiNet en {url}  (escuchando en {bind}:{PORT}; Ctrl+C para parar)")
http.server.ThreadingHTTPServer((bind, PORT), Handler).serve_forever()
