"""Block 7: candidate demo stories (warm intro paths to a target company), ranked."""
import sys, os, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

R, H, E, L = load(sys.argv[1])
byid = {r["id"]: r for r in R}
ename = {e["empresa_id"]: e for e in E}
TR = {"Sí": 2, "Quizá": 1, "No": 0}
adj = collections.defaultdict(dict)
for e in L:
    adj[e["persona_a"]][e["persona_b"]] = e; adj[e["persona_b"]][e["persona_a"]] = e
stint = collections.defaultdict(list)
for h in H:
    if h["empresa_id"]:
        stint[(h["empresa_id"], h["persona_id"])].append(h)
worked = collections.defaultdict(dict)
for (c, p), hs in stint.items():
    worked[c][p] = any(h["actual"] == "Sí" for h in hs)

def edge(e):
    return f"{e['tipo_relacion']} ({e['contexto']}), desde {e['desde']}, último contacto: {e['ultimo_contacto']}, cercanía {e['cercania']}, confianza {e['confianza_para_pedir_ayuda']}"

def who(p):
    r = byid[p]
    return f"{p} {r['nombre_ficticio']} ({r['rol_actual']}; {r['seniority']}; {r['area']}; {r['ciudad']})"

def job(c, p):
    hs = stint[(c, p)]
    return "; ".join(f"{h['puesto']} {h['inicio']}→{h['fin'] or 'hoy'}" for h in hs)

cands = []
for r in R:
    p = r["id"]
    for t in p26_ids(r["p26_empresas_objetivo"]):
        ins = {q: cur for q, cur in worked.get(t, {}).items() if q != p}
        if not ins or any(q in adj[p] for q in ins) or p in worked.get(t, {}):
            continue
        for m, e1 in adj[p].items():
            for q, e2 in adj[m].items():
                if q in ins and q != p and TR[e1["confianza_para_pedir_ayuda"]] >= 1 and TR[e2["confianza_para_pedir_ayuda"]] >= 1:
                    s = 0
                    s += 3 if ins[q] else 0
                    s += 2 * TR[e1["confianza_para_pedir_ayuda"]] + TR[e2["confianza_para_pedir_ayuda"]]
                    s += 2 if e1["ultimo_contacto"] in ("Hace 1-3 años", "Hace más de 3 años") else 0
                    s += 2 if e1["tipo_relacion"] in ("Excompañeros/as", "Compañeros/as de estudios") else 0
                    s += 1 if "Presentar a gente de mi red" in split(byid[m]["p22_puede_ayudar"]) else 0
                    s += 1 if "Preparar entrevistas" in split(byid[q]["p22_puede_ayudar"]) else 0
                    s += 1 if set(split(r["p10_objetivos"])) & {"Cambiar de trabajo", "Preparar entrevistas con alguien de dentro", "Cambiar de sector"} else 0
                    cands.append((s, p, m, q, t, e1, e2, ins[q]))
cands.sort(key=lambda x: -x[0])
print(f"Caminos cálidos de 2 saltos (persona sin contacto directo en la empresa objetivo; ambos tramos Sí/Quizá): {len(cands)}; personas distintas: {len({c[1] for c in cands})}; con insider actual: {len({c[1] for c in cands if c[7]})} personas")
seenp = set()
for s, p, m, q, t, e1, e2, cur in cands:
    if p in seenp: continue
    seenp.add(p)
    r = byid[p]
    print(f"\n[score {s}] {who(p)} → objetivo {t} {ename[t]['nombre']} ({ename[t]['descripcion']}, {ename[t]['ciudad']})")
    print(f"   P10: {r['p10_objetivos']} | P18: {r['p18_pagaria']} | P19: {r['p19_acepta_entrevista']}")
    print(f"   tramo 1 {p}–{m}: {edge(e1)}")
    print(f"   intermediario {who(m)} | P22: {byid[m]['p22_puede_ayudar']}")
    print(f"   tramo 2 {m}–{q}: {edge(e2)}")
    print(f"   insider {who(q)} en {t}: {job(t, q)} | actual={cur} | P22: {byid[q]['p22_puede_ayudar']} | P23: {byid[q]['p23_contratando']}")
    if len(seenp) >= 14: break

# 1-hop warm examples
print("\n=== 1 salto cálido (contacto directo que es insider, confianza Sí/Quizá)")
for r in R:
    p = r["id"]
    for t in p26_ids(r["p26_empresas_objetivo"]):
        for q, cur in worked.get(t, {}).items():
            if q != p and q in adj[p] and TR[adj[p][q]["confianza_para_pedir_ayuda"]] >= 1 and cur:
                print(f"{who(p)} → {t} {ename[t]['nombre']} | {q} actual | {edge(adj[p][q])} | P10 {r['p10_objetivos']}")

# latent coworker who is insider at target
print("\n=== Excompañero latente (no está en relaciones) que es insider en la empresa objetivo")
NOW = "2026-12"
for r in R:
    p = r["id"]
    for t in p26_ids(r["p26_empresas_objetivo"]):
        for q, cur in worked.get(t, {}).items():
            if q == p or q in adj[p]: continue
            for c in {k[0] for k in stint if k[1] == p}:
                for h1 in stint[(c, p)]:
                    for h2 in stint.get((c, q), []):
                        if h1["inicio"] <= (h2["fin"] or NOW) and h2["inicio"] <= (h1["fin"] or NOW):
                            print(f"{who(p)} quiere {t} {ename[t]['nombre']}; {who(q)} (actual={cur} en {t}) coincidió con {p} en {c} {ename[c]['nombre']} ({h1['inicio']}→{h1['fin'] or 'hoy'} vs {h2['inicio']}→{h2['fin'] or 'hoy'}); no aparecen en relaciones")

# companies of coworker edges already in relations: size check
print("\n=== Tamaño/ciudad de la empresa en pares de excompañeros que SÍ están en relaciones")
sz = collections.Counter()
for e in L:
    a, b = e["persona_a"], e["persona_b"]
    for (c, p), hs in stint.items():
        if p == a and (c, b) in stint:
            for h1 in hs:
                for h2 in stint[(c, b)]:
                    if h1["inicio"] <= (h2["fin"] or NOW) and h2["inicio"] <= (h1["fin"] or NOW):
                        sz[(ename[c]["tamano"], ename[c]["ciudad"] == "Varias ciudades")] += 1
print(sz)
