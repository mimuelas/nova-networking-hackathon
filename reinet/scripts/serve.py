"""Arranca ReiNet: regenera los datos, detecta la IP de la red local y sirve la web.
Uso: python -I reinet/scripts/serve.py            (red local, para escanear el QR con el móvil)
     python -I reinet/scripts/serve.py --local    (solo este ordenador)
     python -I reinet/scripts/serve.py --local --publico   (solo /api y con token: para un túnel o detrás de otra app)
"""
import hmac
import os
import functools
import http.server
import json
import socket
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "motor"))
WEB = ROOT / "web"
PORT = int(sys.argv[sys.argv.index("--port") + 1]) if "--port" in sys.argv else 8766
local = "--local" in sys.argv
publico = "--publico" in sys.argv  # solo /api y todo con token: para un túnel o un servidor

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
import api  # noqa: E402  (después del build: carga los mismos datos que la web)

import fuera  # noqa: E402
fuera.cargar_env()
CORS = os.environ.get("REINET_CORS_ORIGIN", "").rstrip("/")
TOKEN = os.environ.get("REINET_MCP_TOKEN")
if publico and not (TOKEN and len(TOKEN) >= 24):
    sys.exit("--publico necesita REINET_MCP_TOKEN en reinet/.env, de 24 caracteres o más. Sin token no arranca.")


class SinCache(http.server.SimpleHTTPRequestHandler):
    """Web estática sin caché + /api/*: la web llama a las mismas herramientas que el MCP."""
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        o = self.headers.get("Origin") or ""
        if o.startswith(("http://localhost", "http://127.0.0.1")) or (CORS and o == CORS):  # el front, si vive en otro dominio
            self.send_header("Access-Control-Allow-Origin", o)
            self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            self.send_header("Vary", "Origin")
        super().end_headers()

    def log_message(self, *a):
        pass

    def _json(self, code, body):
        data = json.dumps(body, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def _con_token(self):
        return bool(TOKEN) and hmac.compare_digest(self.headers.get("Authorization", ""), f"Bearer {TOKEN}")

    def do_GET(self):
        ruta = self.path.split("?")[0]
        if ruta == "/api/health":
            return self._json(200, {"ok": True, **api.stats()})
        if publico and not ruta.startswith("/api/"):
            return self._json(404, {"error": "API only"})  # en público no se sirve la web: data.js lleva gente real
        if publico and not self._con_token():
            return self._json(401, {"error": "Authorization: Bearer <token>"})
        if ruta == "/api/gente":
            return self._json(200, api.gente())
        if ruta.startswith("/api/"):
            return self._json(404, {"error": "No existe"})
        return super().do_GET()

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def do_POST(self):
        ruta = self.path.split("?")[0]
        n = int(self.headers.get("Content-Length") or 0)
        if n > 16384:
            return self._json(413, {"error": "Petición demasiado grande"})
        if publico and not self._con_token():
            return self._json(401, {"error": "Authorization: Bearer <token>"})
        try:
            body = json.loads(self.rfile.read(n) or b"{}")
            if ruta == "/api/tool":
                return self._json(200, api.tool(body.get("name"), body.get("arguments")))
            if ruta == "/api/vigia/ronda":
                reiniciar = bool(body.get("reiniciar"))
                if reiniciar and not local and not (TOKEN and hmac.compare_digest(self.headers.get("Authorization", ""), f"Bearer {TOKEN}")):
                    return self._json(403, {"error": "Reiniciar solo en --local o con Authorization: Bearer <REINET_MCP_TOKEN>"})
                return self._json(200, api.ronda(body.get("persona"), body.get("simular"), reiniciar))
            return self._json(404, {"error": "No existe"})
        except (ValueError, KeyError, TypeError) as e:  # error de uso: se explica; nunca una traza
            return self._json(400, {"error": str(e)})


import redactar  # noqa: E402
redactar.calentar()
Handler = functools.partial(SinCache, directory=str(WEB))
print(f"ReiNet en {url}  (escuchando en {bind}:{PORT}; Ctrl+C para parar)")
if not local:
    print(f"Desde el móvil, en la misma wifi: {url}  (si no abre, permite Python en el firewall de Windows)")
http.server.ThreadingHTTPServer((bind, PORT), Handler).serve_forever()
