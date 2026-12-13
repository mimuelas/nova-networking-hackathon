"""Turn the raw LinkedIn profile text of each person in the room into a structured profile.

Usage: python -I analisis/scripts/sala/parse_linkedin.py privado/analisis/sala

Reads personas.json and linkedin/raw/<id>.json (visible text of the profile, Spanish LinkedIn UI) in the folder.
Writes linkedin/perfiles.json (one structured profile per person) and linkedin/actividad.json (recent posts,
trimmed, kept apart from the profile). Standard library only. The parser is heuristic: it anchors entries on
date lines, so an entry LinkedIn shows without dates may be missed; the raw text stays as the source.
"""
import json
import re
import sys
from pathlib import Path

MONTH = r"(?:ene|feb|mar|abr|may|jun|jul|ago|sept?|oct|nov|dic)\.?"
WHEN = rf"(?:{MONTH} de \d{{4}}|\d{{4}}|actualidad)"
DATE_LINE = re.compile(rf"^{WHEN}\s*[-–]\s*{WHEN}(?:\s*·\s*(?P<dur>.+))?$", re.I)
SINGLE_DATE = re.compile(rf"^(?:{MONTH} de \d{{4}}|\d{{4}})(?:\s*·\s*.+)?$", re.I)
# Total time at a company that groups several roles, e.g. "Jornada completa · 6 años".
TOTAL = re.compile(r"^[^·]{3,40} · \d+ (?:año|años|mes|meses)(?: \d+ (?:mes|meses))?$")
DURATION = re.compile(r"^(?:\d+ (?:año|años|mes|meses))(?: \d+ (?:mes|meses))?$")
EMPLOYMENT = {
    "jornada completa", "jornada parcial", "autónomo", "freelance", "contrato de prácticas", "prácticas",
    "contrato temporal", "temporal", "voluntario", "aprendiz", "de temporada", "por cuenta propia",
    "full-time", "part-time", "internship", "self-employed", "contract", "contrato por obra o servicio",
    "formación profesional dual", "profesional independiente", "contrato indefinido", "beca",
}
WORK_MODE = ("Presencial", "Híbrido", "En remoto", "Remoto")
SECTIONS = [
    "Acerca de", "Destacado", "Servicios", "Actividad", "Experiencia", "Educación", "Licencias y certificaciones",
    "Proyectos", "Aptitudes", "Recomendaciones", "Idiomas", "Reconocimientos y premios", "Publicaciones",
    "Cursos", "Voluntariado", "Experiencia de voluntariado", "Organizaciones", "Intereses", "Patentes",
    "Calificaciones de examen", "Calificaciones de pruebas", "Causas", "Siguiendo",
]
ACTIVITY_TABS = {"Publicaciones", "Comentarios", "Imágenes", "Vídeos", "Documentos", "Artículos", "Eventos"}
SECTION_RE = re.compile(rf"^({'|'.join(re.escape(s) for s in SECTIONS)})(?: \((\d+)\))?$")
END_MARKERS = ("Explorar perfiles Premium", "Más perfiles para ti", "Personas que también han visto")
NOISE = {"… más", "Mostrar todo", "Mostrar traducción", "Mostrar credencial", "Seguir", "Conectar", "Enviar mensaje", "​", ""}
URL_RE = re.compile(r"https?://[^\s)\"'<>]+")


def clean_lines(text):
    return [line.strip() for line in text.split("\n")]


def split_sections(lines):
    """Return (top card lines, {section: {"count": n, "lines": [...]}}) in reading order."""
    top, sections, current = [], {}, None
    for line in lines:
        if any(line.startswith(m) for m in END_MARKERS):
            break
        m = SECTION_RE.match(line)
        is_tab = current == "Actividad" and line in ACTIVITY_TABS
        if m and not is_tab and not (current == "Acerca de" and line == "Acerca de" and not sections["Acerca de"]["lines"]):
            name = m.group(1)
            if name in sections:  # a repeated heading (e.g. the footer "Acerca de") ends the profile
                break
            current = name
            sections[name] = {"count": int(m.group(2)) if m.group(2) else None, "lines": []}
            continue
        (sections[current]["lines"] if current else top).append(line)
    return top, sections


def content(lines):
    return [line for line in lines if line not in NOISE]


def parse_top(top, name):
    lines = [line for line in top if line and line != "·"]
    out = {"name": lines[0] if lines else name, "degree": None, "headline": None, "location": None,
           "current_company": None, "school": None, "followers": None, "connections": None,
           "mutual_connections": [], "can_introduce": []}
    i = 1
    if i < len(lines) and "/" in lines[i] and len(lines[i]) < 16:  # pronouns
        i += 1
    if i < len(lines) and re.match(r"^[·•]\s*(1er|2º|3er\+?|3º)", lines[i]):
        out["degree"] = lines[i].lstrip("·• ").strip()
        i += 1
    # Pronouns or verification badges sometimes sit between the name and the headline.
    if i < len(lines):
        out["headline"] = lines[i]
        i += 1
    if i < len(lines) and lines[i] != "Información de contacto":
        out["location"] = lines[i]
        i += 1
    rest = lines[i:]
    if "Información de contacto" in rest:
        rest = rest[rest.index("Información de contacto") + 1:]
    orgs = []
    for j, line in enumerate(rest):
        if re.match(r"^[\d.]+ seguidores$", line):
            out["followers"] = int(line.split()[0].replace(".", ""))
            continue
        if line == "contactos" and j:
            out["connections"] = rest[j - 1]
            continue
        if re.search(r"contactos? en común|es contacto en común|Seguido por", line):
            out["mutual_connections"].append(line)
            continue
        if line.endswith("tu contacto") or ", tu contacto en " in line or ", tu contacto" in line:
            out["can_introduce"].append(line)
            continue
        if line in ("Enviar mensaje", "Conectar", "Seguir", "Más", "Guardar en Sales Navigator", "Sales Insights"):
            break
        if j + 1 < len(rest) and rest[j + 1] == "contactos":
            continue
        orgs.append(line)
    if orgs:
        out["current_company"] = orgs[0]
    if len(orgs) > 1:
        out["school"] = orgs[1]
    return out


def parse_sales_insights(lines_all):
    """People LinkedIn offers as an introduction path ("Personas que pueden presentarte")."""
    found = []
    if "Personas que pueden presentarte" in lines_all:
        k = lines_all.index("Personas que pueden presentarte") + 1
        for line in lines_all[k:k + 12]:
            if line in ("Ver todas las vías", "Mostrar toda la información") or SECTION_RE.match(line):
                break
            if line and not line.startswith("No se han encontrado contactos"):
                found.append(line)
    return found


def is_tail(line):
    """Lines that end a previous entry: description cut, skills summary, notes."""
    return (not line or line in NOISE or line.endswith("… más") or line.startswith(("Nota:", "Actividades y grupos:", "Mostrar todos"))
            or re.search(r" y \d+ aptitud(?:es)? más$", line) is not None)


def nonempty(lines):
    return [line for line in lines if line and line != "\u200b" and not line.startswith("Mostrar todos")]


def looks_like_skills(line):
    return bool(re.search(r" y \d+ aptitud(?:es)? más$", line)) or (
        len(line) < 140 and not line.endswith((".", ":")) and (", " in line or " y " in line))


def is_place(line):
    parts = [x.strip() for x in line.split(" · ")]
    if parts[-1] in WORK_MODE:
        return True
    return (len(line) < 80 and not line.endswith(".") and not re.search(r"aptitud(?:es)? más$", line)
            and (", " in line or " y alrededores" in line or re.search(r"España|Spain|Madrid|Barcelona", line) is not None))


def split_desc(block):
    """Split the lines after an entry header into description and the trailing skills line."""
    desc = [line for line in block if line not in NOISE and line != "Actualidad"]
    skills = None
    if desc and looks_like_skills(desc[-1]) and (len(block) >= 2 and "… más" in block[-3:] or re.search(r"aptitud(?:es)? más$", desc[-1])):
        skills = desc.pop()
    return "\n".join(desc).strip() or None, skills


def parse_experience(lines):
    lines = nonempty(lines)
    anchors, group, group_at = [], None, None
    for i, line in enumerate(lines):
        nxt = lines[i + 1] if i + 1 < len(lines) else ""
        total = (DURATION.match(nxt) or TOTAL.match(nxt)) and not DATE_LINE.match(nxt)
        if not DATE_LINE.match(line) and total and not DATE_LINE.match(lines[i - 1] if i else ""):
            group, group_at = line, i
            continue
        m = DATE_LINE.match(line)
        if not m:
            continue
        p1 = lines[i - 1] if i >= 1 else ""
        p2 = lines[i - 2] if i >= 2 else ""
        start = i - 2
        etype = None
        if " · " in p1 and p1.rsplit(" · ", 1)[-1].strip().lower() in EMPLOYMENT:
            company, etype = p1.rsplit(" · ", 1)
            title = p2
            group = None
        elif p1.lower() in EMPLOYMENT:
            etype, title, company = p1, p2, group
        elif group and (p2 == group or is_tail(p2) or DURATION.match(p2) or TOTAL.match(p2) or DATE_LINE.match(p2) or is_place(p2)
                        or p2.lower() in EMPLOYMENT or looks_like_skills(p2)):
            title, company, start = p1, group, i - 1
        elif i < 2 or is_tail(p2) or DATE_LINE.match(p2):
            # A role right after another one with no company line of its own: LinkedIn groups roles at the same
            # company under it, so it inherits the previous entry's company.
            title, company, start = p1, (anchors[-1]["company"] if anchors else None), i - 1
        else:
            title, company = p2, p1
        if group and group_at is not None and 0 <= start - group_at <= 4:
            start = group_at
        anchors.append({"i": i, "start": max(start, 0), "title": title, "company": company, "employment_type": etype,
                        "dates": line.split(" · ")[0], "duration": m.group("dur"), "current": "actualidad" in line.lower()})
    entries = []
    for k, a in enumerate(anchors):
        stop = anchors[k + 1]["start"] if k + 1 < len(anchors) else len(lines)
        block = lines[a["i"] + 1:stop]
        location = work_mode = None
        for j, line in enumerate(block[:3]):
            if line == "Actualidad":
                continue
            parts = [s.strip() for s in line.split(" · ")]
            if is_place(line):
                if parts[-1] in WORK_MODE:
                    work_mode = parts.pop()
                location = " · ".join(parts) or None
                block = block[:j] + block[j + 1:]
                break
        desc, skills = split_desc(block)
        entries.append({k2: a[k2] for k2 in ("title", "company", "employment_type", "dates", "duration", "current")}
                       | {"location": location, "work_mode": work_mode, "description": desc, "skills": skills})
    return entries


SCHOOL_WORDS = re.compile(r"Universi|School|Escuela|College|Instituto|Institute|IES |Colegio|Business|Academy|Academia|Polit|ESADE|ICADE|CUNEF|CEU|UNED|Bootcamp", re.I)


def parse_education(lines):
    lines = nonempty(lines)
    entries, used = [], set()
    for i, line in enumerate(lines):
        if not (DATE_LINE.match(line) or (SINGLE_DATE.match(line) and len(line) < 20)):
            continue
        p1 = lines[i - 1] if i >= 1 else ""
        p2 = lines[i - 2] if i >= 2 else ""
        p2_ok = i >= 2 and (i - 2) not in used and not is_tail(p2) and not DATE_LINE.match(p2) and not SINGLE_DATE.match(p2)
        if p2_ok and SCHOOL_WORDS.search(p1) and not SCHOOL_WORDS.search(p2):
            p2_ok = False
        if p2_ok:
            school, degree = p2, p1
            used.update({i - 1, i - 2})
        else:
            school, degree = p1, None
            used.add(i - 1)
        used.add(i)
        entries.append({"school": school, "degree": degree, "dates": line})
    # Schools listed without dates: a short name followed by a degree line.
    degree_like = re.compile(r", |Grado|Máster|Master|Bachelor|Degree|Licenciatura|Ingenier|Doctor|PhD|Diploma|Bachillerato|MBA", re.I)
    for i in range(len(lines) - 1):
        a, b = lines[i], lines[i + 1]
        if {i, i + 1} & used or is_tail(a) or len(a) > 70 or a.endswith(".") or DATE_LINE.match(b) or SINGLE_DATE.match(b):
            continue
        if degree_like.search(b) and not degree_like.search(a) and len(b) < 160 and not b.endswith("."):
            entries.append({"school": a, "degree": b, "dates": None})
            used.update({i, i + 1})
    return entries


def parse_dated_items(lines, issued_prefix=None):
    """Projects and honors: a name followed by a date line (or "Expedido por X · date")."""
    lines = nonempty(lines)
    items = []
    for i, line in enumerate(lines):
        if issued_prefix and line.startswith(issued_prefix) and i:
            by, _, when = line[len(issued_prefix):].partition(" · ")
            items.append({"name": lines[i - 1], "by": by.strip() or None, "date": when.strip() or None})
        elif not issued_prefix and i and re.match(rf"^{WHEN}\s*[-–]\s*{WHEN}$", line, re.I):
            items.append({"name": lines[i - 1], "date": line})
    return items


def parse_simple(lines, max_items=40):
    """Sections that are lists of short lines (skills, languages, interests)."""
    return [line for line in content(lines) if not line.startswith("Mostrar todas")][:max_items]


def parse_languages(lines):
    items, rest = [], [line for line in content(lines) if not line.startswith("Mostrar todos")]
    i = 0
    while i < len(rest):
        lang = rest[i]
        level = rest[i + 1] if i + 1 < len(rest) and re.search(r"competencia|nativ|bilingüe|básica|profesional|limitada", rest[i + 1], re.I) else None
        items.append({"language": lang, "level": level})
        i += 2 if level else 1
    return items


def parse_certifications(lines):
    rest = content(lines)
    items = []
    for i, line in enumerate(rest):
        if line.startswith("Expedición:"):
            name = rest[i - 2] if i >= 2 else None
            issuer = rest[i - 1] if i >= 1 else None
            items.append({"name": name, "issuer": issuer, "issued": line.replace("Expedición:", "").strip()})
    return items


def parse_activity(lines, name, max_posts=5, max_chars=700):
    rest = [line for line in lines if line not in ("​", "Mostrar traducción")]
    followers = next((line for line in rest if re.match(r"^[\d.]+ seguidores$", line)), None)
    posts, cur = [], None
    first = name.split()[0] if name else ""
    for line in rest:
        if line == name or (first and line.startswith(first) and len(line) < 60 and cur is not None and not cur):
            if cur:
                posts.append(cur)
            cur = []
            continue
        if cur is not None:
            cur.append(line)
    if cur:
        posts.append(cur)
    out = []
    for p in posts[:max_posts]:
        body = [line for line in p if line and not re.match(r"^[·•]\s*(1er|2º|3er\+?)", line) and line not in NOISE]
        when = next((line for line in body if re.search(r"\b(hora|horas|día|días|semana|semanas|mes|meses|año|años) •", line)), None)
        text = "\n".join(body)
        out.append({"when": when.split(" •")[0] if when else None, "text": text[:max_chars] + ("…" if len(text) > max_chars else "")})
    return {"followers": followers, "posts": out}


def parse_profile(raw, person):
    if raw.get("status") == 404:
        return {"id": person["id"], "name": person["name"], "linkedin_url": raw.get("requested_url"), "status": "404"}, None
    lines = clean_lines(raw.get("text", ""))
    top, sections = split_sections(lines)
    profile = {"id": person["id"], "name": person["name"], "linkedin_url": raw.get("final_url"),
               "fetched_at": raw.get("fetched_at"), "full_scroll": raw.get("scroll") == "full"}
    profile.update(parse_top(top, person["name"]))
    profile["can_introduce"] = profile["can_introduce"] or parse_sales_insights(top)
    sec = {k: v["lines"] for k, v in sections.items()}
    about = content(sec.get("Acerca de", []))
    profile["about"] = "\n".join(line for line in about if not line.startswith("Principales aptitudes")) or None
    top_skills = next((about[i + 1] for i, line in enumerate(about) if line.startswith("Principales aptitudes") and i + 1 < len(about)), None)
    profile["top_skills"] = top_skills
    profile["services"] = parse_simple(sec.get("Servicios", []), 15) or None
    profile["experience"] = parse_experience(sec.get("Experiencia", []))
    profile["education"] = parse_education(sec.get("Educación", []))
    profile["certifications"] = parse_certifications(sec.get("Licencias y certificaciones", []))
    profile["skills"] = [s for s in parse_simple(sec.get("Aptitudes", []), 40) if " en " not in s and not s.startswith(("Respaldado", "Mostrar"))] if "Aptitudes" in sec else []
    profile["skills_total"] = sections.get("Aptitudes", {}).get("count")
    profile["languages"] = parse_languages(sec.get("Idiomas", []))
    profile["projects"] = parse_dated_items(sec.get("Proyectos", []))
    profile["honors"] = parse_dated_items(sec.get("Reconocimientos y premios", []), "Expedido por ")
    for key, name in (("publications", "Publicaciones"),
                      ("courses", "Cursos"), ("volunteering", "Voluntariado"), ("organizations", "Organizaciones"),
                      ("featured", "Destacado")):
        profile[key] = parse_simple(sec.get(name, []), 30) if name in sec else []
    rec = content(sec.get("Recomendaciones", []))
    profile["recommendations"] = [line for line in rec if line.startswith(("Recibidas", "Enviadas"))]
    links = set(raw.get("links") or [])
    links.update(u.rstrip(".,;") for u in URL_RE.findall(raw.get("text", "")))
    profile["links"] = sorted(u for u in links if "linkedin.com/" not in u)
    # Company and school pages linked anywhere on the profile, including the ones the person only follows.
    profile["linkedin_org_links"] = sorted(u for u in links if "linkedin.com/" in u)
    profile["sections_seen"] = list(sections)
    activity = parse_activity(sec.get("Actividad", []), profile["name"])
    if profile["followers"] is None and activity["followers"]:
        profile["followers"] = int(activity["followers"].split()[0].replace(".", ""))
    known = {e["company"] for e in profile["experience"]} | {e["school"] for e in profile["education"]} | {p["name"] for p in profile["projects"]}
    profile["skills"] = list(dict.fromkeys(s for s in profile["skills"] if s not in known and not s.startswith(("Calificación", "Calificaciones"))))
    return profile, activity


def main(sala_dir):
    sala = Path(sala_dir)
    people = json.loads((sala / "personas.json").read_text(encoding="utf-8"))
    raw_dir = sala / "linkedin" / "raw"
    profiles, activity = [], {}
    for person in people:
        f = raw_dir / f"{person['id']}.json"
        if not f.exists():
            continue
        prof, act = parse_profile(json.loads(f.read_text(encoding="utf-8")), person)
        profiles.append(prof)
        if act and (act["posts"] or act["followers"]):
            activity[person["id"]] = {"name": person["name"], **act}
    (sala / "linkedin" / "perfiles.json").write_text(json.dumps(profiles, ensure_ascii=False, indent=2), encoding="utf-8")
    (sala / "linkedin" / "actividad.json").write_text(json.dumps(activity, ensure_ascii=False, indent=2), encoding="utf-8")
    with_exp = sum(1 for p in profiles if p.get("experience"))
    with_edu = sum(1 for p in profiles if p.get("education"))
    print(f"profiles: {len(profiles)} | with experience: {with_exp} | with education: {with_edu} | with activity: {len(activity)}")


if __name__ == "__main__":
    main(sys.argv[1])
