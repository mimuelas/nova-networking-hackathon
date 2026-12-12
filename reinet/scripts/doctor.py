"""ReiNet · qué proveedores están conectados. Nunca imprime una clave.

  python -I scripts/doctor.py                    # qué hay en reinet/.env
  python -I scripts/doctor.py --probar S-xxxxxxxx [vender|contratar|socio|inversion]   # una búsqueda real fuera de la sala
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "motor"))
import enriquecer  # noqa: E402,F401  (registra Unipile)
import fuera  # noqa: E402
import redactar  # noqa: E402,F401  (registra Claude)

for e in fuera.estado():
    print(f"{'OK ' if e['conectado'] else '-- '} {e['proveedor']:<10} {e['variable']:<30} {e['para']}")
if "--probar" in sys.argv:
    import sala
    a = sys.argv[sys.argv.index("--probar") + 1:]
    r = fuera.buscar(sala.Sala(), a[0], a[1] if len(a) > 1 else None, limite=5)
    print("\n" + r["modo"], "·", "; ".join(r["consultas"]))
    for g in r["gente"]:
        print(f"  {g['puntos']}  {g['nombre']} — {g['titular'] or ''}\n     {'; '.join(m['dato'] for m in g['motivos'])}\n     {g['url']}")
    print(r.get("nota") or f"{len(r['gente'])} people, {r.get('descartados', 0)} dropped for having no checkable reason")
