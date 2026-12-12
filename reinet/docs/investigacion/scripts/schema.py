import sys, json, os
sys.stdout.reconfigure(encoding="utf-8")
base = sys.argv[1]
for name in ["respuestas", "historial_laboral", "empresas", "relaciones", "cuestionario"]:
    with open(os.path.join(base, name + ".json"), encoding="utf-8") as f:
        d = json.load(f)
    print("=====", name, type(d).__name__, len(d))
    rows = d if isinstance(d, list) else list(d.values())
    keys = []
    for r in rows:
        if isinstance(r, dict):
            for k in r:
                if k not in keys:
                    keys.append(k)
    for k in keys:
        vals = [r.get(k) for r in rows if isinstance(r, dict)]
        nonnull = [v for v in vals if v not in (None, "", [])]
        types = sorted({type(v).__name__ for v in vals})
        ex = nonnull[0] if nonnull else None
        exs = json.dumps(ex, ensure_ascii=False)
        if len(exs) > 110:
            exs = exs[:110] + "..."
        nd = len({json.dumps(v, ensure_ascii=False, sort_keys=True) for v in nonnull})
        print(f"{k} | {','.join(types)} | llenos={len(nonnull)} | distintos={nd} | ej={exs}")
    if name == "cuestionario":
        for r in rows:
            print(json.dumps(r, ensure_ascii=False)[:400])
