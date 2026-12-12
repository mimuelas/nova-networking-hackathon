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

def ip_de_red():
    """IP de este ordenador en la wifi. connect() en UDP no envía nada: solo elige la interfaz de salida."""
    for destino in ("8.8.8.8", "10.255.255.255"):
        try:
            with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
                s.connect((destino, 1))
                cand = s.getsockname()[0]
            if not cand.startswith(("127.", "169.254.", "0.")):
                return cand
        except OSError:
            continue
    return None

ip = "127.0.0.1"
if not local:
    ip = ip_de_red() or ip
    if ip == "127.0.0.1":
        print("Aviso: no encuentro la IP de la red; el QR solo servirá en este ordenador.")
url = f"http://{ip}:{PORT}/"
(WEB / "config.js").write_text("window.REINET_URL = " + json.dumps(url) + ";\n", encoding="utf-8")

bind = "127.0.0.1" if local else "0.0.0.0"
class SinCache(http.server.SimpleHTTPRequestHandler):
    """Sin caché: config.js cambia de IP según la red y el móvil no debe quedarse con una vieja."""
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

Handler = functools.partial(SinCache, directory=str(WEB))
print(f"ReiNet en {url}  (escuchando en {bind}:{PORT}; Ctrl+C para parar)")
if not local:
    print(f"Desde el móvil, en la misma wifi: {url}  (si no abre, permite Python en el firewall de Windows)")
http.server.ThreadingHTTPServer((bind, PORT), Handler).serve_forever()
