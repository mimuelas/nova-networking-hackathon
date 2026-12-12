"""POST /api/persona  {"nombre": "...", "pista"?: "...", "linkedin"?: "..."} -> live profile of anyone, room or not.

Runs reinet/motor/abierto.py: the room first (no calls), then the search engine, the LinkedIn cascade and the open web,
with the time each source took. The answer's `ficha` can be passed as `perfil` to /api/tool (buscar_fuera,
sala_oportunidades, redactar_mensaje).
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # so the function finds _motor.py next to it

from _motor import Json, engine, signed_in  # noqa: E402


class handler(Json):
    def post(self, body):
        if not signed_in(self.headers):
            return 401, {"error": "Sign in first: this lookup calls outside providers"}
        import abierto
        sala = engine().mcp.sala()["S"]
        return 200, abierto.persona(sala, body.get("nombre"), body.get("pista"), body.get("linkedin"), refrescar=bool(body.get("refrescar")))
