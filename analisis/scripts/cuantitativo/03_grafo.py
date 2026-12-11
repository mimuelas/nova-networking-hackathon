"""Block 6: relationship graph, warm paths to target companies, supply/demand matching, latent coworker ties."""
import sys, os, collections, itertools
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

R, H, E, L = load(sys.argv[1])
N = len(R)
C = collections.Counter
byid = {r["id"]: r for r in R}
ename = {e["empresa_id"]: e for e in E}
RECRUITERS = {"R062", "R151", "R156", "R157", "R167", "R170", "R186", "R198"}
TRUST_RANK = {"Sí": 2, "Quizá": 1, "No": 0}
CLOSE_RANK = {"Fuerte": 2, "Media": 1, "Débil": 0}
SEN_RANK = {s: i for i, s in enumerate(SEN_ORDER)}
NOW = "2026-12"

# ---------- graph
adj = collections.defaultdict(dict)
for e in L:
    a, b = e["persona_a"], e["persona_b"]
    adj[a][b] = e; adj[b][a] = e

print("## BLOQUE 6 · Grafo")
deg = {r["id"]: len(adj.get(r["id"], {})) for r in R}
dv = list(deg.values())
print(f"\nAristas: {len(L)}; personas con grado 0: {sum(1 for x in dv if x == 0)} de 200; grado mediana {median(dv)}, media {mean(dv)}, máx {max(dv)}")
print("Distribución de grado:", sorted(C(dv).items()))
print("Grado 1-2:", sum(1 for x in dv if 1 <= x <= 2), "| grado >=6:", sum(1 for x in dv if x >= 6))
print("Top grado:", sorted(deg.items(), key=lambda kv: -kv[1])[:10])
print("Grado medio recruiters:", mean([deg[i] for i in RECRUITERS]), "| resto:", mean([deg[i] for i in deg if i not in RECRUITERS]))
# components
seen, comps = set(), []
for p in deg:
    if p in seen: continue
    st, comp = [p], set()
    while st:
        x = st.pop()
        if x in comp: continue
        comp.add(x); st.extend(adj.get(x, {}).keys())
    seen |= comp; comps.append(comp)
print("Componentes conexas (tamaños):", sorted((len(c) for c in comps), reverse=True)[:10], "| nº componentes:", len(comps))
comp_of = {p: i for i, c in enumerate(comps) for p in c}

for k in ["tipo_relacion", "cercania", "confianza_para_pedir_ayuda", "ultimo_contacto"]:
    table(f"Relaciones por {k}", C(e[k] for e in L).most_common(), len(L), ("Valor", "Relaciones"))
UC = ["Este mes", "Hace 1-6 meses", "Hace 6-12 meses", "Hace 1-3 años", "Hace más de 3 años"]
dormant = [e for e in L if e["ultimo_contacto"] in ("Hace 1-3 años", "Hace más de 3 años")]
print(f"\nDormidas (>1 año sin hablar): {len(dormant)} de {len(L)}; >3 años: {sum(1 for e in L if e['ultimo_contacto']=='Hace más de 3 años')}. (La escala no permite cortar exactamente en 2 años.)")
print("Dormidas por confianza:", C(e["confianza_para_pedir_ayuda"] for e in dormant).most_common())
print("Dormidas por tipo:", C(e["tipo_relacion"] for e in dormant).most_common())

def xt(title, rowk, colk, cols):
    g = collections.defaultdict(C)
    for e in L: g[e[rowk]][e[colk]] += 1
    print(f"\n### {title}")
    print("| " + rowk + " | N | " + " | ".join(cols) + " |"); print("|---|---|" + "---|" * len(cols))
    for k in sorted(g, key=lambda k: -sum(g[k].values())):
        print(f"| {k} | {sum(g[k].values())} | " + " | ".join(str(g[k][c]) for c in cols) + " |")
xt("Tipo de relación × confianza", "tipo_relacion", "confianza_para_pedir_ayuda", ["Sí", "Quizá", "No"])
xt("Tipo de relación × último contacto", "tipo_relacion", "ultimo_contacto", UC)
xt("Confianza × último contacto", "confianza_para_pedir_ayuda", "ultimo_contacto", UC)
xt("Cercanía × confianza", "cercania", "confianza_para_pedir_ayuda", ["Sí", "Quizá", "No"])
trusted = {p: sum(1 for q, e in adj.get(p, {}).items() if e["confianza_para_pedir_ayuda"] == "Sí") for p in deg}
print(f"\nPersonas sin NINGUNA relación con confianza 'Sí': {sum(1 for v in trusted.values() if v == 0)} de 200; con 'Sí' o 'Quizá': {sum(1 for p in deg if any(e['confianza_para_pedir_ayuda']!='No' for e in adj.get(p,{}).values()))} de 200")

# ---------- employment
stints = collections.defaultdict(list)       # company -> [(person, inicio, fin, actual)]
for h in H:
    if h["empresa_id"]:
        stints[h["empresa_id"]].append((h["persona_id"], h["inicio"], h["fin"] or NOW, h["actual"] == "Sí", h))
worked = collections.defaultdict(dict)       # company -> {person: is_current}
for c, ss in stints.items():
    for p, i, f, cur, _ in ss:
        worked[c][p] = worked[c].get(p, False) or cur
print(f"\nEmpresas con alguna etapa en el historial: {len(stints)} de {len(E)}; con 2+ personas distintas: {sum(1 for c in worked if len(worked[c])>=2)}")

# ---------- warm paths to target companies
targets = {r["id"]: p26_ids(r["p26_empresas_objetivo"]) for r in R}
print("\n### Camino a la empresa objetivo (P26)")
with_t = [p for p in targets if targets[p]]
allt = [t for p in with_t for t in targets[p]]
print(f"Personas con al menos una empresa objetivo: {len(with_t)} de 200; pares persona-empresa: {len(allt)}; empresas objetivo distintas: {len(set(allt))}")
print("Nº objetivos por persona:", sorted(C(len(v) for v in targets.values()).items()))
print("Empresas objetivo distintas con algún insider (alguien de los 200 que trabaja o trabajó ahí):", sum(1 for t in set(allt) if worked.get(t)), "de", len(set(allt)))
print("Top empresas objetivo:", [(t, ename[t]["nombre"], c, len(worked.get(t, {}))) for t, c in C(allt).most_common(10)])

def best_trust(es):
    return max(es, key=lambda x: x[0])

def paths_for(p, t, graph):
    """Return (self, one_hop, two_hop) lists for person p and company t."""
    ins = {q: cur for q, cur in worked.get(t, {}).items() if q != p}
    selfw = p in worked.get(t, {})
    one = [(q, ins[q], graph[p][q]) for q in graph.get(p, {}) if q in ins]
    two = []
    for m, e1 in graph.get(p, {}).items():
        for q, e2 in graph.get(m, {}).items():
            if q != p and q in ins and q not in graph.get(p, {}):
                two.append((m, q, ins[q], e1, e2))
    return selfw, ins, one, two

def tr(e): return TRUST_RANK[e["confianza_para_pedir_ayuda"]]

def analyse(graph, label, verbose=True):
    pair_cat = C(); person_cat = {}; best = {}
    for p in with_t:
        cats = []
        for t in targets[p]:
            selfw, ins, one, two = paths_for(p, t, graph)
            if one: cats.append(1); pair_cat["1 salto"] += 1
            elif two: cats.append(2); pair_cat["2 saltos"] += 1
            elif ins: cats.append(3); pair_cat["insider existe, no alcanzable a <=2"] += 1
            else: cats.append(4); pair_cat["sin insider en el dataset"] += 1
            if selfw: pair_cat["(la propia persona trabajó ahí)"] += 1
            # best path record per person
            if one:
                q, cur, e = max(one, key=lambda x: (tr(x[2]), x[1]))
                cand = (1, tr(e), tr(e), t, (q,), (e,), cur)
            elif two:
                m, q, cur, e1, e2 = max(two, key=lambda x: (min(tr(x[3]), tr(x[4])), tr(x[3]), x[2]))
                cand = (2, min(tr(e1), tr(e2)), tr(e1), t, (m, q), (e1, e2), cur)
            else:
                continue
            old = best.get(p)
            key = lambda c: (-c[0], c[1], c[2], c[6])
            if old is None or key(cand) > key(old): best[p] = cand
        person_cat[p] = min(cats)
    names = {1: "insider a 1 salto", 2: "insider a 2 saltos (no a 1)", 3: "insider en el dataset pero a >2 saltos o desconectado", 4: "ninguna empresa objetivo tiene insider en el dataset"}
    pc = C(person_cat.values())
    print(f"\n#### {label}: personas (mejor caso entre sus objetivos), de {len(with_t)} con P26")
    print("| Categoría | Personas |\n|---|---|")
    for k in (1, 2, 3, 4): print(f"| {names[k]} | {pc[k]} |")
    print(f"Pares persona-empresa ({len(allt)}):", dict(pair_cat))
    if verbose:
        inv = {v: k for k, v in TRUST_RANK.items()}
        b1 = [b for b in best.values() if b[0] == 1]; b2 = [b for b in best.values() if b[0] == 2]
        print(f"Mejor camino a 1 salto ({len(b1)} personas), confianza con el insider:", C(inv[b[1]] for b in b1).most_common(),
              "| cercanía:", C(b[5][0]["cercania"] for b in b1).most_common(), "| insider actual:", sum(1 for b in b1 if b[6]))
        print(f"Mejor camino a 2 saltos ({len(b2)} personas): confianza 1er tramo (persona→intermediario):", C(inv[b[2]] for b in b2).most_common(),
              "| confianza mínima de los 2 tramos:", C(inv[b[1]] for b in b2).most_common(),
              "| cercanía 1er tramo:", C(b[5][0]["cercania"] for b in b2).most_common(), "| insider actual:", sum(1 for b in b2 if b[6]))
        warm = [p for p, b in best.items() if b[1] >= 1]
        hot = [p for p, b in best.items() if b[1] == 2]
        print(f"Personas con un camino CÁLIDO (todos los tramos 'Sí' o 'Quizá'): {len(warm)} de {len(with_t)}; todos los tramos 'Sí': {len(hot)}")
        dorm = [p for p, b in best.items() if b[1] >= 1 and b[5][0]["ultimo_contacto"] in ("Hace 1-3 años", "Hace más de 3 años")]
        print(f"  de ellas, el primer tramo lleva >1 año sin contacto (relación a reactivar): {len(dorm)}")
    return person_cat, best

pc_base, best_base = analyse(adj, "Red declarada (relaciones)")

# reachability beyond 2 hops for category 3
def dist_from(p, graph):
    d = {p: 0}; fr = [p]
    while fr:
        nx = []
        for x in fr:
            for y in graph.get(x, {}):
                if y not in d: d[y] = d[x] + 1; nx.append(y)
        fr = nx
    return d
c3 = [p for p, c in pc_base.items() if c == 3]
far = C()
for p in c3:
    d = dist_from(p, adj)
    ds = [d[q] for t in targets[p] for q in worked.get(t, {}) if q != p and q in d]
    far[min(ds) if ds else "desconectado"] += 1
print("Categoría 3 por distancia mínima al insider más cercano:", sorted(far.items(), key=str))
print("Categoría 3 por grado de la persona:", sorted(C(deg[p] for p in c3).items()))

# ---------- latent coworker ties
pairs = {}
for c, ss in stints.items():
    for (p1, i1, f1, c1, h1), (p2, i2, f2, c2, h2) in itertools.combinations(ss, 2):
        if p1 == p2: continue
        if i1 <= f2 and i2 <= f1:
            k = tuple(sorted((p1, p2)))
            ov_start, ov_end = max(i1, i2), min(f1, f2)
            pairs.setdefault(k, []).append((c, ov_start, ov_end, c1 and c2))
inrel = {k: adj[k[0]][k[1]] for k in pairs if k[1] in adj.get(k[0], {})}
latent = {k: v for k, v in pairs.items() if k not in inrel}
print(f"\n### Antiguos compañeros (misma empresa, fechas solapadas)")
print(f"Pares de personas que coincidieron: {len(pairs)}; ya en relaciones: {len(inrel)}; NO en relaciones (lazos latentes): {len(latent)}")
print("Los que sí están en relaciones, por tipo:", C(e["tipo_relacion"] for e in inrel.values()).most_common())
print("Latentes: coinciden ahora mismo (ambos actuales):", sum(1 for v in latent.values() if any(x[3] for x in v)))
print("Latentes por tamaño de empresa:", C(ename[v[0][0]]["tamano"] for v in latent.values()).most_common())
print("Latentes por ciudad empresa 'Varias ciudades':", sum(1 for v in latent.values() if ename[v[0][0]]["ciudad"] == "Varias ciudades"))
def months(a, b):
    return (int(b[:4]) - int(a[:4])) * 12 + int(b[5:]) - int(a[5:]) + 1
print("Latentes por meses de solape:", C(("<6" if m < 6 else "6-23" if m < 24 else ">=24") for v in latent.values() for m in [max(months(x[1], x[2]) for x in v)]).most_common())
print("Personas con >=1 lazo latente:", len({p for k in latent for p in k}), "de 200")
print("Top empresas con lazos latentes:", [(c, ename[c]["nombre"], ename[c]["tamano"], n) for c, n in C(v[0][0] for v in latent.values()).most_common(6)])
# example print
print("Ejemplos de latentes:", [(k, [(x[0], x[1], x[2]) for x in v]) for k, v in list(latent.items())[:5]])

# augmented graph: add latent ties (as unknown-trust coworker edges)
aug = collections.defaultdict(dict, {p: dict(d) for p, d in adj.items()})
for (a, b), v in latent.items():
    e = {"persona_a": a, "persona_b": b, "tipo_relacion": "LATENTE excompañeros", "confianza_para_pedir_ayuda": "Quizá",
         "cercania": "Débil", "ultimo_contacto": "?", "desde": v[0][1][:4], "contexto": ename[v[0][0]]["nombre"]}
    aug[a][b] = e; aug[b][a] = e
print("\n(Grafo aumentado: relaciones + lazos latentes, a los que se asigna confianza 'Quizá' por HIPÓTESIS)")
pc_aug, best_aug = analyse(aug, "Red declarada + lazos latentes de excompañeros", verbose=False)
gain1 = [p for p in with_t if pc_aug[p] == 1 and pc_base[p] != 1]
print(f"Personas que pasan a tener insider a 1 salto gracias a un excompañero latente: {len(gain1)}")
# direct latent insider: ex-coworker (not in relations) who is/was at target
dl = []
for p in with_t:
    for t in targets[p]:
        for q in worked.get(t, {}):
            k = tuple(sorted((p, q)))
            if q != p and k in latent:
                dl.append((p, t, q))
print(f"Pares persona-empresa objetivo donde un insider es excompañero latente de la persona: {len(dl)} (personas: {len({x[0] for x in dl})})")

# ---------- supply/demand matching
def within2(p, graph=adj):
    one = set(graph.get(p, {}))
    two = {q for m in one for q in graph.get(m, {})} - one - {p}
    return one, two

def match(title, seekers, ok):
    r1 = r2 = 0; none = 0; ex = []
    for p in seekers:
        one, two = within2(p)
        m1 = [q for q in one if ok(p, q)]
        m2 = [q for q in two if ok(p, q)]
        if m1: r1 += 1
        elif m2: r2 += 1
        else: none += 1
    exists = sum(1 for p in seekers if any(ok(p, q) for q in byid if q != p))
    print(f"\n{title}: buscan {len(seekers)}; con match a 1 salto {r1}; solo a 2 saltos {r2}; sin match a <=2 {none} (de ellos, con algún match en el dataset: {exists - r1 - r2})")

has = lambda p, opt: opt in split(byid[p]["p10_objetivos"])
off = lambda q, opt: opt in split(byid[q]["p22_puede_ayudar"])
mentees = [p for p in byid if has(p, "Encontrar mentor/a")]
print("\n### Oferta y demanda emparejables (a <=2 saltos en relaciones)")
print("Nota: las 200 personas marcan 'Mentoría en mi campo' en P22, así que esa opción no discrimina.")
match("Mentor/a: misma área", mentees, lambda p, q: byid[q]["area"] == byid[p]["area"])
match("Mentor/a: misma área y seniority superior", mentees, lambda p, q: byid[q]["area"] == byid[p]["area"] and SEN_RANK[byid[q]["seniority"]] > SEN_RANK[byid[p]["seniority"]])
iv = [p for p in byid if has(p, "Preparar entrevistas con alguien de dentro")]
def ins_any(p, q): return any(q in worked.get(t, {}) for t in targets[p])
def ins_cur(p, q): return any(worked.get(t, {}).get(q) for t in targets[p])
match("Entrevistas: insider (actual o pasado) en una empresa objetivo, con P22 'Preparar entrevistas'", iv, lambda p, q: ins_any(p, q) and off(q, "Preparar entrevistas"))
match("Entrevistas: insider (actual o pasado) en una empresa objetivo, cualquiera", iv, ins_any)
match("Entrevistas: insider ACTUAL en una empresa objetivo, cualquiera", iv, ins_cur)
match("Entrevistas: alguien con P22 'Preparar entrevistas' de su misma área (sin exigir empresa)", iv, lambda p, q: off(q, "Preparar entrevistas") and byid[q]["area"] == byid[p]["area"])
cw = [p for p in byid if has(p, "Cambiar de trabajo")]
match("Cambiar de trabajo: alguien con P23 'Sí, ahora mismo' de su área", cw, lambda p, q: byid[q]["p23_contratando"] == "Sí, ahora mismo" and byid[q]["area"] == byid[p]["area"])
match("Cambiar de trabajo: alguien que contrata ahora o en 6 meses, de su área", cw, lambda p, q: byid[q]["p23_contratando"].startswith("Sí") and byid[q]["area"] == byid[p]["area"])
match("Cambiar de trabajo: alguno de los 8 recruiters", cw, lambda p, q: q in RECRUITERS)
match("Cambiar de trabajo: insider ACTUAL en una empresa objetivo", cw, ins_cur)
cl = [p for p in byid if has(p, "Conseguir clientes")]
match("Conseguir clientes: alguien con P22 'Dar trabajo o encargos'", cl, lambda p, q: off(q, "Dar trabajo o encargos"))
print("\nAreas de quienes buscan cambiar de trabajo:", C(byid[p]["area"] for p in cw).most_common(8))
print("Areas de quienes contratan ahora:", C(byid[p]["area"] for p in byid if byid[p]["p23_contratando"] == "Sí, ahora mismo").most_common())
print("Recruiters: grado y vecinos que buscan cambiar de trabajo:", [(r, deg[r], sum(1 for q in adj.get(r, {}) if q in cw)) for r in sorted(RECRUITERS)])

# ---------- exact warm-path count (any path, not only the shortest)
print("\n### Caminos cálidos exactos (cualquier camino de 1-2 saltos, no solo el más corto)")
def warm_paths(p, graph=adj, current_only=False):
    res = []
    for t in targets[p]:
        selfw, ins, one, two = paths_for(p, t, graph)
        for q, cur, e in one:
            if (cur or not current_only) and tr(e) >= 1: res.append((t, 1, tr(e)))
        for m, q, cur, e1, e2 in two:
            if (cur or not current_only) and min(tr(e1), tr(e2)) >= 1: res.append((t, 2, min(tr(e1), tr(e2))))
    return res
w_any = [p for p in with_t if warm_paths(p)]
w_cur = [p for p in with_t if warm_paths(p, current_only=True)]
w_si = [p for p in with_t if any(x[2] == 2 for x in warm_paths(p))]
w1 = [p for p in with_t if any(x[1] == 1 for x in warm_paths(p))]
print(f"Personas con algún camino cálido (todos los tramos Sí/Quizá) a <=2 saltos: {len(w_any)} de {len(with_t)}; de ellas a 1 salto: {len(w1)}; solo 'Sí' en todos los tramos: {len(w_si)}")
print(f"Personas con camino cálido hacia alguien que trabaja AHORA en la empresa objetivo: {len(w_cur)} de {len(with_t)}")
print("Ids con camino cálido a insider actual:", sorted(w_cur))
w_aug = [p for p in with_t if warm_paths(p, aug)]
print(f"Con lazos latentes (confianza 'Quizá' por HIPÓTESIS): {len(w_aug)} de {len(with_t)}")
