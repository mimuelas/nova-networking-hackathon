"""Local stand-in for Vercel's Python runtime: serves the handler classes of api/*.py on one port. Dev only.

Started by scripts/dev-local.mjs:  python -I scripts/pydev.py <port>
"""
import importlib.util, sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

repo, port = Path(__file__).resolve().parent.parent, int(sys.argv[1])
sys.path.insert(0, str(repo / "api"))
mods = {}
def load(name):
    f = repo / "api" / f"{name}.py"
    if name not in mods and f.exists() and not name.startswith("_"):
        spec = importlib.util.spec_from_file_location(f"route_{name}", f)
        m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); mods[name] = m.handler
    return mods.get(name)

class Dispatch(BaseHTTPRequestHandler):
    def _go(self, verb):
        name = self.path.split("?")[0].strip("/").split("/")[-1]
        cls = load(name)
        if not cls:
            self.send_response(404); self.end_headers(); return
        self.__class__ = cls
        getattr(self, verb)()
    def do_GET(self): self._go("do_GET")
    def do_POST(self): self._go("do_POST")
    def do_OPTIONS(self): self._go("do_OPTIONS")
    def log_message(self, *a): pass

ThreadingHTTPServer(("127.0.0.1", port), Dispatch).serve_forever()
