"""Shared plumbing for the Python functions in api/: loads Alex's engine (reinet/motor) and answers JSON.

Files starting with "_" are not routes. Each route is one file in api/ (Vercel serverless function):
  api/health.py   GET   which providers are connected
  api/tool.py     POST  {name, arguments} -> one engine tool (same catalog as the MCP)
  api/persona.py  POST  {nombre, pista?, linkedin?} -> live lookup of anyone, room or not

Keys come from the environment (Vercel) or from .env / reinet/.env (local). They are never returned.
"""
import hmac
import json
import os
import sys
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "reinet" / "motor"))

import fuera  # noqa: E402

fuera.cargar_env()


def engine():
    """Alex's reinet/motor/api.py, loaded by path: its name clashes with this api/ folder."""
    if "reinet_api" not in sys.modules:
        import importlib.util
        spec = importlib.util.spec_from_file_location("reinet_api", ROOT / "reinet" / "motor" / "api.py")
        mod = importlib.util.module_from_spec(spec)
        sys.modules["reinet_api"] = mod
        spec.loader.exec_module(mod)
    return sys.modules["reinet_api"]

MAX_BODY = 16384
# Tools that only read data shipped with the engine: open to anyone who can load the app.
LOCAL = {"personas", "feed", "reactivar", "conocer", "rutas", "eventos", "preparar_mensaje", "buscar_perfiles", "cifras",
         "sala_buscar", "sala_ficha", "sala_recomendaciones", "sala_oportunidades"}
# Tools that call a paid or rate-limited provider (search credits, the LinkedIn account, Claude): need a signed-in user.
EXTERNAL = {"buscar_fuera", "buscar_persona", "enriquecer_perfil", "fotos_perfil", "redactar_mensaje", "anuncios_marca", "leer_publicaciones"}
# vigia_* writes to disk and is not exposed here: a serverless function has no disk to keep.


def signed_in(headers):
    """True if the request carries a valid Supabase session, or if Supabase auth is not configured yet.

    The front sends `Authorization: Bearer <supabase access token>`; it is checked against Supabase itself.
    Other functions of this app may send the service role key instead (it never leaves the server).
    REINET_OPEN_API=1 switches the check off (local development only).
    """
    url, anon = os.environ.get("SUPABASE_URL"), os.environ.get("SUPABASE_ANON_KEY")
    if os.environ.get("REINET_OPEN_API") == "1" or not (url and anon):
        return True
    auth = headers.get("Authorization") or ""
    if not auth.startswith("Bearer "):
        return False
    service = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
    if service and hmac.compare_digest(auth, f"Bearer {service}"):
        return True  # server to server: another function of this app (the Telegram webhook has no user token)
    req = urllib.request.Request(url.rstrip("/") + "/auth/v1/user", headers={"Authorization": auth, "apikey": anon})
    try:
        with urllib.request.urlopen(req, timeout=8) as r:
            return r.status == 200
    except (urllib.error.URLError, TimeoutError):
        return False


class Json(BaseHTTPRequestHandler):
    """Base handler: subclasses implement get(self) or post(self, body) and return (status, dict)."""

    def log_message(self, *a):
        pass

    def _send(self, code, body):
        data = json.dumps(body, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def _run(self, fn, *args):
        try:
            self._send(*fn(*args))
        except (ValueError, KeyError, TypeError) as e:  # wrong use: explained, never a traceback
            self._send(400, {"error": str(e)})

    def do_GET(self):
        if not hasattr(self, "get"):
            return self._send(405, {"error": "Use POST"})
        self._run(self.get)

    def do_POST(self):
        if not hasattr(self, "post"):
            return self._send(405, {"error": "Use GET"})
        n = int(self.headers.get("Content-Length") or 0)
        if n > MAX_BODY:
            return self._send(413, {"error": "Request body too large"})
        try:
            body = json.loads(self.rfile.read(n) or b"{}")
        except json.JSONDecodeError:
            return self._send(400, {"error": "Body is not JSON"})
        if not isinstance(body, dict):
            return self._send(400, {"error": "Body must be a JSON object"})
        self._run(self.post, body)
