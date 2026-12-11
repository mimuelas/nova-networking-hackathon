import json, sys, os, collections
D = sys.argv[1]
for f in ["respuestas", "historial_laboral", "empresas", "relaciones"]:
    data = json.load(open(os.path.join(D, "json", f + ".json"), encoding="utf-8"))
    print("=====", f, type(data).__name__, len(data))
    rows = data if isinstance(data, list) else list(data.values())
    print("keys:", list(rows[0].keys()))
    for r in rows[:2]:
        print({k: (str(v)[:80]) for k, v in r.items()})
    # types and empties
    empt = collections.Counter()
    types = collections.defaultdict(collections.Counter)
    for r in rows:
        for k, v in r.items():
            types[k][type(v).__name__] += 1
            if v in (None, "", []):
                empt[k] += 1
    print("types:", {k: dict(v) for k, v in types.items()})
    print("empties:", dict(empt))
