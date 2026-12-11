"""Build a Markdown catalog of the Nova Recruiter MCP tools from a saved tools/list response.

Usage: python -I catalogo.py <tools.json> <output.md>

Standard library only. The input is the JSON-RPC response of `tools/list`
(or its bare `result` object). Tools are grouped by family (the name prefix
before the first underscore) and flagged from their MCP annotations:
read-only, write, or destructive.
"""
import json
import re
import sys
from collections import OrderedDict

FLAG_READ = "lectura"
FLAG_WRITE = "escritura"
FLAG_DESTRUCTIVE = "destructiva"


def load_tools(path):
    with open(path, encoding="utf-8") as fh:
        doc = json.load(fh)
    result = doc.get("result", doc)
    return result["tools"]


def flag_of(tool):
    ann = tool.get("annotations") or {}
    if ann.get("readOnlyHint"):
        return FLAG_READ
    if ann.get("destructiveHint"):
        return FLAG_DESTRUCTIVE
    return FLAG_WRITE


def first_sentence(text, limit=220):
    text = " ".join((text or "").split())
    match = re.search(r"(?<=[.!?])\s+(?=[A-Z\"])", text)
    sentence = text[: match.start()] if match else text
    if len(sentence) > limit:
        sentence = sentence[: limit - 1].rstrip() + "…"
    return sentence


def type_of(schema):
    if "enum" in schema:
        return "enum"
    kind = schema.get("type")
    if isinstance(kind, list):
        return "/".join(kind)
    if kind == "array":
        items = schema.get("items") or {}
        return "array<" + (items.get("type") or "any") + ">"
    if kind:
        return kind
    if "anyOf" in schema:
        kinds = [s.get("type", "any") for s in schema["anyOf"]]
        return "/".join(dict.fromkeys(kinds))
    return "any"


def params_of(tool):
    schema = tool.get("inputSchema") or {}
    required = set(schema.get("required") or [])
    parts = []
    for name, spec in (schema.get("properties") or {}).items():
        mark = "*" if name in required else ""
        parts.append("`{}{}` ({})".format(name, mark, type_of(spec)))
    return ", ".join(parts) if parts else "—"


def cell(text):
    return text.replace("|", "\\|").replace("\n", " ")


def build(tools):
    families = OrderedDict()
    for tool in tools:
        families.setdefault(tool["name"].split("_")[0], []).append(tool)

    counts = {FLAG_READ: 0, FLAG_WRITE: 0, FLAG_DESTRUCTIVE: 0}
    for tool in tools:
        counts[flag_of(tool)] += 1

    out = []
    out.append("# Herramientas del MCP de Nova Recruiter")
    out.append("")
    out.append(
        "Generado por `analisis/scripts/nova-mcp/catalogo.py` a partir de "
        "`analisis/nova-mcp/tools.json` (respuesta de `tools/list` del servidor). "
        "No editar a mano."
    )
    out.append("")
    out.append(
        "{} herramientas en {} familias: {} de lectura, {} de escritura y {} destructivas, "
        "según las anotaciones que declara el propio servidor (`readOnlyHint`, `destructiveHint`). "
        "«Destructiva» es la marca del servidor para lo que borra, sustituye, envía, comparte o gasta. "
        "Los parámetros obligatorios llevan `*`.".format(
            len(tools), len(families), counts[FLAG_READ], counts[FLAG_WRITE], counts[FLAG_DESTRUCTIVE]
        )
    )
    out.append("")
    out.append("| Familia | Herramientas | Lectura | Escritura | Destructivas |")
    out.append("|---|---|---|---|---|")
    for family, items in families.items():
        flags = [flag_of(t) for t in items]
        out.append(
            "| `{}_*` | {} | {} | {} | {} |".format(
                family,
                len(items),
                flags.count(FLAG_READ),
                flags.count(FLAG_WRITE),
                flags.count(FLAG_DESTRUCTIVE),
            )
        )
    out.append("")

    for family, items in families.items():
        out.append("## `{}_*` ({})".format(family, len(items)))
        out.append("")
        out.append("| Herramienta | Tipo | Qué hace (primera frase de su descripción) | Parámetros |")
        out.append("|---|---|---|---|")
        for tool in items:
            out.append(
                "| `{}` | {} | {} | {} |".format(
                    tool["name"],
                    flag_of(tool),
                    cell(first_sentence(tool.get("description"))),
                    cell(params_of(tool)),
                )
            )
        out.append("")
    return "\n".join(out)


def main(argv):
    if len(argv) != 3:
        sys.stderr.write(__doc__)
        return 2
    tools = load_tools(argv[1])
    with open(argv[2], "w", encoding="utf-8", newline="\n") as fh:
        fh.write(build(tools))
    print("{} tools written to {}".format(len(tools), argv[2]))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
