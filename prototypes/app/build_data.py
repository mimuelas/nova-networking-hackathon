"""Write prototypes/bocetos/data.js (the simulated dataset for the old sketches) from the data.js that Alex's engine builds.

The app itself no longer reads it (13/12/2026: real people only, see prototypes/app/data.js). Same shape as reinet/web/data.js on the reinet-prototipo branch
(feeds, selector, prep, cifras, luma), trimmed to the people the demo needs.

Usage:
  python -I reinet/scripts/build.py                      # on Alex's branch, builds web/data.js
  python -I prototypes/app/build_data.py <path to reinet/web/data.js>
"""
import json
import re
import sys
from pathlib import Path

# Dataset people shown on the start screen: Alex's demo case first, then people
# with a two-hop path (someone who can introduce them), then the brand book case.
PEOPLE = ["R004", "R006", "R021", "R191", "R024", "R114", "R097"]
PREPARED = ["J-RAMON", "J-CRISTIAN", "J-JAVIER", "J-EDUARDO", "T-ALEX", "T-MIGUEL", "T-ANGIE"]

# Prepared profiles (team and jury) take their facts from the LinkedIn profiles read on 12/12
# (privado/analisis/sala/linkedin/perfiles.json, local only and git-ignored), so the front shows the real data, not the engine's placeholders.
LINKEDIN = Path(__file__).resolve().parents[2] / "privado" / "analisis" / "sala" / "linkedin" / "perfiles.json"
LINKEDIN_ID = {
    "T-ANGIE": "a9fac5c6-571e-4011-a639-6286ff59aa95",
    "T-ALEX": "84e428d3-6f5f-4bab-842e-2187e471b5b8",
    "T-MIGUEL": "dd18333f-e3dd-4dcd-8a52-751784208d8a",
    "J-RAMON": "judge-ramon-rodriganez",
    "J-CRISTIAN": "judge-cristian-garcia",
    "J-JAVIER": "judge-javier-sanchez-vadillo",
    "J-EDUARDO": "judge-eduardo-garcia-garzon",
}
# Company decided by Angels on 12/12 where LinkedIn's "current company" is not the one to show:
# Angie from her BuilderBase bio (haddock and Stockagile), Alex confirmed (LinkedIn lists UCM AI first).
COMPANY = {
    "T-ANGIE": "haddock · Stockagile",
    "T-ALEX": "The Overcode",
}
PLACEHOLDER = "(rellenar"


def short_role(headline):
    """First title of a LinkedIn headline: 'Senior Data Engineer | Data Architect · …' -> 'Senior Data Engineer'."""
    h = (headline or "").split("|")[0]
    for sep in (" @ ", " at ", " · "):
        h = h.split(sep)[0]
    return h.strip() or None


def city(location):
    """'Logroño, La Rioja, España' -> 'Logroño'; 'Madrid y alrededores' -> 'Madrid'."""
    return (location or "").split(",")[0].replace(" y alrededores", "").strip() or None


def linkedin_facts():
    """Facts per prepared id: role, company, city and three topics, from the saved LinkedIn profiles."""
    if not LINKEDIN.exists():
        return {}
    by_id = {x["id"]: x for x in json.loads(LINKEDIN.read_text(encoding="utf-8"))}
    facts = {}
    for pid, lid in LINKEDIN_ID.items():
        li = by_id.get(lid)
        if not li:
            continue
        top = [t.strip() for t in (li.get("top_skills") or "").split("•") if t.strip()] or list(li.get("skills") or [])
        top = [t for t in top if not re.search(r"\d+ validaci", t)]  # LinkedIn sometimes scrapes endorsement counts as skills
        company = re.sub(r" y \d+( más)?$", "", li.get("current_company") or "").strip() or None
        facts[pid] = {
            "rol": short_role(li.get("headline")),
            "empresa": COMPANY.get(pid) or company,
            "ciudad": city(li.get("location")),
            "temas": top[:3],
        }
    return facts


def connect_prepared(node, facts):
    """Put the LinkedIn facts on every record of a prepared person: the team's are replaced,
    the jury's curated values are kept and only their empty fields are filled."""
    if isinstance(node, list):
        for x in node:
            connect_prepared(x, facts)
        return
    if not isinstance(node, dict):
        return
    f = facts.get(node.get("id"))
    if f:
        team = node["id"].startswith("T-")
        role_key = "cargo" if "cargo" in node else "rol"
        for key, val in ((role_key, f["rol"]), ("empresa", f["empresa"]), ("ciudad", f["ciudad"])):
            if val and (team or not node.get(key)) and (key in node or key == role_key):
                node[key] = val
        temas = node.get("temas")
        if f["temas"] and isinstance(temas, list) and (team or not temas or str(temas[0]).startswith(PLACEHOLDER)):
            node["temas"] = f["temas"]
    # a card keeps the person under "persona": its headline and empty context come from the same facts
    who = node.get("persona")
    f = facts.get(who.get("id")) if isinstance(who, dict) else None
    if f and who["id"].startswith("T-") and isinstance(node.get("titular"), str):
        node["titular"] = " · ".join(x for x in (f["rol"], f["empresa"]) if x)
    if f:
        for c in node.get("contexto") or []:
            if str(c.get("texto", "")).startswith(PLACEHOLDER) and f["temas"]:
                c["texto"] = "Destaca en " + " · ".join(f["temas"])
                c["fuente"] = "LinkedIn"
    for v in node.values():
        connect_prepared(v, facts)


def main(src: Path) -> None:
    text = src.read_text(encoding="utf-8")
    data = json.loads(text[text.index("=") + 1:].strip().rstrip(";"))
    keep = PEOPLE + PREPARED + ["EMPRESA"]
    feeds = {k: data["feeds"][k] for k in keep if k in data["feeds"]}
    by_id = {s["id"]: s for s in data["selector"]}
    people = []
    for pid in PEOPLE:
        q = feeds[pid]["quien"]
        people.append(by_id.get(pid) or {"id": pid, "nombre": q["nombre"], "rol": q.get("rol"), "ciudad": q.get("ciudad")})
    out = {
        "feeds": feeds,
        "selector": people,
        "prep": [p for p in data["prep"] if p["id"] in PREPARED],
        "demo": PEOPLE[0],
        "cifras": data["cifras"],
        "luma": data["luma"],
    }
    connect_prepared(out, linkedin_facts())
    dst = Path(__file__).resolve().parents[1] / "bocetos" / "data.js"
    dst.write_text("// Generated by build_data.py from Alex's engine output. Do not edit.\nwindow.REINET = "
                   + json.dumps(out, ensure_ascii=False) + ";\n", encoding="utf-8")
    print("OK", dst, f"{dst.stat().st_size // 1024} KB", len(feeds), "feeds")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(Path(sys.argv[1]))
