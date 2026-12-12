"""Motor de ReiNet. Determinista: decide qué tarjetas salen y por qué.

Lo usan tres sitios: scripts/build.py (web), motor/mcp_server.py (MCP) y tests/.
Lee el kit como dato (solo JSON) y los ficheros de data/. No llama a ninguna API.
Claude solo entra en preparar_mensaje() para redactar, y está desactivado (ver CLAUDE_ENABLED).
"""
import json
import re
import unicodedata
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent          # reinet/
KIT = ROOT / "data" / "kit"          # copia del kit de la organización (respuestas simuladas)
LUMA = ROOT / "data" / "luma_madrid_2026-12-12.json"
DATA = ROOT / "data"

CLAUDE_ENABLED = False   # en la versión real: redacta el mensaje; nunca elige tarjetas
HOY = "2026-12"
LEJOS = {"Hace 1-3 años", "Hace más de 3 años"}
MAX_CARDS = 5


def _norm(s):
    s = unicodedata.normalize("NFD", (s or "").lower())
    return "".join(c for c in s if unicodedata.category(c) != "Mn")


def _load(p):
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def _slug(s):
    return re.sub(r"[^a-z0-9]+", ".", _norm(s)).strip(".")


class Motor:
    def __init__(self):
        self.R = {r["id"]: r for r in _load(KIT / "respuestas.json")}
        self.H = defaultdict(list)
        for h in _load(KIT / "historial_laboral.json"):
            self.H[h["persona_id"]].append(h)
        for v in self.H.values():
            v.sort(key=lambda h: h["orden"])
        self.REL = _load(KIT / "relaciones.json")
        self.EMP = {e["empresa_id"]: e for e in _load(KIT / "empresas.json")}
        self.luma = _load(LUMA)
        self.prep = {p["id"]: p for p in _load(DATA / "perfiles_preparados.json")["perfiles"]}
        self.adj = defaultdict(list)
        for r in self.REL:
            self.adj[r["persona_a"]].append((r["persona_b"], r))
            self.adj[r["persona_b"]].append((r["persona_a"], r))
        self.current = defaultdict(list)          # empresa_id -> [pid] trabajando hoy
        for pid, hs in self.H.items():
            for h in hs:
                if h["actual"] == "Sí" and h["empresa_id"]:
                    self.current[h["empresa_id"]].append(pid)

    # ---------- utilidades ----------
    def cur(self, pid):
        hs = [h for h in self.H[pid] if h["actual"] == "Sí"]
        return ([h for h in hs if h["empresa_id"]] or hs or [None])[0]

    def p26(self, pid):
        return re.findall(r"\((E\d+)\)", self.R[pid]["p26_empresas_objetivo"] or "")

    def email_ficticio(self, pid):
        return f"{_slug(self.R[pid]['nombre_ficticio'])}.{pid.lower()}@ejemplo.invalid"

    def persona(self, pid):
        r = self.R[pid]
        c = self.cur(pid)
        return {"id": pid, "nombre": r["nombre_ficticio"], "rol": r["rol_actual"], "ciudad": r["ciudad"],
                "area": r["area"], "sector": r["sector"], "seniority": r["seniority"],
                "empresa": c["empresa"] if c else None,
                "email": {"valor": self.email_ficticio(pid), "tipo": "ficticio",
                          "fuente": "Email de ejemplo inventado (dominio .invalid): el dataset no trae emails"},
                "fuente": "dataset"}

    def relation(self, a, b):
        return next((r for o, r in self.adj[a] if o == b), None)

    # ---------- barajas ----------
    def reactivar(self, pid):
        if pid in self.prep:
            return self._prep_reactivar(pid)
        targets = set(self.p26(pid))
        cards = []
        for other, rel in self.adj[pid]:
            lejos = rel["ultimo_contacto"] in LEJOS
            trabajo = rel["tipo_relacion"] in ("Excompañeros/as", "Cliente o proveedor", "Compañeros/as de estudios")
            if not (lejos or (trabajo and rel["ultimo_contacto"] != "Este mes")):
                continue
            o = self.R[other]
            c = self.cur(other)
            motivos = []
            if c and c["empresa_id"] in targets:
                motivos.append({"texto": f"Trabaja hoy en {c['empresa']}, que está en tu lista de empresas objetivo",
                                "fuente": "dataset", "campo": "historial_laboral.actual + tu p26_empresas_objetivo", "peso": 5, "gancho": f"he visto que estás en {c['empresa']}, que es justo una de las empresas donde me gustaría trabajar"})
            if (o["p23_contratando"] or "").startswith("Sí"):
                motivos.append({"texto": f"Está contratando ({o['p23_contratando'].lower()})", "fuente": "dataset",
                                "campo": "p23_contratando", "peso": 4, "gancho": "he visto que estáis contratando"})
            if c and c["inicio"] >= "2025-06":
                motivos.append({"texto": f"Cambió de puesto: {c['puesto']} en {c['empresa']} desde {c['inicio']}",
                                "fuente": "dataset", "campo": "historial_laboral.inicio", "peso": 3, "gancho": f"he visto que empezaste como {c['puesto']} en {c['empresa']}: ¡enhorabuena!"})
            if "Presentar a gente de mi red" in (o["p22_puede_ayudar"] or ""):
                motivos.append({"texto": "Se ofrece a presentar gente de su red", "fuente": "dataset",
                                "campo": "p22_puede_ayudar", "peso": 2, "gancho": "me acordé de que te gusta presentar gente"})
            if not motivos:
                continue
            score = sum(m["peso"] for m in motivos) + (2 if lejos else 0) + (1 if trabajo else 0)
            cards.append({
                "baraja": "reactivar", "id": f"rea-{pid}-{other}", "persona": self.persona(other), "score": score,
                "titular": f"Hace {rel['ultimo_contacto'].replace('Hace ', '').lower()} que no habláis",
                "contexto": [{"texto": f"{rel['tipo_relacion']} · {rel['contexto']} · desde {rel['desde']}", "fuente": "dataset", "campo": "relaciones"},
                             {"texto": f"Último contacto: {rel['ultimo_contacto'].lower()} · ¿le pedirías un favor? {rel['confianza_para_pedir_ayuda']}",
                              "fuente": "dataset", "campo": "relaciones.ultimo_contacto / confianza_para_pedir_ayuda"}],
                "motivos": motivos,
                "por_que": "Motivo para escribir hoy: " + motivos[0]["texto"].lower(),
            })
        return self._top(cards)

    def conocer(self, pid, empresa=None):
        if pid in self.prep:
            return self._prep_conocer(pid)
        r = self.R[pid]
        if empresa:
            ids = [eid for eid, e in self.EMP.items() if _norm(empresa) in _norm(e["nombre"])] or [empresa]
        else:
            ids = self.p26(pid)
        known = {o for o, _ in self.adj[pid]}
        cards = []
        for eid in ids:
            e = self.EMP.get(eid)
            for other in self.current.get(eid, []):
                if other == pid:
                    continue
                motivos = [{"texto": f"Trabaja hoy en {e['nombre']} ({e['area']}), que está en tu lista", "fuente": "dataset",
                            "campo": "historial_laboral.actual + p26_empresas_objetivo", "peso": 4}]
                camino, score = None, 4
                if other in known:
                    rel = self.relation(pid, other)
                    camino = {"tipo": "directo", "texto": f"Ya os conocéis: {rel['tipo_relacion'].lower()}", "fuente": "dataset", "campo": "relaciones"}
                    score += 3
                else:
                    for mid, rel1 in self.adj[pid]:
                        rel2 = self.relation(mid, other)
                        if rel2:
                            m = self.R[mid]
                            camino = {"tipo": "dos_saltos", "via": self.persona(mid),
                                      "texto": f"Te puede presentar {m['nombre_ficticio']} ({mid}): a ti te conoce de «{rel1['tipo_relacion'].lower()}» y a él/ella de «{rel2['tipo_relacion'].lower()}»",
                                      "fuente": "dataset", "campo": "relaciones (dos saltos)"}
                            score += 2
                            break
                if not camino:
                    camino = {"tipo": "frio", "texto": "Sin nadie en común: el agente prepara un primer mensaje en frío con motivo concreto", "fuente": "preparado", "campo": "motor"}
                o = self.R[other]
                if "Preparar entrevistas" in (o["p22_puede_ayudar"] or ""):
                    motivos.append({"texto": "Se ofrece a preparar entrevistas", "fuente": "dataset", "campo": "p22_puede_ayudar", "peso": 2})
                    score += 2
                cards.append({"baraja": "conocer", "id": f"con-{pid}-{other}", "persona": self.persona(other), "score": score,
                              "titular": f"Está dentro de {e['nombre']}", "contexto": [camino], "camino": camino["tipo"],
                              "motivos": motivos, "por_que": motivos[0]["texto"]})
        if len(cards) < 3 and not empresa:     # completa con gente de tu mismo perfil
            for oid, o in self.R.items():
                if oid == pid or oid in known or o["area"] != r["area"] or o["ciudad"] != r["ciudad"]:
                    continue
                cards.append({"baraja": "conocer", "id": f"con-{pid}-{oid}", "persona": self.persona(oid), "score": 2,
                              "titular": "Tu mismo perfil, en tu ciudad", "camino": "frio",
                              "contexto": [{"texto": "No os conocéis", "fuente": "dataset", "campo": "relaciones"}],
                              "motivos": [{"texto": f"Mismo sector ({o['area']}) y misma ciudad ({o['ciudad']})", "fuente": "dataset", "campo": "area, ciudad", "peso": 2},
                                          {"texto": f"Puede ayudarte con: {o['p22_tema_mentoria']}", "fuente": "dataset", "campo": "p22_tema_mentoria", "peso": 1}],
                              "por_que": "Hace lo mismo que tú en tu ciudad y no os conocéis"})
                if len(cards) >= MAX_CARDS:
                    break
        return self._top(cards)

    def rutas(self, pid, destino=None):
        if pid in self.prep:
            return self._prep_rutas(pid)
        r = self.R[pid]
        if destino:
            dest = {eid for eid, e in self.EMP.items() if _norm(destino) in _norm(e["nombre"])}
            dest_txt = destino
        else:
            dest = set(self.p26(pid))
            dest_txt = "tus empresas objetivo"
        cards = []
        for oid, hs in self.H.items():
            if oid == pid:
                continue
            for i, h in enumerate(hs):
                hit = h["empresa_id"] in dest or (destino and _norm(destino) in _norm(h["puesto"]))
                if not hit or i == 0:
                    continue
                prev = hs[:i]
                same_start = any(p["area"] == r["area"] for p in prev)
                etapas = [{"empresa": p["empresa"], "puesto": p["puesto"], "desde": p["inicio"], "hasta": p["fin"] or "hoy"} for p in hs[: i + 1]]
                score = 3 + (3 if same_start else 0) + (1 if oid in {o for o, _ in self.adj[pid]} else 0)
                cards.append({"baraja": "rutas", "id": f"rut-{pid}-{oid}-{i}", "persona": self.persona(oid), "score": score,
                              "titular": f"Llegó a {h['empresa']} como {h['puesto']}",
                              "etapas": etapas,
                              "contexto": [{"texto": f"{len(etapas)} etapas hasta llegar", "fuente": "dataset", "campo": "historial_laboral"}],
                              "motivos": [{"texto": f"Hizo el camino hacia {dest_txt}" + (f", empezando como tú en {r['area']}" if same_start else ""),
                                           "fuente": "dataset", "campo": "historial_laboral", "peso": score}],
                              "por_que": f"Ya hizo el camino que buscas: {prev[-1]['puesto']} → {h['puesto']}"})
                break
        return self._top(cards)

    def eventos(self, pid):
        words = set()
        if pid in self.prep:
            p = self.prep[pid]
            src = " ".join(p.get("temas", [])) + " " + p.get("cargo", "")
            ciudad = p.get("ciudad") or "Madrid"
        else:
            r = self.R[pid]
            src = " ".join([r["sector"], r["area"], r["rol_actual"], r["p10_objetivos"], r["p07_comunidades"] or ""])
            ciudad = r["ciudad"]
        words = {w for w in re.findall(r"[a-z0-9]{3,}", _norm(src))}
        TAGS = {"ai": {"ia", "ai", "inteligencia", "claude", "datos", "tecnologia", "software", "desarrolladores", "producto", "startups", "founders"},
                "builders": {"emprend", "cofundador", "socios", "startups", "founders", "producto", "inversion", "tecnologia"},
                "imagen": {"visibilidad", "marca", "comunicacion", "marketing", "imagen", "moda"},
                "run": {"correr", "running", "deporte", "salud"},
                "cultura": {"cultura", "lectura", "literatura", "editorial", "arte", "vecindad", "barrio"},
                "social": {"conocer", "ciudad", "gente"}}
        def tags_of(e):
            n = _norm(e["nombre"] + " " + (e.get("calendario") or ""))
            t = set()
            if re.search(r"\b(ai|grok|bot|builders|founders)\b", n): t |= {"ai", "builders"}
            if "imagen" in n: t.add("imagen")
            if re.search(r"\brun\b|sweat", n): t.add("run")
            if re.search(r"lectura|vecindad|bisagra", n): t.add("cultura")
            if re.search(r"market|social|christmas|navidad|girls|wreaths|baile", n): t.add("social")
            return t
        cards = []
        for e in self.luma["eventos"]:
            matched = [t for t in sorted(tags_of(e)) if words & TAGS[t] or any(w.startswith(k) for w in words for k in TAGS[t] if len(k) > 4)]
            score = 3 * len(matched) + (1 if e.get("inscritos", 0) >= 15 else 0)
            if not matched:
                continue
            why = {"ai": "IA y producto", "builders": "emprender y startups", "imagen": "visibilidad", "run": "deporte",
                   "cultura": "cultura", "social": "conocer gente en tu ciudad"}
            cards.append({"baraja": "eventos", "id": f"eve-{pid}-{e['url'].rsplit('/', 1)[-1]}", "score": score, "evento": e,
                          "titular": e["nombre"],
                          "contexto": [{"texto": f"{e['inicio'][:10]} · {e['lugar']} · {e.get('inscritos', 0)} inscritos · {'gratis' if e.get('gratis') else 'de pago'}",
                                        "fuente": "luma", "campo": e["url"]}],
                          "motivos": [{"texto": "Encaja con lo que buscas: " + ", ".join(why[t] for t in matched), "fuente": "preparado",
                                       "campo": "cruce de palabras clave (motor)", "peso": score}]
                          + ([{"texto": f"Ojo: es en Madrid y tú estás en {ciudad}", "fuente": "dataset", "campo": "ciudad", "peso": 0}] if ciudad != "Madrid" else []),
                          "por_que": "Evento real de esta semana en Madrid"})
        return self._top(cards)

    # Encaje = puntos del motor / máximo posible en esa baraja (suma de los pesos de todos sus motivos).
    MAX_SCORE = {"reactivar": 17, "conocer": 11, "rutas": 7, "eventos": 7}

    def enrich(self, pid, deck, cards):
        for c in cards:
            mx = self.MAX_SCORE[deck]
            if pid in self.prep and deck == "reactivar":
                c["encaje"] = None   # les une el evento, no un cruce de datos: no se inventa un porcentaje
            else:
                c["encaje"] = {"pct": round(100 * min(c["score"], mx) / mx), "puntos": c["score"], "max": mx,
                               "como": "Suma de los pesos de los motivos comprobados, sobre el máximo posible en esta baraja. Lo calcula el código, no la IA."}
            p = c.get("persona")
            if p and p.get("id", "").startswith("R"):
                p["social"] = self.social_dataset(pid, p["id"])
        return cards

    def feed(self, pid):
        b = {"reactivar": self.reactivar(pid), "conocer": self.conocer(pid), "rutas": self.rutas(pid), "eventos": self.eventos(pid)}
        return {"quien": self.quien(pid), "importado": self.importado(pid), "barajas": {k: self.enrich(pid, k, v) for k, v in b.items()}}

    def importado(self, pid):
        """Resumen de «importar tu perfil en un paso» (en la demo, desde el dataset o el perfil preparado)."""
        if pid in self.prep:
            q = self.prep[pid]
            n = len((q.get("social") or {}).get("publica", []))
            return {"experiencias": None, "contactos": None, "publicaciones": n, "fuente": "perfil público" if q["grupo"] == "jurado" else "preparado"}
        return {"experiencias": len(self.H[pid]), "contactos": len(self.adj[pid]), "empresas_objetivo": len(self.p26(pid)), "fuente": "dataset"}

    def social_dataset(self, viewer, pid):
        """Ficha tipo red social de una persona del dataset: todo ficticio y marcado, salvo lo que sale del dataset."""
        r = self.R[pid]
        sl = _slug(r["nombre_ficticio"]).replace(".", "")
        comun = []
        if viewer in self.R:
            mutual = {o for o, _ in self.adj[pid]} & {o for o, _ in self.adj[viewer]}
            if mutual:
                comun.append({"texto": f"{len(mutual)} contacto(s) en común: " + ", ".join(self.R[m]["nombre_ficticio"] for m in sorted(mutual)[:3]),
                              "fuente": "dataset", "campo": "relaciones"})
            mine = {h["empresa_id"]: h["empresa"] for h in self.H[viewer] if h["empresa_id"]}
            shared = [mine[h["empresa_id"]] for h in self.H[pid] if h["empresa_id"] in mine]
            if shared:
                comun.append({"texto": "Habéis pasado por " + ", ".join(sorted(set(shared))), "fuente": "dataset", "campo": "historial_laboral"})
            if r["ciudad"] == self.R[viewer]["ciudad"]:
                comun.append({"texto": f"Los dos en {r['ciudad']}", "fuente": "dataset", "campo": "ciudad"})
        return {
            "email": {"valor": self.email_ficticio(pid), "fuente": "ficticio"},
            "instagram": {"valor": f"@{sl}.{pid.lower()}", "fuente": "ficticio"},
            "linkedin": {"valor": f"linkedin.com/in/ejemplo-{pid.lower()}", "fuente": "ficticio"},
            "zona": {"valor": r["ciudad"], "fuente": "dataset", "campo": "ciudad"},
            "publica": [x for x in [
                {"texto": "Ayuda con: " + r["p22_tema_mentoria"], "fuente": "dataset", "campo": "p22_tema_mentoria"} if r["p22_tema_mentoria"] else None,
                {"texto": "Está en: " + r["p07_comunidades"], "fuente": "dataset", "campo": "p07_comunidades"} if r["p07_comunidades"] else None] if x],
            "en_comun": comun,
        }

    # ---------- lado empresa: recruiters, empresas y organizadores ----------
    BUSCAR_PESOS = {"rol_actual": 3, "area": 2, "sector": 2, "p22_tema_mentoria": 1, "p07_comunidades": 1, "trayectoria": 1}
    BUSCAR_LABEL = {"rol_actual": "Rol", "area": "Área", "sector": "Sector", "p22_tema_mentoria": "Ayuda con", "p07_comunidades": "Comunidades", "trayectoria": "Trayectoria"}
    STOP = {"de", "del", "la", "el", "en", "y", "o", "a", "con", "para", "los", "las", "un", "una", "que", "por"}

    def buscar_perfiles(self, consulta, ciudad=None, limite=8):
        """Perfiles del dataset para una empresa, un recruiter o un organizador de eventos.
        Determinista: cuenta coincidencias de la consulta en campos del dataset, con pesos fijos."""
        toks = [t for t in re.findall(r"[a-z0-9+#]+", _norm(consulta)) if t not in self.STOP and len(t) > 1]
        out = []
        for pid, r in self.R.items():
            if ciudad and _norm(ciudad) not in _norm(r["ciudad"]):
                continue
            motivos, pts = [], 0
            for campo, w in self.BUSCAR_PESOS.items():
                txt = _norm(r.get(campo) or "")
                hits = [t for t in toks if re.search(r"(?<![a-z0-9])" + re.escape(t), txt)]   # inicio de palabra
                if hits:
                    pts += w * len(hits)
                    motivos.append({"texto": f"{self.BUSCAR_LABEL[campo]}: {r[campo][:110] + ('…' if len(r[campo]) > 110 else '')}", "fuente": "dataset", "campo": campo})
            if not pts:
                continue
            abierto = r["p01_situacion_laboral"] in ("Empleado/a y buscando cambio", "Buscando empleo")
            if abierto:
                pts += 1
                motivos.append({"texto": "Abierto a cambio: " + r["p01_situacion_laboral"], "fuente": "dataset", "campo": "p01_situacion_laboral"})
            mx = sum(self.BUSCAR_PESOS.values()) * max(1, len(toks)) + 1
            out.append({"id": f"bus-{pid}", "baraja": "buscar", "titular": r["rol_actual"], "score": pts,
                        "consulta": consulta,
                        "por_que": "Coincide con «" + consulta + "» en " + ", ".join(self.BUSCAR_LABEL[m["campo"]].lower() for m in motivos if m["campo"] in self.BUSCAR_LABEL),
                        "persona": dict(self.persona(pid), social=self.social_dataset(None, pid)),
                        "como_escribirle": {"texto": r["p25_que_te_hace_contestar"], "fuente": "dataset", "campo": "p25_que_te_hace_contestar"},
                        "encaje": {"pct": round(100 * min(pts, mx) / mx), "puntos": pts, "max": mx,
                                   "como": "Coincidencias de tu búsqueda por campo (rol 3, área 2, sector 2, mentoría, comunidades y trayectoria 1) + 1 si está abierto a cambio. Lo calcula el código."},
                        "motivos": motivos, "contexto": [{"texto": "Cómo escribirle: " + (r["p25_que_te_hace_contestar"] or "sin dato"), "fuente": "dataset", "campo": "p25_que_te_hace_contestar"}]})
        out.sort(key=lambda c: (-c["score"], c["id"]))
        return out[:limite]

    def quien(self, pid):
        if pid in self.prep:
            p = dict(self.prep[pid]); p["fuente"] = "preparado"
            return p
        return self.persona(pid)

    def _top(self, cards):
        cards.sort(key=lambda c: (-c["score"], c["id"]))
        seen, out = set(), []
        for c in cards:
            k = c.get("persona", {}).get("id") or c["id"]
            if k in seen:
                continue
            seen.add(k); out.append(c)
            if len(out) >= MAX_CARDS:
                break
        return out

    # ---------- perfiles preparados (jurado y equipo) ----------
    def _prep_person(self, q):
        return {"id": q["id"], "nombre": q["nombre"], "rol": q.get("cargo", ""), "empresa": q.get("empresa", ""),
                "ciudad": q.get("ciudad", ""), "email": q.get("email") or {"valor": None, "tipo": "no_publicado",
                "fuente": "No consta un email publicado por la persona: contacto por su perfil público"},
                "perfil": q.get("perfil"), "social": q.get("social"), "fuente": "perfil público" if q["grupo"] == "jurado" else "preparado"}

    def _prep_reactivar(self, pid):
        me = self.prep[pid]
        cards = []
        for q in self.prep.values():
            if q["id"] == pid or q["grupo"] != me["grupo"] or q.get("vacio"):
                continue
            mot = me.get("motivo_grupo") or "Coincidís el 13-dic en el hackathon Claude Community × Nova"
            cards.append({"baraja": "reactivar", "id": f"rea-{pid}-{q['id']}", "persona": self._prep_person(q), "score": 5,
                          "titular": f"{q.get('cargo','')} · {q.get('empresa','')}",
                          "contexto": [{"texto": t, "fuente": "perfil público", "campo": q.get("perfil") or ""} for t in q.get("temas", [])[:2]],
                          "motivos": [{"texto": mot, "fuente": me.get("fuente_grupo", "perfil público"), "campo": me.get("url_grupo", ""), "peso": 5}],
                          "por_que": mot})
        return self._top(cards)

    def _prep_conocer(self, pid):
        me = self.prep[pid]
        want = me.get("busca_en_dataset", {})
        cards = []
        for oid, o in self.R.items():
            score, mot = 0, []
            if want.get("contrata") and (o["p23_contratando"] or "").startswith("Sí"):
                score += 3; mot.append({"texto": f"Está contratando ({o['p23_contratando'].lower()})", "fuente": "dataset", "campo": "p23_contratando", "peso": 3})
            if want.get("usa_ia") and o["p20_usa_ia"] == "Sí, casi siempre":
                score += 2; mot.append({"texto": "Usa IA casi siempre para escribir o buscar trabajo", "fuente": "dataset", "campo": "p20_usa_ia", "peso": 2})
            if want.get("area") and o["area"] == want["area"]:
                score += 2; mot.append({"texto": f"Trabaja en {o['area']}", "fuente": "dataset", "campo": "area", "peso": 2})
            if want.get("tema") and re.search(want["tema"], _norm(o["p17_herramienta_ideal"] or "")):
                score += 3; mot.append({"texto": "Describe la herramienta que querría: «" + o["p17_herramienta_ideal"][:110] + "…»", "fuente": "dataset", "campo": "p17_herramienta_ideal", "peso": 3})
            if score >= 4:
                cards.append({"baraja": "conocer", "id": f"con-{pid}-{oid}", "persona": self.persona(oid), "score": score, "camino": "frio",
                              "titular": "Persona del dataset que encaja contigo", "contexto": [{"texto": "Persona simulada del kit del hackathon", "fuente": "dataset", "campo": "respuestas"}],
                              "motivos": mot, "por_que": mot[0]["texto"]})
        return self._top(cards)

    def _prep_rutas(self, pid):
        cards = []
        for oid, hs in self.H.items():
            areas = [h["area"] for h in hs]
            if len(hs) >= 3 and areas[-1] == "Tecnología" and areas[0] != "Tecnología":
                etapas = [{"empresa": h["empresa"], "puesto": h["puesto"], "desde": h["inicio"], "hasta": h["fin"] or "hoy"} for h in hs]
                cards.append({"baraja": "rutas", "id": f"rut-{pid}-{oid}", "persona": self.persona(oid), "score": len(hs), "etapas": etapas,
                              "titular": f"De {areas[0]} a Tecnología",
                              "contexto": [{"texto": f"{len(hs)} etapas", "fuente": "dataset", "campo": "historial_laboral"}],
                              "motivos": [{"texto": "Cambió de sector hacia tecnología: el tipo de perfil que un buscador de talento suele pasar por alto", "fuente": "dataset", "campo": "historial_laboral.area", "peso": 3}],
                              "por_que": f"Ruta {areas[0]} → Tecnología"})
        return self._top(cards)

    # ---------- primer paso ----------
    def preparar_mensaje(self, pid, card):
        p = card.get("persona") or {}
        nombre = (p.get("nombre") or "").split(" ")[0]
        m = (card.get("motivos") or [{"texto": ""}])[0]["texto"]
        b = card["baraja"]
        quien = None if b == "buscar" else self.quien(pid)
        if b == "buscar":
            txt = (f"Hola {nombre}, te escribo desde [tu empresa o tu evento]. Busco a alguien con tu perfil ({card['titular']}) "
                   f"para [el proyecto, el puesto o la charla]. ¿Te encaja hablarlo 15 minutos esta semana? Si no es para ti, no pasa nada.")
        elif b == "reactivar":
            g = card["motivos"][0].get("gancho") or m.lower()
            txt = f"Hola {nombre}, ¡cuánto tiempo! Te escribo porque {g}. ¿Te apetece un café de 20 minutos estas semanas y me cuentas qué tal te va?"
        elif b == "conocer":
            via = card["contexto"][0]
            pre = f"{via['via']['nombre'].split(' ')[0]} me habló de ti. " if via.get("tipo") == "dos_saltos" else ""
            txt = f"Hola {nombre}, soy {quien['nombre'].split(' ')[0]}. {pre}Te escribo porque {m[0].lower() + m[1:]}. ¿Te puedo hacer dos preguntas concretas sobre cómo es trabajar ahí?"
        elif b == "rutas":
            txt = f"Hola {nombre}, soy {quien['nombre'].split(' ')[0]}. He visto tu camino ({card['por_que'].split(': ',1)[-1]}) y es justo el que quiero hacer. ¿Qué fue lo que más te ayudó en ese salto?"
        else:
            e = card["evento"]
            txt = f"Me apunto a «{e['nombre']}» ({e['inicio'][:10]}). Enlace: {e['url']}"
        return {"mensaje": txt, "lo_envia": "la persona, nunca el agente", "redactado_por": "plantilla determinista",
                "claude": {"activo": CLAUDE_ENABLED, "nota": "Desactivado: sin clave. En la versión real Claude reescribe este texto con el tono de la persona; no cambia qué tarjeta sale ni por qué."},
                "para": p.get("email")}

    # ---------- cifras del kit ----------
    def cifras(self):
        buscan = [r for r in self.R.values() if r["p01_situacion_laboral"] in ("Empleado/a y buscando cambio", "Buscando empleo")]
        ever = defaultdict(set)
        for opid, hs in self.H.items():
            for h in hs:
                if h["empresa_id"]:
                    ever[h["empresa_id"]].add(opid)

        def count(src):
            n = d = t = 0
            for r in buscan:
                pid = r["id"]
                inside = {o for eid in self.p26(pid) for o in src.get(eid, []) if o != pid}
                if not inside:
                    continue
                n += 1
                known = {o for o, _ in self.adj[pid]}
                if inside & known:
                    d += 1
                elif any(self.relation(m, o) for m in known for o in inside):
                    t += 1
            return n, d, t
        hoy = count(self.current)
        alguna = count(ever)
        con_dentro = directo = dos = 0
        for r in []:
            pid = r["id"]
            inside = set()
            if not inside:
                continue
            con_dentro += 1
            known = {o for o, _ in self.adj[pid]}
            if inside & known:
                directo += 1
            elif any(self.relation(m, o) for m in known for o in inside):
                dos += 1
        lejos = sum(1 for r in self.REL if r["ultimo_contacto"] in LEJOS)
        nofavor = sum(1 for r in self.REL if r["confianza_para_pedir_ayuda"] == "No")
        trabajo = sum(1 for r in self.REL if r["tipo_relacion"] in ("Excompañeros/as", "Cliente o proveedor"))
        canal = defaultdict(int)
        for r in self.R.values():
            canal[r["p06_canal_mas_util"]] += 1
        timidos = sum(1 for r in buscan if r["p15_comodidad_networking"] in (1, 2, "1", "2"))
        return {"buscan": len(buscan),
                "hoy": {"con_alguien": hoy[0], "directo": hoy[1], "dos_saltos": hoy[2], "def": "alguien del dataset trabaja HOY en una empresa de su P26"},
                "alguna_vez": {"con_alguien": alguna[0], "directo": alguna[1], "dos_saltos": alguna[2], "def": "alguien del dataset ha trabajado ALGUNA VEZ en una empresa de su P26"},
                "relaciones": len(self.REL), "mas_de_un_ano": lejos, "no_pedirian_favor": nofavor, "excompaneros_o_clientes": trabajo,
                "canal_antiguos_companeros": canal.get("Antiguos compañeros de trabajo", 0), "canal_linkedin": canal.get("LinkedIn", 0),
                "timidos_entre_los_que_buscan": timidos,
                "fuentes": "p01, p26, historial_laboral.actual, relaciones, p06, p15"}
