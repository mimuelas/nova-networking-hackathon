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

print("MCP v2: sala, publicaciones y vigía")
import tempfile  # noqa: E402
import social as _social  # noqa: E402
import vigia as _vigia  # noqa: E402
reqs2 = [{"jsonrpc": "2.0", "id": 0, "method": "server/discover"},
         {"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {"protocolVersion": "2025-11-25"}},
         {"jsonrpc": "2.0", "id": 2, "method": "tools/list"},
         {"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "sala_buscar", "arguments": {"texto": "ReiNet"}}},
         {"jsonrpc": "2.0", "id": 4, "method": "tools/call", "params": {"name": "sala_recomendaciones", "arguments": {"persona": "S-84e428d3", "objetivo": "socio"}}},
         {"jsonrpc": "2.0", "id": 5, "method": "tools/call", "params": {"name": "leer_publicaciones", "arguments": {"url": "https://www.instagram.com/someone"}}},
         {"jsonrpc": "2.0", "id": 6, "method": "prompts/get", "params": {"name": "reinet_hoy", "arguments": {"persona": "Alex"}}}]
p2 = subprocess.run([sys.executable, "-I", str(ROOT / "motor" / "mcp_server.py")], input="\n".join(json.dumps(r) for r in reqs2) + "\n",
                    capture_output=True, text=True, encoding="utf-8", env={**__import__("os").environ, "APIFY_TOKEN": ""})
o2 = {r["id"]: r for r in map(json.loads, p2.stdout.splitlines())}
check("server/discover da -32601: los clientes 2026 vuelven a initialize", o2[0].get("error", {}).get("code") == -32601)
check("initialize negocia la versión que pide el cliente", o2[1]["result"]["protocolVersion"] == "2025-11-25")
nombres = {t["name"]: t for t in o2[2]["result"]["tools"]}
check("el MCP trae sala, publicaciones y vigía", {"sala_buscar", "sala_ficha", "sala_recomendaciones", "leer_publicaciones", "vigia_activar", "vigia_novedades", "vigia_desactivar"} <= set(nombres))
check("anotaciones honestas: solo el vigía escribe, solo leer_publicaciones y buscar_fuera salen fuera",
      all(t["annotations"]["readOnlyHint"] == (n not in ("vigia_activar", "vigia_desactivar")) and t["annotations"]["openWorldHint"] == (n in ("leer_publicaciones", "buscar_fuera", "buscar_persona", "enriquecer_perfil", "fotos_perfil", "anuncios_marca", "redactar_mensaje")) for n, t in nombres.items()))
check("sala_buscar encuentra al equipo", len(o2[3]["result"]["structuredContent"]["items"]) == 3)
rec = o2[4]["result"]["structuredContent"]["items"]
check("recomendaciones por objetivo con motivo, fuente y mensaje", rec and all(r["por_que"] and r["primer_mensaje"].startswith("Hi ") for r in rec))
check("perfil externo sin token: no conectado, no inventa", o2[5]["result"]["structuredContent"]["modo"] == "not connected")
check("el prompt reinet_hoy prohíbe enviar", "do not send anything" in o2[6]["result"]["messages"][0]["content"]["text"])

X = _social.Social(S)
ana = {k: X.analizar(k) for k in S.by}
check("gancho para casi toda la sala, cada uno con fuente", sum(1 for r in ana.values() if r["gancho"]) >= 35 and all(r["gancho"]["fuente"] for r in ana.values() if r["gancho"]))
check("ningún gancho sale de un post de hace más de 60 días", all((r["gancho"]["fuente"] != "LinkedIn post") or (_social._dias(r["gancho"]["cuando"]) or 999) <= 60 for r in ana.values() if r["gancho"]))
check("la lectura no devuelve emails", not _re.search(r"[\w.+-]+@[\w-]+\.[a-z]{2,}", json.dumps(ana, ensure_ascii=False)))
check("felicita solo lo que se felicita", all("Congrats" not in r["gancho"]["texto"] for r in ana.values() if r["gancho"] and r["gancho"]["fuente"] != "LinkedIn post"))

with tempfile.TemporaryDirectory() as tmp:
    V = _vigia.Vigia(M, S, X, out=tmp)
    V.suscribir("S-84e428d3", "test@example.com")
    r1, r2, r3 = V.ronda(), V.ronda(), V.ronda(simular=2)
    check("vigía: la primera ronda manda un resumen corto", r1[0]["novedades"] == _vigia.TOPE and Path(r1[0]["eml"]).exists())
    check("vigía: sin cambios no hay correo", r2[0]["novedades"] == 0 and "eml" not in r2[0])
    check("vigía: lo nuevo sí sale", r3[0]["novedades"] == 2)
    check("vigía: no envía sin --enviar", not any(x.get("enviado") for x in r1 + r3))
    check("vigía: cada novedad con motivo y fuente", all(c["por_que"] and c["fuente"] for c in V.candidatas("S-84e428d3")))
    check("vigía: el correo va en inglés y con baja", all(w in Path(r1[0]["html"]).read_text(encoding="utf-8") for w in ("while you were away", "STOP")))
check("vigía: el estado con emails no va al repo", "out/" in (ROOT / ".gitignore").read_text(encoding="utf-8"))

import api as _api
st = _api.stats()
check("api: las cifras salen del motor", st["personas"] == len(S.by) and st["tools"] == len(_api.mcp.TOOLS) and st["datos"] > 500 and st["kit"]["relaciones"] > 0)
check("api: la lista de gente no lleva emails ni teléfonos", len(_api.gente()) == len(S.by) and not _re.search(r"@[\w-]+\.[a-z]{2,}|\+34", json.dumps(_api.gente())))
try:
    _api.tool("os.system", {}); _bad = False
except ValueError:
    _bad = True
check("api: solo ejecuta herramientas del catálogo MCP", _bad)
check("api: una herramienta devuelve resultado y tiempo", _api.tool("sala_buscar", {"texto": "ReiNet"})["ms"] >= 0)
_web = {f: (ROOT / "web" / f).read_text(encoding="utf-8") for f in ("live.html", "how.html", "site.css", "live.js")}
check("web: live y how usan la marca de Angels (Archivo, aluminio, un naranja)", "Archivo" in _web["site.css"] and "#ff5a1f" in _web["site.css"] and not any(x in "".join(_web.values()) for x in ("Overpass", "#0B1F3A", "#FFC93C")))
check("web: stats.js generado coincide con el motor", f'"personas": {st["personas"]}' in (ROOT / "web" / "stats.js").read_text(encoding="utf-8"))
check("web: la página en vivo nunca dice que envía", "not sent" in _web["live.js"] and "Nothing is sent from here" in _web["live.js"])

import fuera as _fuera
_res = [{"titulo": "Laura Prieto Sanz - Founder at a course academy | LinkedIn", "extracto": "Founder. Online courses and mentorships for creators. Marketing.", "url": "https://es.linkedin.com/in/ejemplo-uno?trk=x"},
        {"titulo": "Alex Aguirre - THEOVERCODE", "extracto": "marketing", "url": "https://es.linkedin.com/in/ejemplo-dos"},
        {"titulo": "Top 10 growth agencies", "extracto": "marketing", "url": "https://example.com/list"},
        {"titulo": "Pedro Ruiz Gil - Chef", "extracto": "Restaurante", "url": "https://es.linkedin.com/in/ejemplo-tres"}]
_fu = _fuera.buscar(S, "S-84e428d3", "vender", fetch=lambda q, n: _res)
check("fuera: solo perfiles con motivo; ni listas, ni gente de la sala, ni quien no encaja", [g["nombre"] for g in _fu["gente"]] == ["Laura Prieto Sanz"])
check("fuera: cada persona con motivo, fuente, enlace limpio y la consulta que la encontró", all(g["motivos"] and g["url"].endswith("ejemplo-uno") and g["encontrado_con"] in _fu["consultas"] for g in _fu["gente"]))
check("fuera: no devuelve emails y avisa del RGPD", "art. 14" in _fu["aviso"] and not _re.search(r"@[\w-]+\.[a-z]{2,}", json.dumps(_fu)))
import os as _os
_k = {v: _os.environ.pop(v, None) for v in ("FIRECRAWL_API_KEY", "APIFY_TOKEN")}
_cargar, _fuera.cargar_env = _fuera.cargar_env, lambda path=None: []
check("fuera: sin clave no inventa", _fuera.buscar(S, "S-84e428d3", "vender")["modo"] == "not connected")
_fuera.cargar_env = _cargar
_os.environ.update({k: v for k, v in _k.items() if v})
with tempfile.TemporaryDirectory() as tmp:
    _e = Path(tmp) / ".env"; _e.write_text("REINET_PRUEBA_X=abc\n# nota\nVACIA=\n", encoding="utf-8")
    check("fuera: el .env se carga por nombre y los vacíos no cuentan", _fuera.cargar_env(_e) == ["REINET_PRUEBA_X"])
check("fuera: el estado dice sí o no, nunca la clave", all(set(e) == {"proveedor", "variable", "para", "conectado"} for e in _fuera.estado()))

import enriquecer as _enr
_u = "https://www.linkedin.com/in/ejemplo-uno?trk=x"
_dato = {"nombre": "Laura Prieto", "titular": "Founder", "ciudad": "Madrid", "experiencia": [{"puesto": "Founder", "empresa": "Academia"}], "estudios": [],
         "posts": [{"texto": "Hoy lanzamos nuestro primer curso de marketing para creadores. Orgullosa del equipo.", "dias": 2, "cuando": "2 days", "fuente": "LinkedIn post", "url": "https://example.com/p"}]}
def _cae(u):
    raise ValueError("boom")
_os.environ.update({"T_A": "1", "T_B": "1"})
_r = _enr.perfil(_u, cascada=[("uno", ("T_FALTA",), _cae), ("dos", ("T_A",), _cae), ("tres", ("T_B",), lambda u: dict(_dato))])
check("cascada: salta al que no tiene clave, sigue si uno falla y para en el primero que contesta", [(t["proveedor"], t["ok"]) for t in _r["probados"]] == [("uno", False), ("dos", False), ("tres", True)] and _r["modo"] == "live (tres)")
check("cascada: devuelve experiencia y la lectura de sus posts, sin emails", _r["perfil"]["experiencia"] and "posts" not in _r["perfil"] and not _re.search(r"@[\w-]+\.[a-z]{2,}", json.dumps(_r)))
check("cascada: sin ninguna clave dice not connected", _enr.perfil(_u, cascada=[("uno", ("T_FALTA",), _cae)])["modo"] == "not connected")
_ads = _enr.anuncios("Acme", fetch=lambda u, n: [{"pageName": "Acme Academy", "adArchiveID": "1", "startDateFormatted": "2026-10-05T07:00:00.000Z", "publisherPlatform": ["INSTAGRAM"], "snapshot": {"body": {"text": "Aprende a vender"}, "displayFormat": "VIDEO"}},
                                                 {"pageName": "Otra marca", "adArchiveID": "2", "startDateFormatted": "2026-11-01T07:00:00.000Z", "snapshot": {"body": {"text": "Como Acme pero mejor"}}}])
check("anuncios: separa los de su página de los que solo la nombran, con fecha y enlace", _ads["de_su_pagina"] == 1 and _ads["anuncios"][0]["desde"] == "2026-10-05" and _ads["anuncios"][0]["url"].endswith("id=1") and "Acme Academy" in _ads["gancho"])

_res2 = _res + [{"titulo": "Marta Gil Ro - Founder, online courses", "extracto": "Marketing for creators", "url": "https://mx.linkedin.com/in/ejemplo-cuatro"},
               {"titulo": "Luis Paz Ser - Founder, casino affiliate marketing", "extracto": "Marketing", "url": "https://es.linkedin.com/in/ejemplo-cinco"}]
_ff = _fuera.buscar(S, "S-84e428d3", "vender", fetch=lambda q, n: _res2, pais="es", excluir=["casino"])
check("filtros: fuera el enlace de otro país y la palabra vetada, y lo cuenta", [g["nombre"] for g in _ff["gente"]] == ["Laura Prieto Sanz"] and _ff["filtros"]["fuera_por_filtro"] == 2)
_ec = _enr.en_ciudad({"gente": [{"nombre": "A", "url": "u1"}, {"nombre": "B", "url": "u2"}, {"nombre": "C", "url": "u3"}]}, "Madrid",
                     leer=lambda u: {"u1": {"modo": "live (unipile)", "perfil": {"ciudad": "Madrid, Community of Madrid, Spain"}},
                                     "u2": {"modo": "live (unipile)", "perfil": {"ciudad": "United States"}},
                                     "u3": {"modo": "live (firecrawl)", "perfil": {"ciudad": None}}}[u])
check("ciudad comprobada: dentro, en otra ciudad y sin comprobar van por separado", [g["nombre"] for g in _ec["gente"]] == ["A"] and _ec["en_otra_ciudad"][0]["nombre"] == "B" and _ec["sin_comprobar"] == ["C"])
import redactar as _red
class _Falso:
    class beta:
        class messages:
            @staticmethod
            def create(**k):
                _Falso.visto = k
                return _types.SimpleNamespace(stop_reason="end_turn", model="m", usage=_types.SimpleNamespace(input_tokens=1, output_tokens=1),
                                              content=[_types.SimpleNamespace(type="text", text='{"mensaje": "Hola", "datos_usados": ["x"], "aviso": null}')])
import types as _types
_m = _red.para_perfil(S, "S-84e428d3", _u, "vender", leer=lambda u: {"url": u, "modo": "live (unipile)", "perfil": {"nombre": "Laura", "titular": "Founder", "experiencia": [{"puesto": "Founder", "empresa": "Academia"}]}, "temas": [], "faceta_humana": []}, cliente=_Falso)
check("mensaje: Claude recibe solo hechos citados y devuelve borrador con los datos usados", _m["mensaje"] == "Hola" and _m["datos_usados"] == ["x"] and "Founder at Academia" in _Falso.visto["messages"][0]["content"] and "@" not in _Falso.visto["messages"][0]["content"])
check("mensaje: sin hechos no se escribe nada", _red.mensaje({}, {}, [])["mensaje"] is None)

def _err(n, a):
    try:
        _api.mcp.call(n, a); return "ok"
    except ValueError as e:
        return str(e)
check("router MCP: las 4 herramientas de fuera llegan a su código, no al dataset", all("Persona desconocida: " not in _err(n, a) and _err(n, a) != "ok" for n, a in
      [("buscar_fuera", {"persona": "nadie"}), ("enriquecer_perfil", {"url": "no es un enlace"}), ("anuncios_marca", {"marca": ""}), ("redactar_mensaje", {"persona": "nadie", "url": "x"})]))
check("enlace: solo vale linkedin.com de verdad", all(_err("enriquecer_perfil", {"url": u}) != "ok" for u in
      ["https://evil.com/linkedin.com/in/x", "https://linkedin.com.evil.com/in/x", "ftp://www.linkedin.com/in/x"]) and _enr._slug("es.linkedin.com/in/ana-p?x=1") == "ana-p")
_fl = lambda p: [{"linkedinUrl": "https://www.linkedin.com/in/ana-p", "photo": "https://media.example/a.jpg"},
                 {"publicIdentifier": "luis-q", "photo": None}]
_fo = _enr.fotos(["https://es.linkedin.com/in/ana-p/", "linkedin.com/in/luis-q"], leer=_fl)
check("fotos: una lectura para la lista, la foto vuelve con el enlace dado y sin foto no sale", _fo["fotos"] == {"https://es.linkedin.com/in/ana-p/": "https://media.example/a.jpg"})
check("fotos: solo enlaces de LinkedIn y por el router", _err("fotos_perfil", {"urls": ["https://evil.com/in/x"]}) != "ok" and _err("fotos_perfil", {}) != "ok")
_dup = [dict(_res[0]), dict(_res[0], url="https://www.linkedin.com/in/ejemplo-uno/")]
check("fuera: la misma persona en es. y www. sale una vez", len(_fuera.buscar(S, "S-84e428d3", "vender", fetch=lambda q, n: _dup)["gente"]) == 1)

_n = {"n": 0}
def _lee(u):
    _n["n"] += 1
    return {"nombre": "X", "experiencia": [], "educacion": [], "posts": []}
_enr._CACHE.clear()
_cas = [("unipile", (), _lee)]
_o = _enr.CASCADA; _enr.CASCADA = _cas
_a = _enr.perfil("https://www.linkedin.com/in/cache-uno"); _b = _enr.perfil("https://es.linkedin.com/in/Cache-Uno/")
_enr.CASCADA = _o; _enr._CACHE.clear()
check("caché en memoria: el mismo perfil no se vuelve a pedir", _n["n"] == 1 and _a["modo"].startswith("live") and _b["modo"].startswith("cached"), f"{_n} {_b.get('modo')}")
_p = lambda t, e="": {"titular": t, "extracto": e}
_yo = {"sectores": ["agents", "marketing"], "busca": []}
check("orden: estudiante o buscando trabajo no es a quien vender", _fuera.puntuar(_yo, _p("Estudiante de marketing", "Open to work"), "vender")[0] == 0
      and _fuera.puntuar(_yo, _p("CEO", "Marketing"), "vender")[0] > 0)
check("orden: el sector cruza en español", _fuera.puntuar(_yo, _p("Fundadora", "Agentes de IA para ventas"), "vender")[0] >= 3
      and _fuera.puntuar(_yo, _p("Agente inmobiliario", "Real estate agent"), "vender")[0] == 0)
import mcp_server as _m
_m.MODO_DEMO = True
_dl = [t["name"] for t in _m.handle({"jsonrpc": "2.0", "id": 1, "method": "tools/list"})["result"]["tools"]]
_m.MODO_DEMO = False
check("modo demo: solo se anuncian las herramientas reales", set(_dl) == _m.DEMO and len(_dl) == 14, str(sorted(set(_dl) ^ _m.DEMO)))
import medir as _med
_med.inicio(); _med.llamada("claude", 0.004); _med.cache()
check("medidor: llamadas, caché y coste", _med.meta()["llamadas"] == {"claude": 1} and _med.meta()["cache_hits"] == 1 and _med.meta()["coste_est_usd"] == 0.004)
import importlib.util as _iu
_sp = _iu.spec_from_file_location("eval_motor", str(Path(__file__).resolve().parent.parent / "scripts" / "eval_motor.py")); _ev = _iu.module_from_spec(_sp); _sp.loader.exec_module(_ev)
import io as _io, contextlib as _cl
with _cl.redirect_stdout(_io.StringIO()):
    _er = _ev.main()
check("evaluación: los 3 primeros son buenos y no se cuela nadie de sobra", _er["precision_3"] == 1.0 and _er["descartes_acertados"] == 1.0 and _er["duplicados"] == 0 and _er["motivos_con_fuente"] == 1.0, str(_er))

_suelta = {"nombre": "Persona Suelta", "rol": "Founder de una agencia de marketing", "ciudad": "Madrid", "busca": "clientes para agentes de IA"}
_fs = _fuera.ficha_de(S, _suelta)
check("ficha suelta: sin id de la sala, los sectores salen del texto", set(_fs["sala"]["sectores"]) >= {"marketing", "agents"} and _fs["sala"]["busca"] == ["clientes para agentes de IA"], str(_fs["sala"]))
check("ficha suelta: buscar fuera funciona con ella", _fuera.buscar(S, _suelta, "vender", fetch=lambda q, n: _res)["persona"] == "Persona Suelta"
      and "perfil" in _err("buscar_fuera", {"perfil": {"nombre": "Sin Nada"}}))
_enr._LEIDOS["n"] = _enr.MAX_LINKEDIN
try:
    _enr.por_unipile("https://www.linkedin.com/in/tope"); _tope = "leyó"
except ValueError as e:
    _tope = str(e)
_enr._LEIDOS["n"] = 0
check("LinkedIn: pasado el tope no se lee ni un perfil más", "budget" in _tope and _enr.linkedin_restantes() == _enr.MAX_LINKEDIN, _tope)

# --- Empresas por trayectoria y LinkedIn, vacantes, proyectos y mercado (datos con fecha, sin red)
import oportunidades as _op
check("empresa: el titular manda sobre la organización de LinkedIn", NV.empresa_de("S-x", "Engineer en Palantir", "Igeneris")["nombre"] == "Palantir")
check("empresa: sin titular, vale la organización de LinkedIn ya leída", (NV.empresa_de("S-x", "Participante", "Amazon Web Services (AWS)") or {}).get("nombre") == "Amazon Web Services")
check("empresa: Nova como organización no basta si la persona no la nombra", NV.empresa_de("S-x", "Estudiante de ingeniería", "Nova") is None)
check("empresa: una empresa dudosa no entra", all(n not in NV.emp for n in ("Respondo", "WhiteBox", "Nextbit")))
_lee = lambda f: (ROOT / "data" / f).read_text(encoding="utf-8")  # noqa: E731
check("datos nuevos sin emails ni enlaces de perfil",
      not _re.search(r"[\w.+-]+@[\w-]+\.[a-z]{2,}|linkedin\.com/in/|anon-", _lee("nova/mercado.json") + _lee("vacantes.json") + _lee("shakers_proyectos.json")))
check("proyectos de Shakers y mercado de Nova: sin ids, sin empresa enmascarada y sin el encaje de quien consultó",
      not _re.search(r"[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-|\*\*\*|positionId|\"match\"|novaUrl|profileId", _lee("nova/mercado.json") + _lee("shakers_proyectos.json")))
_O = _op.Oportunidades()
check("mercado: la muestra de fuera no guarda nombre ni titular", all(set(p) == {"cargo", "empresa", "ciudad", "anos"} for b in _O.M["busquedas"].values() for p in b["perfiles"]))
check("vacantes: un puesto comercial es comercial aunque diga AI o Developer", _op.familias_puesto("AI Sales Developer - UK Market") == ["sales"])
_pv = _O.para("AI engineer building agents and RAG")
check("oportunidades: cada vacante lleva enlace, fuente y la familia que coincide",
      _pv["vacantes"] and all(v["url"] and v["fuente"] and v["por_que"].startswith("Role family in common") for v in _pv["vacantes"]))
check("oportunidades: los proyectos no llevan empresa ni id", _pv["proyectos"] and all(set(p) == {"titulo", "horas_mes", "modo", "pais", "idiomas", "por_que", "fuente"} for p in _pv["proyectos"]))
check("oportunidades: a un perfil comercial no le salen puestos de ingeniería primero", "sales" in _O.para("Ventas y emprendimiento")["vacantes"][0]["por_que"])
_kj = next(k for k, b in S.by.items() if S.es_jurado(b) and (S.empresa(b) or {}).get("nombre") == "Karumi")
_cj = _O.candidatos(S, _kj)
check("jurado: su empresa tiene vacantes en España y sale gente de la sala con motivo", _cj and all(x["url"] and x["personas"] for x in _cj))
check("jurado: no sale jurado ni gente de su misma empresa",
      all(not S.es_jurado(S.by[p["id"]]) and (S.empresa(S.by[p["id"]]) or {}).get("nombre") != "Karumi" for x in _cj for p in x["personas"]))
check("jurado: sin vacantes abiertas no se inventa nada", _O.candidatos(S, next(k for k, b in S.by.items() if (S.empresa(b) or {}).get("nombre") == "Nova")) == []
      and any(e["empresa"] == "Nova" for e in _O.sin_vacantes()))
_mo = _m.call("sala_oportunidades", {"persona": _kj})
check("MCP sala_oportunidades: por id de sala", set(_mo) >= {"vacantes", "proyectos", "para_tus_vacantes", "mercado", "consultado", "nota"} and _mo["para_tus_vacantes"])
_mp = _m.call("sala_oportunidades", {"perfil": {"nombre": "Prueba", "rol": "Junior AI engineer", "busca": ["first job"]}, "objetivo": "socio"})
check("MCP sala_oportunidades: por ficha suelta y con muestra de mercado", _mp["vacantes"] and _mp["para_tus_vacantes"] == [] and _mp["mercado"]["total"] == 500)
_mz = [(_k, _O.mazo(S, _k)) for _k in S.by]
check("mazo de fuera: el jurado y más de la mitad de la sala tienen tarjetas", all(m for k, m in _mz if S.es_jurado(S.by[k])) and sum(1 for _, m in _mz if m) > len(_mz) // 2, str(sum(1 for _, m in _mz if m)))
check("mazo de fuera: cada tarjeta lleva porqué, persona y fuente, y ningún nombre de persona de Nova",
      all(c["por_que"] and c["persona"]["nombre"] and c["contexto"] and all(x["fuente"] for x in c["contexto"]) for _, m in _mz for c in m))
try:
    _m.call("sala_oportunidades", {"persona": "S-noexiste"}); _eo = ""
except ValueError as e:
    _eo = str(e)
check("MCP sala_oportunidades: persona desconocida da error claro", "Persona desconocida" in _eo, _eo)

print("Persona abierta (cualquiera, no solo la sala)")
import abierto as _ab  # noqa: E402
_nom = "Ada Ejemplo Prueba"
_li = "https://www.linkedin.com/in/ada-ejemplo"
_filas = {True: [{"titulo": f"{_nom} - Founder at Motores SL | LinkedIn", "extracto": "Builds engines.", "url": _li + "?trk=x"},
                 {"titulo": "Otra Persona - CEO | LinkedIn", "extracto": "", "url": "https://www.linkedin.com/in/otra"}],
          False: [{"titulo": f"{_nom} speaks at a conference", "extracto": "The founder of Motores SL on engines.", "url": "https://example.org/talk"},
                  {"titulo": f"{_nom}, the painter", "extracto": "Oil on canvas.", "url": "https://example.com/art"},
                  {"titulo": "Someone else entirely", "extracto": "No name here.", "url": "https://example.net/x"},
                  {"titulo": f"{_nom} contact data", "extracto": "Email and phone.", "url": "https://rocketreach.co/ada"}]}
_fetch = lambda q, n: _filas["site:linkedin.com/in" in q and "-site:" not in q]  # noqa: E731
_leer = lambda u: {"modo": "live (apify)", "url": u, "probados": [{"proveedor": "apify", "ok": True, "nota": "1 roles, 1 posts"}],  # noqa: E731
                   "perfil": {"nombre": _nom, "titular": "Founder at Motores SL", "ciudad": "Madrid, Spain",
                              "experiencia": [{"puesto": "Founder", "empresa": "Motores SL", "desde": "2020", "hasta": None}], "estudios": [{"centro": "Una Universidad", "titulo": "Engineering"}]},
                   "publicaciones_leidas": 1, "temas": [{"tema": "AI agents", "fuente": "LinkedIn post", "url": _li, "cuando": "2026-12-01"}],
                   "gancho": {"texto": "I read your post.", "fuente": "LinkedIn post", "url": _li}, "senales": [], "faceta_humana": []}
_leidos = []
_c = _ab.persona(S, _nom, fetch=_fetch, leer=lambda u: _leidos.append(u), guardar=True)
check("persona abierta: con solo el nombre pide elegir; no lee ningún perfil ni guarda nada",
      _c["modo"] == "choose" and [x["url"] for x in _c["elegir"]] == [_li] and not _leidos and "perfil" not in _c and "guardado" not in _c, str(_c.get("modo")))
_p = _ab.persona(S, _c["elegir"][0]["nombre"], linkedin=_c["elegir"][0]["url"], fetch=_fetch, leer=_leer, guardar=False)
check("persona abierta: elegido su enlace, trae titular, ciudad y experiencia", _p["modo"].startswith("live") and _p["perfil"]["linkedin"] == _li and _p["perfil"]["ciudad"] == "Madrid, Spain", str(_p.get("modo")))
check("persona abierta: cada hecho lleva fuente y enlace", _p["hechos"] and all(h["fuente"] and h["texto"] for h in _p["hechos"]) and any(h["categoria"] == "experience" for h in _p["hechos"]))
check("persona abierta: una mención que nombra su empresa es probable; solo el nombre, sin verificar; nada de webs de datos de contacto",
      {m["sitio"]: m["confianza"] for m in _p["menciones"]} == {"example.org": "inferred", "example.com": "doubtful"}, str(_p["menciones"]))
check("persona abierta: dice cuánto tardó cada fuente", len(_p["fuentes"]) == 2 and all(isinstance(f["ms"], int) and f["ok"] for f in _p["fuentes"]))
check("persona abierta: la ficha sirve tal cual para buscar fuera", _fuera.ficha_de(S, dict(_p["ficha"], sectores=["ai"]))["nombre"] == _nom)
check("persona abierta: sin correo ni teléfono en la respuesta", not any(x in json.dumps(_p).lower() for x in ("@", "email\"", "telefono", "phone\"")))
_sala_k = next(iter(S.by))
_r = _ab.persona(S, S.by[_sala_k]["nombre"], fetch=lambda q, n: [], guardar=False)
check("persona abierta: alguien de la sala por su nombre sale entre los que elegir, con su id", _r["modo"] == "choose" and _r["elegir"][0]["pid"] == _sala_k, str(_r))
check("persona abierta: quien está en la sala lleva su foto y dónde está", all(k in _r["elegir"][0] for k in ("foto", "lugar", "jurado", "equipo")))
# a typo in the surname, a first name alone and a juror: built from the room data, no real name written here
_tk = next(k for k, b in S.by.items() if len(_ab._palabras(b["nombre"])) >= 2 and len(_ab._palabras(b["nombre"])[-1]) >= 6)
_tw = _ab._palabras(S.by[_tk]["nombre"])
_errata = " ".join(_tw[:-1] + [_tw[-1][:2] + _tw[-1][3:]])  # one letter of the surname missing
check("persona abierta: una errata en el apellido sigue encontrando a quien está en la sala", _tk in _ab._en_sala(S, _errata), _errata)
_solo = _ab.persona(S, _tw[0], fetch=lambda q, n: 1 / 0, guardar=False)
check("persona abierta: con solo el nombre de pila salen los de la sala y no se busca fuera",
      _solo["modo"] == "choose" and _tk in [x["pid"] for x in _solo["elegir"]] and not _solo["fuentes"])
_jk = next(k for k, b in S.by.items() if S.es_jurado(b))
_j = _ab.persona(S, S.by[_jk]["nombre"], fetch=lambda q, n: [{"url": "https://www.linkedin.com/in/otra-persona", "titulo": S.by[_jk]["nombre"] + " - Otra | LinkedIn", "extracto": ""}], guardar=False)
check("persona abierta: el jurado sale el primero, marcado como jurado, por delante de lo que venga de fuera",
      _j["elegir"][0]["pid"] == _jk and _j["elegir"][0]["jurado"] and _j["elegir"][0]["lugar"].startswith("Jurado"))
check("persona abierta: un nombre que no se parece a nadie no trae a nadie de la sala", not _ab._en_sala(S, "Zzyx Qwvkpt"))
_r = _m.call("buscar_persona", {"pid": _sala_k})
check("MCP buscar_persona: elegido alguien de la sala, sale de lo ya leído, sin llamar a nadie", _r["modo"].startswith("room") and _r["persona"] == _sala_k and _r["meta"]["llamadas"] == {})
_vacio = _ab.persona(S, _nom, fetch=lambda q, n: [], leer=_leer, guardar=False)
check("persona abierta: sin resultados no inventa", _vacio["modo"] == "nothing found" and not _vacio["elegir"] and "perfil" not in _vacio)
_mal = _ab.persona(S, _nom, linkedin=_li, fetch=lambda q, n: [], leer=lambda u: {"modo": "nothing found", "probados": []}, guardar=True)
check("persona abierta: si el perfil elegido no se puede leer, no monta ni guarda nada", _mal["modo"] == "nothing found" and "perfil" not in _mal and "guardado" not in _mal)
try:
    _ab.persona(S, "Ada"); _ea = ""
except ValueError as e:
    _ea = str(e)
check("persona abierta: pide nombre y apellido", "surname" in _ea, _ea)

print("Feed de la app para alguien leído en vivo")
_fuera_res = [{"titulo": "Laura Prieto Sanz - CTO at Datos SL | LinkedIn", "extracto": "AI and data in Madrid", "url": "https://es.linkedin.com/in/laura-prieto-ejemplo"}]
_fetch2 = lambda q, n: [] if "-site:" in q else _filas[True] if f'"{_nom}"' in q else _fuera_res  # noqa: E731
_leer2 = lambda u: dict(_leer(u), perfil=dict(_leer(u)["perfil"], titular="Founder at Motores SL | AI agents", foto="https://example.org/a.jpg"))  # noqa: E731
_v = _ab.persona(S, _nom, linkedin=_li, fetch=_fetch2, leer=_leer2, guardar=False, motor=M)
_f = _v.get("feed") or {}
_cs = [c for cards in (_f.get("barajas") or {}).values() for c in cards]
check("feed en vivo: id estable V-, quién es y de dónde sale", _v.get("pid") == "V-ada-ejemplo" and _f["quien"]["id"] == "V-ada-ejemplo" and _f["quien"]["cargo"] == "Founder"
      and _f["quien"]["empresa"] == "Motores SL" and _f["quien"]["ciudad"] == "Madrid" and _f["quien"]["fuente"] == "perfil público" and _f["importado"]["experiencias"] == 1, str(_f.get("quien")))
check("feed en vivo: solo gente real en conocer (de fuera y de la sala), nada del dataset; sin reactivar ni rutas",
      [c["persona"]["fuente"] for c in _f["barajas"]["conocer"]][:2] == ["perfil público", "perfil público"] and _f["barajas"]["conocer"][0]["persona"]["id"].startswith("X-")
      and any(c["persona"]["id"].startswith("S-") for c in _f["barajas"]["conocer"]) and not any(c["persona"]["id"].startswith("R") for c in _f["barajas"]["conocer"])
      and set(_f["barajas"]) == {"conocer", "eventos"},
      str({k: len(v) for k, v in _f["barajas"].items()}))
check("feed en vivo: cada tarjeta lleva motivo con fuente y primer paso; nadie real con correo",
      all(c["por_que"] and c["motivos"] and all(m["fuente"] for m in c["motivos"]) and c["primer_paso"]["mensaje"] for c in _cs)
      and not any(c["persona"]["email"].get("valor") for c in _f["barajas"]["conocer"] if c["persona"]["fuente"] != "dataset"))
check("feed en vivo: el mensaje habla a la persona en segunda persona", "porque trabajas en" in _f["barajas"]["conocer"][0]["primer_paso"]["mensaje"], _f["barajas"]["conocer"][0]["primer_paso"]["mensaje"])
check("feed en vivo: dice cuánto tardaron las tarjetas y no deja el perfil preparado dentro del motor",
      {"cards from the engine", "people outside the room"} <= {x["fuente"] for x in _v["fuentes"]} and "V-ada-ejemplo" not in M.prep)
_rk = next(k for k in S.by if not S.es_jurado(S.by[k]) and len(S.by[k]["nombre"].split()) >= 2)
_rv = _ab.persona(S, None, pid=_rk, fetch=_fetch2, guardar=False, motor=M)
check("feed en vivo: alguien de la sala también lo tiene, con su id de sala y sin salir él en sus tarjetas",
      _rv["modo"].startswith("room") and _rv["pid"] == _rk and _rv["feed"]["quien"]["id"] == _rk and not any(c.get("persona", {}).get("id") == _rk for cards in _rv["feed"]["barajas"].values() for c in cards))
check("feed en vivo: sin pedirlo, la respuesta no lleva feed ni gasta una búsqueda", "feed" not in _p)
_fetch3 = lambda q, n: [] if "-site:" in q else _filas[True] if f'"{_nom}"' in q else _filas[True] + _fuera_res  # noqa: E731  (the search returns the person too)
_v3 = _ab.persona(S, _nom, linkedin=_li, fetch=_fetch3, leer=_leer2, guardar=False, motor=M)["feed"]
check("feed en vivo: la propia persona no sale entre sus tarjetas", not any(_ab._es(_nom, c["persona"]["nombre"]) for c in _v3["barajas"]["conocer"]) and _v3["v"] == 3)


print("Segunda lectura del perfil")
_guardado_real = _ab._guardado
_kept = {"perfil": {"nombre": "Ada Ejemplo"}, "ficha": {"empresa": "Motores SL"}, "feed": {"quien": {"id": "V-ada"}},
         "menciones": [{"tipo": "X", "url": "https://x.com/ada", "sitio": "x.com"},
                       {"tipo": "GitHub", "url": "https://github.com/adaej", "sitio": "github.com", "confianza": "doubtful"},
                       {"tipo": "web", "url": "https://ada.dev/sobre", "sitio": "ada.dev", "confianza": "inferred", "evidencia": "Same full name and mentions Motores SL"}]}
_ab._guardado = lambda n, l, ref=None: (_kept, "2026-12-13T08:00:00", "row-1") if ref == "V-ada" else None
_gh = lambda u: {"name": "Ada Ejemplo", "company": "@MotoresSL", "bio": "Construyo motores", "public_repos": 12} if u.endswith("/adaej") else [
    {"name": "motor", "language": "Python", "description": "Un motor", "html_url": "https://github.com/adaej/motor"}]
_sc = lambda u: ("Sobre Ada", "# Sobre mí\nAda Ejemplo fundó Motores SL en 2020 para construir motores eléctricos.\nOtra frase sin el nombre que no cuenta para nada aquí.")
_a = _ab.ampliar(S, "V-ada", get=_gh, scrape=_sc, guardar=False)
_h = _a.get("ampliado", {}).get("hechos", [])
check("segunda lectura: abre GitHub y la web (no X), cada dato con fuente y enlace",
      _a["modo"] == "expanded" and {h["fuente"] for h in _h} == {"GitHub · github.com", "web · ada.dev"} and all(h["url"] and h["confianza"] for h in _h), str(_a)[:300])
check("segunda lectura: saca la frase que la nombra y el resumen de repos",
      any("fundó Motores SL" in h["texto"] for h in _h) and any("12 repositorios" in h["texto"] for h in _h) and "GitHub (12 repos)" in _a["ampliado"]["resumen"], _a["ampliado"]["resumen"])
check("segunda lectura: Nova Recruiter sale como no conectado, sin inventar",
      any(f["fuente"] == "Nova Recruiter" and not f["ok"] for f in _a["ampliado"]["fuentes"]))
check("segunda lectura: queda en el paquete de la app y no se repite", _a["feed"]["quien"]["ampliado"] and _ab.ampliar(S, "V-ada", get=_gh, scrape=_sc, guardar=False)["modo"] == "already expanded")
check("segunda lectura: sin nadie guardado no lee nada", _ab.ampliar(S, "V-nadie", get=_gh, scrape=_sc, guardar=False)["modo"] == "nothing found")
_ab._guardado = _guardado_real
print(f"\n{ok} ok · {fail} fallos")
sys.exit(1 if fail else 0)
