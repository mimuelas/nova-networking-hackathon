"""Build the per-person cards the web app reads.

Usage: python -I build_cards.py <kit_dir> <sala_dir> <out_dir>

Writes <out_dir>/room.json (people in the room: participants and judges) and
<out_dir>/network.json (the 200 anonymised people of the kit dataset).
Both use the same card shape so that any ingestion backend can replace this
script as long as it writes the same fields.
"""
import json
import re
import sys
import unicodedata
from pathlib import Path


def load(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))


def norm(text):
    text = unicodedata.normalize("NFKD", text or "")
    return "".join(c for c in text if not unicodedata.combining(c)).lower().strip()


def clip(text, limit):
    text = re.sub(r"\s+", " ", text or "").strip()
    if len(text) <= limit:
        return text
    return text[:limit].rsplit(" ", 1)[0] + "…"


def split_list(value):
    return [v.strip() for v in (value or "").split(";") if v.strip()]


# ---------- room ----------

def room_cards(sala):
    people = load(sala / "personas.json")
    profiles = {p["id"]: p for p in load(sala / "linkedin" / "perfiles.json")}
    overlaps = load(sala / "coincidencias.json")
    cards = {}
    for person in people:
        pid = person["id"]
        li = profiles.get(pid, {})
        web_path = sala / "web" / f"{pid}.json"
        web = load(web_path) if web_path.exists() else {}
        experience = [
            {
                "company": e.get("company"),
                "role": e.get("title"),
                "dates": e.get("dates"),
                "current": bool(e.get("current")),
            }
            for e in (li.get("experience") or [])[:4]
            if e.get("company") or e.get("title")
        ]
        education = [
            {"school": e.get("school"), "degree": e.get("degree")}
            for e in (li.get("education") or [])[:3]
            if e.get("school")
        ]
        skills = [
            s for s in (li.get("skills") or [])
            if s and not re.search(r"validaci", s)
        ][:8]
        projects = [
            {"name": p.get("name"), "url": p.get("url"), "summary": clip(p.get("summary"), 180)}
            for p in (web.get("projects") or [])[:3]
            if p.get("name")
        ]
        gh = web.get("github") or {}
        github = None
        if isinstance(gh, dict) and gh.get("login"):
            langs = sorted((gh.get("languages") or {}).items(), key=lambda kv: -kv[1])
            github = {"login": gh["login"], "url": gh.get("url"), "languages": [k for k, _ in langs[:3]]}
        hackathons = []
        for h in (web.get("hackathons") or [])[:3]:
            name = h.get("name") if isinstance(h, dict) else h
            if name:
                hackathons.append(clip(name, 90))

        headline = li.get("headline") or person.get("bio") or person.get("title") or ""
        facts = []
        if person.get("team"):
            facts.append({"text": f"Equipo «{person['team']}» en este hackathon", "source": "BuilderBase"})
        if person["role"] == "judge":
            facts.append({"text": f"Jurado: {person.get('title')} en {person.get('org')}", "source": "Web del evento"})
        for e in experience[:2]:
            if e["role"] and e["company"]:
                verb = "Ahora" if e["current"] else "Antes"
                facts.append({"text": f"{verb}: {e['role']} en {e['company']}", "source": "LinkedIn"})
        for e in education[:2]:
            degree = f", {clip(e['degree'], 60)}" if e.get("degree") else ""
            facts.append({"text": f"Estudios: {e['school']}{degree}", "source": "LinkedIn"})
        for p in projects[:2]:
            facts.append({"text": f"Proyecto: {p['name']}", "source": p.get("url") or "Web"})
        if github:
            langs = ", ".join(github["languages"])
            facts.append({"text": f"GitHub @{github['login']}" + (f" ({langs})" if langs else ""), "source": "GitHub"})
        for h in hackathons[:1]:
            facts.append({"text": f"Hackathon anterior: {h}", "source": "Web"})

        cards[pid] = {
            "id": pid,
            "kind": "room",
            "name": li.get("name") or person["name"],
            "role": person["role"],
            "team": person.get("team"),
            "org": person.get("org"),
            "headline": clip(headline, 160),
            "location": li.get("location"),
            "avatar_url": person.get("avatar_url"),
            "linkedin_url": person.get("linkedin_url"),
            "about": clip(li.get("about"), 400),
            "experience": experience,
            "education": education,
            "skills": skills,
            "projects": projects,
            "github": github,
            "hackathons": hackathons,
            "facts": facts,
            # Filled later: by the representative precompute or by the person.
            "looking_for": None,
            "can_offer": None,
            "matches": [],
        }

    add_matches(cards, overlaps)
    return sorted(cards.values(), key=lambda c: norm(c["name"]))


OVERLAP_WEIGHT = {"company": 4, "event": 3, "school": 3}
OVERLAP_REASON = {
    "company": "Los dos habéis pasado por {name}",
    "event": "Coincidisteis en {name}",
    "school": "Los dos estudiasteis en {name}",
}


def add_matches(cards, overlaps):
    """Baseline pairing from facts only: shared company, event, school or skills.

    People on the same team are skipped: they already know each other.
    """
    pair = {}

    def bump(a, b, score, reason):
        if a == b or a not in cards or b not in cards:
            return
        ta, tb = cards[a].get("team"), cards[b].get("team")
        if ta and ta == tb:
            return
        key = (a, b)
        cur = pair.setdefault(key, {"score": 0, "reasons": []})
        cur["score"] += score
        cur["reasons"].append((score, reason))

    for o in overlaps:
        kind = o["kind"]
        name = clip(o["name"].split(" (")[0], 60)
        # Rare overlaps say more than common ones.
        weight = OVERLAP_WEIGHT.get(kind, 1) + (1 if len(o["ids"]) <= 3 else 0)
        for a in o["ids"]:
            for b in o["ids"]:
                bump(a, b, weight, OVERLAP_REASON[kind].format(name=name))

    skill_sets = {pid: {norm(s): s for s in c["skills"]} for pid, c in cards.items()}
    for a in cards:
        for b in cards:
            shared = [skill_sets[a][k] for k in skill_sets[a] if k in skill_sets[b]]
            if shared:
                label = " y ".join(shared[:2])
                bump(a, b, min(len(shared), 3), f"Los dos trabajáis con {label}")

    for a, card in cards.items():
        ranked = sorted(
            ((v["score"], b, v["reasons"]) for (x, b), v in pair.items() if x == a),
            key=lambda t: (-t[0], norm(cards[t[1]]["name"])),
        )
        card["matches"] = [
            {
                "id": b,
                "name": cards[b]["name"],
                "headline": cards[b]["headline"],
                "reason": max(reasons)[1],
                "source": "baseline",
            }
            for _, b, reasons in ranked[:3]
        ]


# ---------- network (kit dataset) ----------

def network_cards(kit):
    answers = load(kit / "json" / "respuestas.json")
    history = load(kit / "json" / "historial_laboral.json")
    relations = load(kit / "json" / "relaciones.json")

    jobs = {}
    for h in sorted(history, key=lambda h: (h["persona_id"], h["orden"])):
        jobs.setdefault(h["persona_id"], []).append(
            {
                "company": h["empresa"],
                "company_id": h["empresa_id"],
                "about": h["descripcion"],
                "role": h["puesto"],
                "from": h["inicio"],
                "to": None if h["actual"] == "Sí" else h["fin"],
            }
        )
    links = {}
    for r in relations:
        for me, other in ((r["persona_a"], r["persona_b"]), (r["persona_b"], r["persona_a"])):
            links.setdefault(me, []).append(
                {
                    "id": other,
                    "type": r["tipo_relacion"],
                    "context": r["contexto"],
                    "closeness": r["cercania"],
                    "would_ask_for_help": r["confianza_para_pedir_ayuda"] == "Sí",
                    "last_contact": r["ultimo_contacto"],
                }
            )

    cards = []
    for a in answers:
        pid = a["id"]
        cards.append(
            {
                "id": pid,
                "kind": "network",
                "name": a["nombre_ficticio"],
                "role": a["rol_actual"],
                "seniority": a["seniority"],
                "sector": a["sector"],
                "area": a["area"],
                "city": a["ciudad"],
                "company_type": a["tipo_empresa"],
                "years": a["anos_experiencia_total"],
                "education": a["formacion"],
                "background": a["trayectoria"],
                "situation": a["p01_situacion_laboral"],
                "situation_detail": a["p02_situacion_detalle"],
                "challenge": a["p09_reto_profesional"],
                "goals": split_list(a["p10_objetivos"]),
                "looking_for": a["p11_conexiones_que_buscas"],
                "can_offer": split_list(a["p22_puede_ayudar"]),
                "mentoring_topic": a["p22_tema_mentoria"],
                "hiring": a["p23_contratando"],
                "messages_month": a["p24_mensajes_mes"],
                "replies_when": a["p25_que_te_hace_contestar"],
                "target_companies": split_list(a["p26_empresas_objetivo"]),
                "would_pay": a["p18_pagaria"],
                "experience": jobs.get(pid, []),
                "relations": links.get(pid, []),
            }
        )
    return cards


def main():
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    kit, sala, out = (Path(p) for p in sys.argv[1:])
    out.mkdir(parents=True, exist_ok=True)
    room = room_cards(sala)
    network = network_cards(kit)
    for name, data in (("room.json", room), ("network.json", network)):
        (out / name).write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    with_three = sum(1 for c in room if len(c["matches"]) == 3)
    print(f"room: {len(room)} cards, {with_three} with three matches")
    print(f"network: {len(network)} cards")


if __name__ == "__main__":
    main()
