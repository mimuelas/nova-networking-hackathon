"""Shared loaders and helpers for the hackathon dataset analysis."""
import json, os, sys, collections, re

sys.stdout.reconfigure(encoding="utf-8")

def load(D):
    j = lambda n: json.load(open(os.path.join(D, "json", n + ".json"), encoding="utf-8"))
    R = j("respuestas"); H = j("historial_laboral"); E = j("empresas"); L = j("relaciones")
    return R, H, E, L

def split(v):
    return [x.strip() for x in (v or "").split(";") if x.strip()]

P26_RE = re.compile(r"\((E\d+)\)")

def p26_ids(v):
    return P26_RE.findall(v or "")

def cnt(values, total=None, top=None):
    c = collections.Counter(values)
    items = c.most_common(top)
    return items

def table(title, items, total, header=("Valor", "N")):
    print(f"\n### {title}")
    print(f"| {header[0]} | {header[1]} de {total} |")
    print("|---|---|")
    for k, v in items:
        print(f"| {k} | {v} |")

def median(xs):
    xs = sorted(xs); n = len(xs)
    if not n: return None
    return xs[n // 2] if n % 2 else (xs[n // 2 - 1] + xs[n // 2]) / 2

def mean(xs):
    return round(sum(xs) / len(xs), 2) if xs else None

SEN_ORDER = ["Junior", "Intermedio", "Senior", "Mánager", "Director/a", "C-level"]
