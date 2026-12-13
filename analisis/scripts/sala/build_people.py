"""Build the list of people in the room (participants and judges) with their profile links.

Usage: python -I analisis/scripts/sala/build_people.py privado/analisis/builderbase privado/analisis/sala

Reads participants.json and teams.json (BuilderBase browse list) and extra.json (viewer, own team, judges).
Writes personas.json and personas.csv in the output folder. Standard library only.
"""
import csv
import json
import sys
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit


def clean_url(url):
    """Drop tracking parameters and fragments from a profile link."""
    if not url:
        return None
    # Some links were pasted with trailing UI text (e.g. "linkedin.com/in/x  Copiar"): keep the first token.
    url = url.strip().split()[0]
    if not url.startswith(("http://", "https://")):
        url = "https://" + url
    parts = urlsplit(url)
    return urlunsplit((parts.scheme, parts.netloc, parts.path, "", ""))


def main(builderbase_dir, out_dir):
    builderbase_dir, out_dir = Path(builderbase_dir), Path(out_dir)
    participants = json.loads((builderbase_dir / "participants.json").read_text(encoding="utf-8"))
    teams = json.loads((builderbase_dir / "teams.json").read_text(encoding="utf-8"))
    extra = json.loads((out_dir / "extra.json").read_text(encoding="utf-8"))

    team_of = {m["id"]: t["name"] for t in teams for m in t["members"]}
    for member_id in extra["own_team"]["member_ids"]:
        team_of[member_id] = extra["own_team"]["name"]

    people = []
    known = {p["id"] for p in participants}
    rows = list(participants)
    if extra["self"]["id"] not in known:
        rows.append(extra["self"])
    for p in rows:
        people.append({
            "id": p["id"],
            "name": p["name"].strip(),
            "role": "participant",
            "team": team_of.get(p["id"]),
            "org": None,
            "title": None,
            "linkedin_url": clean_url(p.get("linkedin_url")),
            "github_url": clean_url(p.get("github_url")),
            "avatar_url": p.get("avatar_url") or None,
            "bio": (p.get("bio") or "").strip() or None,
            "source": "BuilderBase",
        })
    for j in extra["judges"]:
        people.append({
            "id": j["id"],
            "name": j["name"],
            "role": "judge",
            "team": None,
            "org": j["org"],
            "title": j["title"],
            "linkedin_url": clean_url(j["linkedin_url"]),
            "github_url": None,
            "avatar_url": None,
            "bio": None,
            "source": "docs/investigacion/jurado.md",
        })

    people.sort(key=lambda x: (x["role"] != "judge", (x["team"] or "~").lower(), x["name"].lower()))
    (out_dir / "personas.json").write_text(json.dumps(people, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    with (out_dir / "personas.csv").open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=list(people[0].keys()))
        writer.writeheader()
        writer.writerows(people)

    with_link = sum(1 for p in people if p["linkedin_url"])
    print(f"people: {len(people)} (judges: {sum(p['role'] == 'judge' for p in people)}), with LinkedIn: {with_link}")
    print("without LinkedIn:", [p["name"] for p in people if not p["linkedin_url"]])
    print("without team:", [p["name"] for p in people if p["role"] == "participant" and not p["team"]])


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
