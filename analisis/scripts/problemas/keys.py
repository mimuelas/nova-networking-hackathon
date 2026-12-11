import json, sys
d = json.load(open(sys.argv[1], encoding='utf-8'))
print(type(d), len(d))
r = d[0] if isinstance(d, list) else d
if isinstance(d, dict): print(list(d.keys())[:10]); r = list(d.values())[0]; r = r[0] if isinstance(r, list) else r
for k, v in r.items(): print(k, '=>', repr(v)[:80])
