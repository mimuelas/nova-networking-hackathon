"""POST /api/tool  {"name": "...", "arguments": {...}} -> {"tool", "arguments", "ms", "result"}.

Runs one tool of Alex's engine, the same catalog the MCP serves (reinet/docs/INTEGRACION.md lists arguments and fields).
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # so the function finds _motor.py next to it

from _motor import EXTERNAL, LOCAL, Json, engine, signed_in  # noqa: E402

import redactar  # noqa: E402

redactar.calentar()  # loads the Claude SDK in the background at cold start: the first draft does not pay for the import


class handler(Json):
    def post(self, body):
        name = body.get("name")
        if name not in LOCAL | EXTERNAL:
            return 400, {"error": f"Unknown tool: {name}"}
        if name in EXTERNAL and not signed_in(self.headers):
            return 401, {"error": "Sign in first: this tool calls an outside provider"}
        return 200, engine().tool(name, body.get("arguments") or {})
