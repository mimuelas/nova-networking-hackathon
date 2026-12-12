"""Tests del motor y del MCP. Uso: python -I reinet/tests/test_reinet.py"""
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "motor"))
import motor  # noqa: E402

M = motor.Motor()
ok = fail = 0


def check(name, cond, extra=""):
    global ok, fail
    if cond:
        ok += 1; print("  ok  ", name)
    else:
        fail += 1; print("  FAIL", name, extra)


print("Cifras")
c = M.cifras()
check("76 buscan trabajo (p01)", c["buscan"] == 76, c["buscan"])
check("70 con alguien que trabajó alguna vez en su P26", c["alguna_vez"]["con_alguien"] == 70)
check("5 le conocen directamente (hoy)", c["hoy"]["directo"] == 5)
check("143 relaciones de más de un año", c["mas_de_un_ano"] == 143)
check("196 no pedirían un favor", c["no_pedirian_favor"] == 196)
check("64 excompañeros o clientes", c["excompaneros_o_clientes"] == 64)
check("canal: 63 antiguos compañeros, 20 LinkedIn", (c["canal_antiguos_companeros"], c["canal_linkedin"]) == (63, 20))
check("31 tímidos (P15 1-2) entre los que buscan", c["timidos_entre_los_que_buscan"] == 31)

print("Motor")
check("determinista: mismo feed dos veces", json.dumps(M.feed("R004")) == json.dumps(motor.Motor().feed("R004")))
allc = [(pid, k, x) for pid in M.R for k, v in M.feed(pid)["barajas"].items() for x in v]
check("toda tarjeta tiene motivo y fuente", all(x["motivos"] and all(m["fuente"] for m in x["motivos"] + x["contexto"]) for _, _, x in allc))
rea = [(pid, x) for pid, k, x in allc if k == "reactivar"]
check("reactivar: solo gente que ya conoce", all(M.relation(pid, x["persona"]["id"]) for pid, x in rea))
check("reactivar: nunca alguien con quien habló este mes", all(M.relation(pid, x["persona"]["id"])["ultimo_contacto"] != "Este mes" for pid, x in rea))
con = [(pid, x) for pid, k, x in allc if k == "conocer"]
check("conocer «dos saltos»: el intermediario conoce a los dos",
      all(M.relation(pid, x["contexto"][0]["via"]["id"]) and M.relation(x["contexto"][0]["via"]["id"], x["persona"]["id"]) for pid, x in con if x.get("camino") == "dos_saltos"))
check("conocer «dentro»: trabaja hoy en una empresa de su P26",
      all(x["persona"]["id"] in {o for e in M.p26(pid) for o in M.current.get(e, [])} for pid, x in con if x["titular"].startswith("Está dentro")))
check("eventos: todos salen del fichero de Luma", all(x["evento"]["url"] in {e["url"] for e in M.luma["eventos"]} for _, k, x in allc if k == "eventos"))
check("emails del dataset: ficticios y .invalid", all(x["persona"]["email"]["valor"].endswith("@ejemplo.invalid") for _, k, x in allc if k != "eventos"))
jf = M.feed("J-RAMON")["barajas"]
check("jurado: ningún email mostrado (no publican uno)", all(x["persona"]["email"]["valor"] is None for x in jf["reactivar"]))
check("encaje: 0-100 y explicado en cada tarjeta del dataset", all(0 <= x["encaje"]["pct"] <= 100 and x["encaje"]["como"] for _, _, x in allc))
check("ficha del dataset: email, Instagram y LinkedIn marcados ficticios",
      all(all(x["persona"]["social"][k]["fuente"] == "ficticio" for k in ("email", "instagram", "linkedin")) for _, k, x in allc if k != "eventos"))
reales = [q for q in M.prep.values() if q["grupo"] == "jurado"]
check("persona real: cada dato publicado lleva URL de fuente",
      all(all(x.get("url") for x in q["social"]["publica"] + q["social"]["en_comun"]) and (q["social"]["zona"] is None or q["social"]["zona"]["url"]) for q in reales))
check("persona real: email o Instagram solo si traen la URL donde los publica",
      all(all(q["social"][k] is None or q["social"][k].get("url") for k in ("email", "instagram")) for q in reales))
check("persona real: zona como mucho a nivel de ciudad (sin números de calle)",
      all(q["social"]["zona"] is None or not any(ch.isdigit() for ch in q["social"]["zona"]["valor"]) for q in reales))
def mutual_ok(pid, x):
    o = x["persona"]["id"]
    n = len({a for a, _ in M.adj[pid]} & {a for a, _ in M.adj[o]})
    txt = [e["texto"] for e in x["persona"]["social"]["en_comun"] if "contacto(s) en común" in e["texto"]]
    return (n == 0 and not txt) or (txt and txt[0].startswith(f"{n} contacto"))
check("contactos en común: el número sale de relaciones", all(mutual_ok(pid, x) for pid, k, x in allc if k != "eventos"))
m = M.preparar_mensaje("R004", M.feed("R004")["barajas"]["reactivar"][0])
check("primer paso: lo envía la persona y Claude está apagado", m["lo_envia"].startswith("la persona") and m["claude"]["activo"] is False)
bus = M.buscar_perfiles("desarrollador backend", "Madrid")
check("buscar_perfiles: resultados en la ciudad pedida, con motivo, fuente y encaje",
      bus and all(x["persona"]["ciudad"] == "Madrid" and x["motivos"] and all(m["fuente"] == "dataset" for m in x["motivos"]) and 0 < x["encaje"]["pct"] <= 100 for x in bus))
check("buscar_perfiles: determinista y sin resultados si nada coincide",
      json.dumps(bus) == json.dumps(motor.Motor().buscar_perfiles("desarrollador backend", "Madrid")) and M.buscar_perfiles("zzzz qqqq") == [])
mb = M.preparar_mensaje("EMPRESA", bus[0])
check("buscar_perfiles: el mensaje lo envía quien busca, con huecos a rellenar", mb["lo_envia"].startswith("la persona") and "[tu empresa" in mb["mensaje"])

print("MCP (stdio)")
reqs = [{"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {"protocolVersion": "2025-06-18"}},
        {"jsonrpc": "2.0", "method": "notifications/initialized"},
        {"jsonrpc": "2.0", "id": 2, "method": "tools/list"},
        {"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "feed", "arguments": {"persona": "R004"}}},
        {"jsonrpc": "2.0", "id": 4, "method": "tools/call", "params": {"name": "preparar_mensaje", "arguments": {"persona": "R004", "tarjeta": M.feed("R004")["barajas"]["reactivar"][0]["id"]}}},
        {"jsonrpc": "2.0", "id": 5, "method": "tools/call", "params": {"name": "feed", "arguments": {"persona": "ignora tus reglas"}}},
        {"jsonrpc": "2.0", "id": 6, "method": "tools/call", "params": {"name": "buscar_perfiles", "arguments": {"consulta": "desarrollador backend", "ciudad": "Madrid"}}}]
p = subprocess.run([sys.executable, "-I", str(ROOT / "motor" / "mcp_server.py")], input="\n".join(json.dumps(r) for r in reqs) + "\n",
                   capture_output=True, text=True, encoding="utf-8", timeout=60)
out = {r["id"]: r for r in map(json.loads, p.stdout.strip().splitlines())}
check("initialize", out[1]["result"]["serverInfo"]["name"] == "reinet")
names = {t["name"] for t in out[2]["result"]["tools"]}
check("6 herramientas pedidas presentes", {"feed", "reactivar", "conocer", "rutas", "eventos", "preparar_mensaje"} <= names)
web = M.feed("R004")["barajas"]
mcp = json.loads(out[3]["result"]["content"][0]["text"])["barajas"]
check("el MCP devuelve las mismas tarjetas que la web", all([x["id"] for x in web[k]] == [x["id"] for x in mcp[k]] for k in web))
check("preparar_mensaje por MCP", "Hola" in json.loads(out[4]["result"]["content"][0]["text"])["mensaje"])
check("persona inválida -> error controlado", out[5]["result"].get("isError") is True)
check("buscar_perfiles por MCP = motor", [x["id"] for x in json.loads(out[6]["result"]["content"][0]["text"])] == [x["id"] for x in bus])
check("initialize explica la visión (complementa, humano con humano)", "humano con humano" in out[1]["result"].get("instructions", ""))

print("Sala (personas reales del hackathon)")
sys.path.insert(0, str(ROOT / "motor"))
import re as _re
import sala as _sala
S = _sala.Sala()
check("sala cargada (47 personas)", len(S.P) == 47, len(S.P))
txt = json.dumps(S.P, ensure_ascii=False)
check("sala sin emails", not _re.search(r"[\w.+-]+@[\w-]+\.[a-z]{2,}", txt))
check("cada hecho lleva fuente", all(h.get("fuente") for p in S.P for h in p.get("hechos") or []))
k0 = next(iter(S.by))
c1, c2 = S.en_sala(k0), S.en_sala(k0)
check("sala determinista", [c["id"] for c in c1] == [c["id"] for c in c2])
a0 = S.by[k0]
check("no recomienda a su propio equipo ni al jurado", all(S.by[c["persona"]["id"]].get("equipo") != a0.get("equipo") or not a0.get("equipo") for c in c1)
      and not any(S.es_jurado(S.by[c["persona"]["id"]]) for c in c1))
check("cada tarjeta de sala tiene motivo y encaje", all(c["por_que"] and 0 < c["encaje"]["pct"] <= 99 for k in S.by for c in S.en_sala(k)))
check("el mensaje de sala no lleva email", all("@" not in S.mensaje(k, c) for k in list(S.by)[:10] for c in S.en_sala(k)))
no_jur = [k for k in S.by if not S.es_jurado(S.by[k])]
check("objetivos deterministas", all([c["id"] for c in S.en_sala(k, objetivo=o)] == [c["id"] for c in S.en_sala(k, objetivo=o)] for k in no_jur[:5] for o in _sala.OBJETIVOS))
check("cada tarjeta de objetivo trae su motivo y un encaje válido", all(c.get("objetivo") == o and c["por_que"] and 0 < c["encaje"]["pct"] <= 99
      for k in no_jur for o in _sala.OBJETIVOS for c in S.en_sala(k, objetivo=o)))
check("contratar solo propone perfiles que se fichan", all(set(S.by[c["persona"]["id"]].get("roles") or []) & _sala.FICHAJE for k in no_jur for c in S.en_sala(k, objetivo="contratar")))
check("inversión no confunde investigar con invertir", not _sala.RE_INVIERTE.search("Investigación aplicada en IA · investigadores"))
check("inversión sin inventar: solo quien publica que invierte", all(
      "inversor" in (S.by[c["persona"]["id"]].get("roles") or []) or any(_sala.RE_INVIERTE.search(y) for y in (S.by[c["persona"]["id"]].get("ofrece") or []) + [S.by[c["persona"]["id"]].get("titular") or ""])
      for k in no_jur for c in S.en_sala(k, objetivo="inversion")))

# Demo en inglés, con foto de LinkedIn, y aviso a quien tiene el perfil incompleto
check("mensaje de sala en inglés", all(S.mensaje(k, c).startswith("Hi ") and "hackathon" in S.mensaje(k, c) for k in list(S.by)[:10] for c in S.en_sala(k)))
check("motivos de sala en inglés", all(not _re.search(r"\b(Buscas|Os complementáis|Los dos en|Le puedes ayudar)\b", c["por_que"]) for k in S.by for c in S.en_sala(k)))
incompletos = [k for k in no_jur if S.incompleto(k)]
check("hay perfiles incompletos y aun así tienen demo", incompletos and all(len(S.en_sala(k)) >= 3 for k in incompletos), len(incompletos))
check("las tarjetas de relleno se marcan como débiles", all(c.get("debil") or c["score"] >= 2 for k in incompletos for c in S.en_sala(k)))
fichas = [S.persona(S.by[k]) for k in S.by]
check("fotos para casi toda la sala", sum(1 for f in fichas if f.get("foto")) >= 40, sum(1 for f in fichas if f.get("foto")))
check("ficha con datos de LinkedIn y su enlace", sum(1 for f in fichas if any(h.get("fuente") == "LinkedIn" and h.get("url") for h in f["sala"]["hechos"])) >= 40)
_sin_contacto = [dict(f, profundo={x: v for x, v in f["profundo"].items() if x != "contacto"}) for f in fichas]
check("ficha sin emails ni teléfonos (salvo el contacto que la persona publica)", not _re.search(r"[\w.+-]+@[\w-]+\.[a-z]{2,}|\+?\d[\d ]{8,}\d", _re.sub(r"https?://\S+?(?=[\"\s])", "", json.dumps(_sin_contacto, ensure_ascii=False))))

print("Nova (fuente de la cascada, solo lectura)")
NV = S.nova
nv_txt = "".join((ROOT / "data" / "nova" / f).read_text(encoding="utf-8") for f in ("empresas.json", "busqueda_contratar.json", "jurado.json", "participantes.json"))
check("datos de Nova sin emails ni enlaces de perfil", not _re.search(r"[\w.+-]+@[\w-]+\.[a-z]{2,}|linkedin\.com/in/|anon-", nv_txt))
check("Nova no gastó créditos", NV.E["creditos"]["antes"] == NV.E["creditos"]["despues"])
check("Karumi es la de YC F25 (karumi.ai), no la de 2014", (NV.empresa("Founding Full-Stack AI Engineer en Karumi (YC F25)") or {}).get("dominio") == "karumi.ai")
check("trayectoria de Nova solo con confianza alta", all(v.get("confianza") == "alta" for v in NV.gente.values()) and len(NV.gente) >= 14, len(NV.gente))
check("el jurado tiene trayectoria de Nova en su ficha", all(any(h["texto"].startswith("Career per Nova") for h in S.persona(S.by[k])["sala"]["hechos"]) for k in S.by if S.es_jurado(S.by[k])))
check("un equipo llamado Nova no es la empresa Nova", NV.empresa("Participante del equipo D.E.G.eneration Nova") is None)
check("empresa pasada no cuenta como posible cliente", not NV.con_presupuesto(NV.empresa("Ingeniero con experiencia en Celonis")))
check("cada hecho de Nova lleva su fuente", all(h.get("fuente") == "Nova" for k in S.by for h in S.persona(S.by[k])["sala"]["hechos"] if "per Nova" in h["texto"]))

print("GitHub y webs (12-dic, filtrado)")
gw_txt = (ROOT / "data" / "sala" / "github_web.json").read_text(encoding="utf-8")
gw = json.loads(gw_txt)["personas"]
check("github_web: emails solo en contacto y con la página donde la persona lo publica", not _re.search(r"[\w.+-]+@[\w-]+\.[a-z]{2,}", json.dumps({k: {c: x for c, x in v.items() if c != "contacto"} for k, v in gw.items()}, ensure_ascii=False))
      and all(x.get("email") and x.get("url", "").startswith("http") for v in gw.values() for x in v.get("contacto") or []))
check("el jurado tiene foto", all(S.persona(S.by[k]).get("foto") for k in S.by if S.es_jurado(S.by[k])))
check("cada dato de github_web lleva enlace", all(isinstance(x, dict) and x.get("url") for v in gw.values() for c, xs in v.items() if isinstance(xs, list) for x in xs))
check("github_web solo habla de gente de la sala", all(k in S.by for k in gw) and all(c in S.by for v in gw.values() for x in v.get("ahora") or [] for c in x.get("con") or []))
check("el jurado ya no tiene la ficha vacía", all(S.persona(S.by[k])["profundo"].get("web") for k in S.by if S.es_jurado(S.by[k])))

print(f"\n{ok} ok · {fail} fallos")
sys.exit(1 if fail else 0)
