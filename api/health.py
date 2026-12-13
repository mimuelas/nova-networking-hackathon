"""GET /api/health -> which providers have a key (yes or no, never the key) and the engine figures."""
import importlib.util
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # so the function finds _motor.py next to it

from _motor import Json, engine, fuera  # noqa: E402

import enriquecer  # noqa: E402,F401  (registers Unipile)
import redactar  # noqa: E402,F401  (registers Claude)


class handler(Json):
    def get(self):
        providers = {e["proveedor"]: e["conectado"] for e in fuera.estado()}
        return 200, {"ok": True, "providers": providers, "anthropic_sdk": importlib.util.find_spec("anthropic") is not None,
                     **engine().stats()}
