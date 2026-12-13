"""Load what the repo already knows about the room into Supabase: 47 people (43 participants and 4 judges)
and the 7 dataset people the app shows, each with its sources and its facts.

Reads privado/analisis/sala/, reinet/data/sala/ and prototypes/app/data.js; writes through reinet/motor/bd.py.
The room research (privado/) is not in the repo: it is git-ignored and kept only locally and in Supabase.
It can be run again: people are matched by id, a source read again replaces its facts.

Usage:  python -I supabase/seed.py            # needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (.env)
        python -I supabase/seed.py --dry      # count what would be written, without touching the database
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "reinet" / "motor"))
import bd  # noqa: E402

SALA = ROOT / "privado" / "analisis" / "sala"  # local only, git-ignored
ENGINE = ROOT / "reinet" / "data" / "sala"
# Ids the app uses for the team and the jury (prototypes/app/build_data.py, LINKEDIN_ID).
APP_ID = {
    "a9fac5c6-571e-4011-a639-6286ff59aa95": "T-ANGIE",
    "84e428d3-6f5f-4bab-842e-2187e471b5b8": "T-ALEX",
    "dd18333f-e3dd-4dcd-8a52-751784208d8a": "T-MIGUEL",
    "judge-ramon-rodriganez": "J-RAMON",
    "judge-cristian-garcia": "J-CRISTIAN",
    "judge-javier-sanchez-vadillo": "J-JAVIER",
    "judge-eduardo-garcia-garzon": "J-EDUARDO",
}
DRY = "--dry" in sys.argv


def load(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))


def engine_id(room_id):
    """Alex's engine id for a room person: 'S-' plus the first 8 characters of the id without dashes."""
    return "S-" + room_id.replace("-", "")[:8]


def clean(text):
    return re.sub(r"\s+", " ", str(text or "")).strip()


def join(*parts, sep=" · "):
    return sep.join(clean(p) for p in parts if clean(p))


def fact(category, label, url=None, evidence=None, detail=None, date=None, confidence="confirmed", data=None):
    return {"category": category, "label": clean(label), "url": url, "evidence": evidence, "detail": detail,
            "happened_on": date, "confidence": confidence, "data": data or {}}


def linkedin_facts(li):
    url = li.get("linkedin_url")
    out = []
    if li.get("about"):
        out.append(fact("summary", "Acerca de (LinkedIn)", url, detail=li["about"]))
    for e in li.get("experience") or []:
        out.append(fact("experience", join(e.get("title"), e.get("company")), url,
                        detail=e.get("description"), date=e.get("dates"), data=e))
    for e in li.get("education") or []:
        out.append(fact("education", join(e.get("degree"), e.get("school")), url, date=e.get("dates"), data=e))
    for e in li.get("certifications") or []:
        out.append(fact("certification", join(e.get("name"), e.get("issuer")), url, date=e.get("issued"), data=e))
    for e in li.get("languages") or []:
        out.append(fact("language", join(e.get("language"), e.get("level")), url, data=e))
    for s in li.get("skills") or []:
        if not re.search(r"\d+ validaci", s):             # endorsement counts scraped as skills
            out.append(fact("skill", s, url))
    for e in li.get("projects") or []:
        out.append(fact("project", e.get("name"), url, date=e.get("date"), data=e))
    for e in li.get("honors") or []:
        out.append(fact("award", join(e.get("name"), e.get("by")), url, date=e.get("date"), data=e))
    return out


def web_facts(w):
    out = []
    for e in w.get("personal_site") or []:
        out.append(fact("website", e.get("summary") or e.get("url"), e.get("url"), e.get("evidence"), data=e))
    g = w.get("github") or {}
    if g.get("url"):
        out.append(fact("profile", f"GitHub: {g.get('login')}", g["url"], g.get("evidence"), detail=g.get("bio"), data=g))
    for e in w.get("publications") or []:
        out.append(fact("publication", e.get("title"), e.get("url"), e.get("evidence"), join(e.get("venue"), e.get("summary")), e.get("date"), data=e))
    for e in w.get("talks") or []:
        out.append(fact("talk", join(e.get("title"), e.get("event")), e.get("url"), e.get("evidence"), date=e.get("date"), data=e))
    for e in w.get("projects") or []:
        out.append(fact("project", e.get("name"), e.get("url"), e.get("evidence"), join(e.get("role"), e.get("summary")), data=e))
    for e in w.get("press") or []:
        out.append(fact("press", join(e.get("title"), e.get("outlet")), e.get("url"), e.get("evidence"), e.get("summary"), e.get("date"), data=e))
    for e in w.get("hackathons") or []:
        out.append(fact("hackathon", join(e.get("event"), e.get("project")), e.get("url"), e.get("evidence"), e.get("result"), e.get("date"), data=e))
    for e in w.get("awards") or []:
        out.append(fact("award", e.get("title"), e.get("url"), e.get("evidence"), date=e.get("date"), data=e))
    for e in w.get("other_profiles") or []:
        out.append(fact("profile", join(e.get("site"), e.get("summary")), e.get("url"), e.get("evidence"), data=e))
    for e in w.get("organizations") or []:
        out.append(fact("organization", join(e.get("name"), e.get("kind")), e.get("source_url") or e.get("website"),
                        detail=join(e.get("what"), e.get("sector"), e.get("size"), e.get("hq")), data=e))
    for e in w.get("doubtful") or []:
        out.append(fact("doubtful", e.get("claim"), e.get("url"), e.get("why"), confidence="doubtful", data=e))
    return out


def engine_facts(en, gw):
    out = []
    for h in en.get("hechos") or []:
        out.append(fact("summary", h.get("texto"), h.get("url"), h.get("fuente"), data=h))
    for e in gw.get("web") or []:
        out.append(fact("website", e.get("resumen") or e.get("url"), e.get("url"), data=e))
    g = gw.get("github") or {}
    if g.get("url"):
        out.append(fact("profile", f"GitHub: {g.get('login')}", g["url"], detail=g.get("bio"), data=g))
    for e in gw.get("proyectos") or []:
        out.append(fact("project", e.get("nombre"), e.get("url"), detail=join(e.get("rol"), e.get("resumen")), data=e))
    for e in gw.get("ahora") or []:
        out.append(fact("now", e.get("proyecto"), e.get("url"), detail=join(e.get("resumen"), e.get("con")), data=e))
    for e in gw.get("publicaciones") or []:
        out.append(fact("publication", e.get("titulo"), e.get("url"), data=e))
    for e in gw.get("prensa") or []:
        out.append(fact("press", e.get("titulo"), e.get("url"), data=e))
    for e in gw.get("charlas") or []:
        out.append(fact("talk", join(e.get("titulo"), e.get("evento")), e.get("url"), data=e))
    for e in gw.get("premios") or []:
        out.append(fact("award", e.get("titulo"), e.get("url"), date=e.get("fecha"), data=e))
    return out


def city_of(location):
    return clean((location or "").split(",")[0].replace(" y alrededores", "")) or None


def save(person, sources):
    """sources: list of (kind, url, tool, fetched_at, raw, facts)."""
    n_facts = sum(len(s[5]) for s in sources)
    if DRY:
        return len(sources), n_facts
    row = bd.guardar_persona(person)
    for kind, url, tool, fetched, raw, facts in sources:
        src = bd.guardar_fuente(row["id"], kind, url, raw=raw, herramienta=tool, leido=fetched)
        bd.guardar_datos(row["id"], facts, fuente_id=src["id"])
    return len(sources), n_facts


def room():
    people = load(SALA / "personas.json")
    li_by = {x["id"]: x for x in load(SALA / "linkedin" / "perfiles.json")}
    posts_by = load(SALA / "linkedin" / "actividad.json")
    en_by = {x["id"]: x for x in load(ENGINE / "enriquecida.json")}
    gw_by = load(ENGINE / "github_web.json")["personas"]
    deep_by = load(ENGINE / "profundo.json")["personas"]
    for p in people:
        rid, sid = p["id"], engine_id(p["id"])
        li, en = li_by.get(rid) or {}, en_by.get(rid) or {}
        # contact details are not stored (reinet/CLAUDE.md, rule 3)
        gw = {k: v for k, v in (gw_by.get(sid) or {}).items() if k != "contacto"}
        web_file = SALA / "web" / f"{rid}.json"
        web = load(web_file) if web_file.exists() else {}
        company = re.sub(r" y \d+( más)?$", "", li.get("current_company") or "").strip()
        top = [t.strip() for t in (li.get("top_skills") or "").split("•") if t.strip()] or list(li.get("skills") or [])
        site = (web.get("personal_site") or [{}])[0].get("url")
        person = {
            "id": rid,
            "kind": "judge" if p.get("role") == "judge" else "participant",
            "simulated": False,
            "aliases": [a for a in (sid, APP_ID.get(rid)) if a],
            "full_name": p["name"],
            "headline": li.get("headline") or en.get("titular") or p.get("title"),
            "role": p.get("title") or clean((li.get("headline") or "").split("|")[0]) or None,
            "company": company or p.get("org"),
            "city": city_of(li.get("location")) or en.get("ciudad"),
            "country": clean((li.get("location") or "").split(",")[-1]) if "," in (li.get("location") or "") else None,
            "team": p.get("team"),
            "bio": p.get("bio"),
            "linkedin_url": p.get("linkedin_url"),
            "github_url": p.get("github_url") or (web.get("github") or {}).get("url"),
            "website_url": site,
            "avatar_url": p.get("avatar_url"),
            "roles": en.get("roles") or [],
            "sectors": en.get("sectores") or [],
            "topics": [t for t in top if not re.search(r"\d+ validaci", t)][:5],
            "offers": en.get("ofrece") or [],
            "seeks": en.get("busca") or [],
            "profile": {k: li.get(k) for k in ("about", "experience", "education", "certifications", "skills", "languages",
                                               "projects", "honors", "followers") if li.get(k)},
            "notes": en.get("nota"),
        }
        sources = [("builderbase" if person["kind"] == "participant" else "repo_doc", "", p.get("source"), None, p, [])]
        if li:
            sources.append(("linkedin", li["linkedin_url"], "analisis/scripts/sala/linkedin_profiles.js", li.get("fetched_at"), li, linkedin_facts(li)))
        posts = posts_by.get(rid)
        if posts and p.get("linkedin_url"):
            url = p["linkedin_url"].rstrip("/") + "/recent-activity/all/"
            sources.append(("linkedin_posts", url, "analisis/scripts/sala/linkedin_profiles.js", li.get("fetched_at"), posts,
                            [fact("post", x.get("text", "")[:300], url, detail=x.get("text"), date=x.get("when"), data=x) for x in posts.get("posts") or []]))
        if web:
            day = web.get("researched_at")
            sources.append(("web_research", "", "research agents (docs/investigacion/personas-sala.md)", f"{day}T12:00:00+01:00" if day else None, web, web_facts(web)))
        if en or gw:
            sources.append(("engine", "", "reinet/data/sala (enriquecida.json, github_web.json)", None, {"enriquecida": en, "github_web": gw}, engine_facts(en, gw)))
        if deep_by.get(sid):
            sources.append(("engine_deep", "", "reinet/data/sala/profundo.json", None, deep_by[sid], []))
        yield person, sources


def dataset():
    text = (ROOT / "prototypes" / "app" / "data.js").read_text(encoding="utf-8")
    data = json.loads(text[text.index("{"):text.rindex("}") + 1])
    for pid in [p["id"] for p in data["selector"]]:
        feed = data["feeds"][pid]
        q = {k: v for k, v in feed["quien"].items() if k not in ("email", "social")}   # the emails are made-up examples
        person = {
            "id": pid, "kind": "dataset", "simulated": True, "full_name": q["nombre"], "role": q.get("rol"),
            "company": q.get("empresa"), "city": q.get("ciudad"), "sectors": [q["sector"]] if q.get("sector") else [],
            "profile": {"area": q.get("area"), "seniority": q.get("seniority"), "imported": feed.get("importado")},
            "notes": "Challenge dataset: simulated answers, not a real person.",
        }
        yield person, [("dataset", "", "kit/ via reinet engine (prototypes/app/data.js)", None, q, [])]


def main():
    if not DRY and not bd.conectado():
        sys.exit("Supabase not configured: set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env")
    totals = {"people": 0, "sources": 0, "facts": 0}
    for person, sources in [*room(), *dataset()]:
        s, f = save(person, sources)
        totals["people"] += 1
        totals["sources"] += s
        totals["facts"] += f
        print(f"{person['id'][:36]:36}  {person['kind']:11}  sources {s}  facts {f:3}")
    print(("would write " if DRY else "written ") + ", ".join(f"{v} {k}" for k, v in totals.items()))


if __name__ == "__main__":
    main()
