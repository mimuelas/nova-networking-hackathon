"""Servidor MCP local de ReiNet (stdio, JSON-RPC 2.0, sin dependencias).

ReiNet se conecta a lo que el usuario ya usa y paga (Nova, Shakers, LinkedIn, Luma, su Claude o ChatGPT),
recoge lo suyo y le da resultados nuevos. No sustituye esas plataformas: las complementa.
MCP habla con MCP, agente con agente; al final, humano con humano.

Mismo motor que la web. Las tarjetas y sus motivos los decide motor.py (determinista).
Añadirlo a Claude Code:
  claude mcp add reinet -- python -I <ruta>/reinet/motor/mcp_server.py
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import motor  # noqa: E402

M = motor.Motor()
P = {"type": "string", "description": "Id de persona: R001-R200 del dataset, o J-RAMON, J-CRISTIAN, J-JAVIER, J-EDUARDO, T-ALEX, T-MIGUEL, T-ANGIE"}
TOOLS = [
    {"name": "personas", "description": "Lista las personas disponibles (las 76 del dataset que buscan trabajo y los perfiles preparados).", "inputSchema": {"type": "object", "properties": {}}},
    {"name": "feed", "description": "Feed completo de una persona: barajas reactivar, conocer, rutas y eventos, con motivo y fuente de cada dato.", "inputSchema": {"type": "object", "properties": {"persona": P}, "required": ["persona"]}},
    {"name": "reactivar", "description": "Gente que la persona ya conoce y con la que no habla hace tiempo, con un motivo para escribir hoy.", "inputSchema": {"type": "object", "properties": {"persona": P}, "required": ["persona"]}},
    {"name": "conocer", "description": "Personas afines que no conoce: dentro de su empresa objetivo (o de la empresa indicada), a dos saltos o con su mismo perfil.", "inputSchema": {"type": "object", "properties": {"persona": P, "empresa": {"type": "string", "description": "Nombre de empresa del dataset (opcional)"}}, "required": ["persona"]}},
    {"name": "rutas", "description": "Gente que ya hizo el camino hacia el destino (empresa o puesto), con sus etapas.", "inputSchema": {"type": "object", "properties": {"persona": P, "destino": {"type": "string", "description": "Empresa o puesto (opcional; por defecto, sus empresas objetivo de P26)"}}, "required": ["persona"]}},
    {"name": "eventos", "description": "Eventos reales de Luma en Madrid (consultados el 12-dic-2026) que encajan con la persona.", "inputSchema": {"type": "object", "properties": {"persona": P}, "required": ["persona"]}},
    {"name": "preparar_mensaje", "description": "Prepara el primer paso para una tarjeta (id de tarjeta del feed). Lo envía siempre la persona.", "inputSchema": {"type": "object", "properties": {"persona": P, "tarjeta": {"type": "string", "description": "id de la tarjeta, p. ej. rea-R004-R017"}}, "required": ["persona", "tarjeta"]}},
    {"name": "buscar_perfiles", "description": "Lado empresa: para empresas, recruiters y organizadores de eventos. Busca perfiles del dataset por rol, área, sector, mentoría, comunidades o trayectoria, con % de encaje, motivo, ficha y cómo prefiere que le escriban.", "inputSchema": {"type": "object", "properties": {"consulta": {"type": "string", "description": "Qué buscas, p. ej. «desarrollador backend Java» o «ponentes de producto»"}, "ciudad": {"type": "string", "description": "Ciudad (opcional)"}, "limite": {"type": "integer", "description": "Máximo de perfiles (por defecto 8)"}}, "required": ["consulta"]}},
    {"name": "cifras", "description": "Cifras del kit recalculadas (P1, P26, relaciones, P6, P15).", "inputSchema": {"type": "object", "properties": {}}},
]


def slim(cards):
    out = []
    for c in cards:
        p = c.get("persona") or {}
        out.append({"id": c["id"], "baraja": c["baraja"], "titular": c["titular"], "por_que": c["por_que"],
                    "persona": {k: p.get(k) for k in ("id", "nombre", "rol", "empresa", "ciudad")} if p else None,
                    "ficha": p.get("social") if p else None,
                    "encaje": c.get("encaje"),
                    "evento": c.get("evento"), "etapas": c.get("etapas"), "como_escribirle": c.get("como_escribirle"),
                    "pruebas": [{"dato": m["texto"], "fuente": m["fuente"], "campo": m.get("campo")} for m in c.get("motivos", []) + c.get("contexto", [])]})
    return out


def check(pid):
    if pid not in M.R and pid not in M.prep:
        raise ValueError(f"Persona desconocida: {pid}")


def call(name, a):
    if name == "personas":
        b = [{"id": r["id"], "nombre": r["nombre_ficticio"], "rol": r["rol_actual"]} for r in M.R.values()
             if r["p01_situacion_laboral"] in ("Empleado/a y buscando cambio", "Buscando empleo")]
        return {"dataset_buscan_trabajo": b, "preparados": [{"id": p["id"], "nombre": p["nombre"], "grupo": p["grupo"]} for p in M.prep.values()]}
    if name == "cifras":
        return M.cifras()
    if name == "buscar_perfiles":
        if not (a.get("consulta") or "").strip():
            raise ValueError("Falta la consulta")
        return slim(M.buscar_perfiles(a["consulta"], a.get("ciudad"), int(a.get("limite") or 8)))
    pid = a.get("persona", "")
    check(pid)
    if name == "feed":
        f = M.feed(pid)
        return {"quien": f["quien"], "barajas": {k: slim(v) for k, v in f["barajas"].items()}}
    if name == "reactivar":
        return slim(M.reactivar(pid))
    if name == "conocer":
        return slim(M.conocer(pid, a.get("empresa")))
    if name == "rutas":
        return slim(M.rutas(pid, a.get("destino")))
    if name == "eventos":
        return slim(M.eventos(pid))
    if name == "preparar_mensaje":
        f = M.feed(pid)
        card = next((c for v in f["barajas"].values() for c in v if c["id"] == a.get("tarjeta")), None)
        if not card:
            raise ValueError("Tarjeta no encontrada en el feed de esa persona")
        return M.preparar_mensaje(pid, card)
    raise ValueError(f"Herramienta desconocida: {name}")


def reply(i, result=None, error=None):
    msg = {"jsonrpc": "2.0", "id": i}
    if error:
        msg["error"] = error
    else:
        msg["result"] = result
    sys.stdout.write(json.dumps(msg, ensure_ascii=False) + "\n")
    sys.stdout.flush()


def main():
    sys.stdin.reconfigure(encoding="utf-8")
    sys.stdout.reconfigure(encoding="utf-8")
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            req = json.loads(line)
        except json.JSONDecodeError:
            continue
        m, i = req.get("method"), req.get("id")
        if i is None:
            continue   # notificaciones (notifications/initialized…)
        if m == "initialize":
            reply(i, {"protocolVersion": req.get("params", {}).get("protocolVersion", "2025-06-18"),
                      "capabilities": {"tools": {}}, "serverInfo": {"name": "reinet", "version": "0.1.0"},
                      "instructions": "ReiNet complementa lo que el usuario ya usa (Nova, Shakers, LinkedIn, Luma, su IA): MCP habla con MCP, agente con agente; al final, humano con humano. Para personas (feed, reactivar, conocer, rutas, eventos) y para empresas, recruiters y organizadores (buscar_perfiles). Motor determinista: Las tarjetas y sus motivos los decide el código; tú solo redactas. Cita la fuente de cada dato. Los datos del dataset son simulados."})
        elif m == "tools/list":
            reply(i, {"tools": TOOLS})
        elif m == "tools/call":
            p = req.get("params", {})
            try:
                res = call(p.get("name"), p.get("arguments") or {})
                reply(i, {"content": [{"type": "text", "text": json.dumps(res, ensure_ascii=False, indent=1)}]})
            except Exception as e:  # error de herramienta, no de protocolo
                reply(i, {"content": [{"type": "text", "text": str(e)}], "isError": True})
        elif m == "ping":
            reply(i, {})
        else:
            reply(i, error={"code": -32601, "message": f"Método no soportado: {m}"})


if __name__ == "__main__":
    main()
