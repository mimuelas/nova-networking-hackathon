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

ROOT = Path(__file__).resolve().parent.parent
if sys.version_info < (3, 10):
    print(f"!!  Python {sys.version.split()[0]}: hace falta 3.10 o superior")
if not (ROOT / ".env").exists():  # primera vez: plantilla vacía, nunca pisa una existente
    (ROOT / ".env").write_text((ROOT / "env.example").read_text(encoding="utf-8"), encoding="utf-8")
    print("Creado reinet/.env desde env.example. Rellena las claves que tengas; sin ninguna, la demo de la sala funciona igual.\n")
for e in fuera.estado():
    print(f"{'OK ' if e['conectado'] else '-- '} {e['proveedor']:<10} {e['variable']:<30} {e['para']}")
try:
    import importlib.util
    sdk = importlib.util.find_spec("anthropic") is not None
except Exception:
    sdk = False
print(f"{'OK ' if sdk else '-- '} sdk        anthropic{'' if sdk else '  (falta: pip install -r requirements.txt; sin él, Claude no redacta)'}")
print("\nSiguiente: python -I scripts/serve.py --local   y abre http://127.0.0.1:8766/live.html")
if "--probar" in sys.argv:
    import sala
    a = sys.argv[sys.argv.index("--probar") + 1:]
    r = fuera.buscar(sala.Sala(), a[0], a[1] if len(a) > 1 else None, limite=5)
    print("\n" + r["modo"], "·", "; ".join(r["consultas"]))
    for g in r["gente"]:
        print(f"  {g['puntos']}  {g['nombre']} — {g['titular'] or ''}\n     {'; '.join(m['dato'] for m in g['motivos'])}\n     {g['url']}")
    print(r.get("nota") or f"{len(r['gente'])} people, {r.get('descartados', 0)} dropped for having no checkable reason")
