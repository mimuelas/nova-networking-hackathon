"""Coverage of the public profile data gathered for the people in the room, and the overlaps between them.

Usage: python -I analisis/scripts/sala/coverage.py privado/analisis/sala

Reads personas.json, linkedin/perfiles.json, linkedin/actividad.json and web/<id>.json in the folder.
Writes cobertura.json (what each person has, and totals) and coincidencias.json (attendees who share a company,
a university or a past event, deduced only from their own public data). Standard library only.
"""
import json
import re
import sys
import unicodedata
from collections import defaultdict
from pathlib import Path

WEB_LISTS = ("personal_site", "publications", "talks", "projects", "press", "hackathons", "awards", "other_profiles", "organizations")
GENERIC_ORGS = {"profesional independiente", "autonomo", "freelance", "stealth startup", "descanso profesional", "university", "nova", "nova talent"}


def norm(name):
    """Fold accents, case and legal suffixes so that "Universidad Carlos III de Madrid" matches across profiles."""
    if not name:
        return ""
    s = unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode().lower()
    s = re.sub(r"\(.*?\)", " ", s)
    s = re.sub(r"\b(s\.?l\.?u?|s\.?a\.?|inc|ltd|llc|gmbh|espana|spain|icai|icade)\b\.?", " ", s)
    s = re.sub(r"[^a-z0-9 ]+", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def main(sala_dir):
    sala = Path(sala_dir)
    people = json.loads((sala / "personas.json").read_text(encoding="utf-8"))
    li_path = sala / "linkedin" / "perfiles.json"
    profiles = {p["id"]: p for p in json.loads(li_path.read_text(encoding="utf-8"))} if li_path.exists() else {}
    act_path = sala / "linkedin" / "actividad.json"
    activity = json.loads(act_path.read_text(encoding="utf-8")) if act_path.exists() else {}
    rows, orgs, events = [], defaultdict(set), defaultdict(set)
    for person in people:
        pid = person["id"]
        li = profiles.get(pid) or {}
        web_file = sala / "web" / f"{pid}.json"
        web = json.loads(web_file.read_text(encoding="utf-8")) if web_file.exists() else {}
        li_ok = bool(li) and li.get("status") != "404"
        row = {
            "id": pid, "name": person["name"], "role": person["role"], "team": person.get("team"),
            "linkedin": li_ok and bool(li.get("full_scroll")),
            "headline": bool(li.get("headline")) if li_ok else False,
            "about": bool(li.get("about")) if li_ok else False,
            "experience": len(li.get("experience") or []),
            "education": len(li.get("education") or []),
            "certifications": len(li.get("certifications") or []),
            "li_projects_honors": len(li.get("projects") or []) + len(li.get("honors") or []),
            "languages": len(li.get("languages") or []),
            "mutual_shown": bool(li.get("mutual_connections") or li.get("can_introduce")),
            "posts": len((activity.get(pid) or {}).get("posts") or []),
            "web_file": bool(web),
            "github": bool(web.get("github")) or bool(person.get("github_url")),
            "web_coverage": web.get("coverage"),
            "bio_builderbase": bool(person.get("bio")),
        }
        for key in WEB_LISTS:
            row[f"web_{key}"] = len(web.get(key) or [])
        # Footprint beyond LinkedIn: what a scraper limited to LinkedIn would not get.
        signals = sum([row["github"], row["web_personal_site"] > 0, row["web_publications"] + row["web_talks"] + row["web_press"] > 0,
                       row["web_projects"] > 0, row["web_hackathons"] + row["web_awards"] + row["li_projects_honors"] > 0])
        row["richness"] = "rica" if signals >= 4 else "media" if signals >= 2 else "pobre"
        rows.append(row)
        for e in li.get("experience") or []:
            if norm(e.get("company")) and norm(e.get("company")) not in GENERIC_ORGS:
                orgs[("company", norm(e["company"]))].add((pid, e["company"]))
        for e in li.get("education") or []:
            if norm(e.get("school")) and norm(e.get("school")) not in GENERIC_ORGS:
                orgs[("school", norm(e["school"]))].add((pid, e["school"]))
        for h in web.get("hackathons") or []:
            ev = norm(h.get("event"))
            if ev and not ("claude" in ev and "nova" in ev):  # this hackathon itself is not an overlap
                events[norm(h["event"])].add((pid, h["event"]))
    names = {p["id"]: p["name"] for p in people}
    overlaps = []
    for (kind, key), members in sorted(orgs.items()):
        ids = sorted({m[0] for m in members})
        if len(ids) > 1:
            overlaps.append({"kind": kind, "name": sorted(m[1] for m in members)[0], "people": [names[i] for i in ids], "ids": ids})
    for key, members in sorted(events.items()):
        ids = sorted({m[0] for m in members})
        if len(ids) > 1:
            overlaps.append({"kind": "event", "name": sorted(m[1] for m in members)[0], "people": [names[i] for i in ids], "ids": ids})
    overlaps.sort(key=lambda o: (-len(o["ids"]), o["kind"], o["name"]))
    count = lambda f: sum(1 for r in rows if f(r))
    totals = {
        "people": len(rows),
        "linkedin_full": count(lambda r: r["linkedin"]),
        "with_experience": count(lambda r: r["experience"]),
        "with_education": count(lambda r: r["education"]),
        "with_certifications": count(lambda r: r["certifications"]),
        "with_mutual_shown": count(lambda r: r["mutual_shown"]),
        "with_posts": count(lambda r: r["posts"]),
        "web_file": count(lambda r: r["web_file"]),
        "github": count(lambda r: r["github"]),
        **{f"web_{k}": count(lambda r, k=k: r[f"web_{k}"]) for k in WEB_LISTS},
        "richness": {lvl: count(lambda r, lvl=lvl: r["richness"] == lvl) for lvl in ("rica", "media", "pobre")},
        "overlaps": len(overlaps),
    }
    (sala / "cobertura.json").write_text(json.dumps({"totals": totals, "people": rows}, ensure_ascii=False, indent=2), encoding="utf-8")
    (sala / "coincidencias.json").write_text(json.dumps(overlaps, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(totals, ensure_ascii=False))


if __name__ == "__main__":
    main(sys.argv[1])
