# ReiNet · instrucciones para agentes

Vale para Claude Code, Codex y Cursor cuando trabajen dentro de `reinet/`. Las reglas del repo están en el `CLAUDE.md` de la raíz y mandan sobre este fichero.

Para enchufar un front o la app de `web/` al motor: `docs/INTEGRACION.md`, con los clientes listos en `docs/integracion/`.

## Arrancar

```
python -I scripts/doctor.py           # crea .env si falta y dice qué está conectado, sin enseñar claves
python -I scripts/serve.py --local    # http://127.0.0.1:8766/live.html
python -I tests/test_reinet.py        # tiene que acabar en "0 fallos" antes de cada commit
python -I scripts/eval_motor.py       # orden de la gente de fuera sobre casos etiquetados
```

Sin dependencias: librería estándar de Python 3.10 o superior. Solo `anthropic` es opcional (`pip install -r requirements.txt`).

## Claves

- Van en `reinet/.env`, que git ignora. Nunca en código, commits, tests, capturas, docs ni en el chat.
- No leas ni imprimas `.env`. Para saber qué hay, `doctor.py`. En código se cargan con `fuera.cargar_env()`.
- Sin una clave, esa herramienta responde `not connected` y dice qué variable falta. No inventes datos para taparlo.
- No llames a proveedores de pago (Firecrawl, Apify, Unipile, Claude) para probar: los tests inyectan `fetch`, `leer` o `cliente` falsos. Una llamada real solo si la persona lo pide.
- `UNIPILE_API_KEY` es la cuenta de LinkedIn de quien la puso. Cada perfil leído es una visita desde su cuenta: como mucho 6 por búsqueda y nunca en lote. Solo lectura: nada de mensajes, invitaciones ni publicaciones.

## Cómo está hecho

- `motor/sala.py`: las 47 personas de la sala y `encaje()`. El código decide quién sale y por qué.
- `motor/fuera.py`: gente de fuera de la sala con un buscador. `motor/enriquecer.py`: perfil por cascada (Unipile, Apify, buscador) y anuncios. `motor/redactar.py`: Claude redacta el borrador con hechos ya citados. `motor/medir.py`: llamadas, tiempo y coste.
- `motor/mcp_server.py`: el catálogo `TOOLS` y `call()`. `scripts/serve.py` sirve la web y `/api/tool`, que ejecuta la misma herramienta que el MCP.
- `web/live.html` y `web/live.js`: la demo que llama al motor. `web/index.html`: el prototipo móvil con datos ya construidos (`web/data.js`, se regenera con `scripts/build.py`).

## Reglas

1. Claude redacta; nunca elige a quién enseñar ni ordena la lista.
2. Cada dato que se enseña lleva su fuente. Sin fuente, no sale.
3. De personas reales, solo datos profesionales públicos y ciudad. Ni email, ni teléfono, ni dirección, aunque el proveedor los devuelva.
4. Nada se envía desde ReiNet: los mensajes son borradores que copia la persona.
5. Lo leído de fuera de la sala no se guarda en disco. Excepción decidida por Miguel el 13/12/2026 para la demo: lo que lee `buscar_persona` (la ficha de quien se busca a sí mismo) se guarda en Supabase con `REINET_GUARDAR_FUERA=1`, y la respuesta lo dice en `aviso`. `buscar_fuera`, `enriquecer_perfil` y `redactar_mensaje` siguen sin guardar nada.
6. Una herramienta nueva se añade en `TOOLS`, en `call_sala()`, en `FUERA` si no lleva persona del dataset, en `DEMO` si es real, y con un test que pase por `call()`.
7. Sin nombres, ids ni enlaces de personas reales en tests ni en docs.
