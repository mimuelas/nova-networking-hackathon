"""ReiNet · API de la web. La web llama a las MISMAS herramientas que el MCP: no hay una segunda lógica.

  GET  /api/health          estado y cifras (calculadas, no escritas a mano)
  GET  /api/gente           las personas de la sala, para el buscador
  POST /api/tool            {name, arguments} → ejecuta una herramienta del MCP y devuelve resultado y milisegundos
  POST /api/vigia/ronda     {persona, simular} → una ronda del vigía, como la que lanza el cron. Nunca envía correo.
"""
import time

import mcp_server as mcp

_cache = {}


def _n(d):
    return sum(len(v) if isinstance(v, list) else 1 for x, v in (d or {}).items() if x not in ("linkedin", "id"))


def stats():
    """Cifras que enseñan las páginas. Se calculan del motor; ninguna está escrita a mano."""
    if "stats" not in _cache:
        z = mcp.sala()
        S, X = z["S"], z["X"]
        fichas = {k: S.persona(b) for k, b in S.by.items()}
        c = mcp.M.cifras()
        _cache["stats"] = {
            "personas": len(S.by), "jurado": sum(1 for b in S.P if S.es_jurado(b)),
            "datos": sum(len(f["sala"]["hechos"]) + _n(f.get("profundo")) for f in fichas.values()),
            "ganchos": sum(1 for k in S.by if X.analizar(k)["gancho"]),
            "nova": len(S.nova.gente), "tools": len(mcp.TOOLS), "eventos": len(mcp.M.luma["eventos"]),
            "luma_consultado": mcp.M.luma["consultado"], "version": "0.2.0",
            # del dataset del kit (respuestas simuladas por la organización): el problema, en números
            "kit": {x: c[x] for x in ("relaciones", "mas_de_un_ano", "no_pedirian_favor", "canal_antiguos_companeros", "canal_linkedin")}}
    return _cache["stats"]


def gente():
    if "gente" not in _cache:
        S = mcp.sala()["S"]
        out = []
        for k, b in S.by.items():
            f = S.persona(b)
            out.append({"id": k, "nombre": b["nombre"], "equipo": b.get("equipo"), "rol": f["rol"], "foto": f.get("foto"),
                        "jurado": S.es_jurado(b), "incompleto": (not S.es_jurado(b)) and S.incompleto(k)})
        _cache["gente"] = sorted(out, key=lambda x: x["nombre"].lower())
    return _cache["gente"]


def tool(name, arguments):
    if name not in {t["name"] for t in mcp.TOOLS}:
        raise ValueError(f"Herramienta desconocida: {name}")
    t0 = time.perf_counter()
    res = mcp.call(name, arguments or {})
    return {"tool": name, "arguments": arguments or {}, "ms": round((time.perf_counter() - t0) * 1000, 1), "result": res}


def ronda(persona, simular=0, reiniciar=False):
    z = mcp.sala()
    S, V = z["S"], z["V"]
    if persona not in S.by:
        raise ValueError(f"Persona desconocida en la sala: {persona}")
    if reiniciar:  # demo: empezar de cero, como recién hecho el onboarding
        from vigia import _read, _write
        est = _read(V.f_estado, {})
        if est.pop(persona, None) is not None:
            _write(V.f_estado, est)
    t0 = time.perf_counter()
    sub = V.suscripciones().get(persona)
    rev = V.revisar(persona, marcar=True, simular=max(0, min(int(simular or 0), 5)))
    out = {"persona": persona, "suscrito": bool(sub), "novedades": rev["novedades"], "vigiladas": rev["total_vigiladas"],
           "accion": rev["accion"], "enviado": False, "ms": round((time.perf_counter() - t0) * 1000, 1)}
    if rev["novedades"]:
        msg = V.correo(persona, rev, (sub or {}).get("email"))
        out["correo"] = {"asunto": msg["Subject"], "para": msg["To"], "html": msg.get_body(("html",)).get_content()}
    return out
