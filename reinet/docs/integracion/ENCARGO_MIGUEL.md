# Encargo para el agente de Miguel: enchufar el motor de datos a `web/`

Este fichero es un encargo completo. Se puede pegar tal cual a Claude Code, Codex o Cursor abierto en la raíz del repo.

## Objetivo

Que la ficha de cada persona en la app publicada (`web/`, https://reinet-blond.vercel.app) pueda, **solo si la persona lo pide**:

1. Buscar gente de fuera de la sala que encaje con ella, con el motivo y la fuente de cada uno.
2. Redactar un primer mensaje para una de esas personas, con los datos que se han usado y un aviso si eran flojos.

Las dos cosas las hace el motor de datos de `reinet/` (Python, rama `reinet-prototipo`). La app solo lo llama.

## Hecho cuando

- En `/sala/<id>` hay un bloque «Fuera de esta sala» con un botón. Al pulsarlo salen hasta 5 personas con motivo, fuente y enlace.
- Cada persona tiene «Escribir un primer mensaje», que enseña el borrador y su aviso.
- Sin motor conectado, el bloque dice que no está conectado. No enseña nada inventado.
- `npm run build` pasa en `web/`, y `python -I reinet/tests/test_reinet.py` acaba en `0 fallos`.
- `docs/estado-actual.md` actualizado en el mismo commit, como pide el `CLAUDE.md` de la raíz.

## Pasos

### 1. Traer el motor a tu rama

`main` no tiene la carpeta `reinet/`. Tráela sin fusionar nada más:

```
git fetch origin
git checkout origin/reinet-prototipo -- reinet
```

La rama `reinet-prototipo` solo cambia un fichero fuera de `reinet/`: añade el servidor `reinet` a `.mcp.json`. Es opcional.

Comprueba que funciona antes de tocar `web/`:

```
python -I reinet/scripts/doctor.py
python -I reinet/tests/test_reinet.py
```

### 2. Claves del motor

`doctor.py` crea `reinet/.env`. Rellena lo que tengas. Git lo ignora.

| Variable | Para qué | Dónde se saca |
|---|---|---|
| `FIRECRAWL_API_KEY` | Buscar fuera de la sala | firecrawl.dev → API keys |
| `ANTHROPIC_API_KEY` | Redactar el mensaje. Además `pip install -r reinet/requirements.txt` | La misma consola de la clave de `web/` |
| `UNIPILE_API_KEY` | Leer experiencia y publicaciones de LinkedIn. Opcional | Panel de Unipile, con la cuenta de LinkedIn conectada |
| `REINET_MCP_TOKEN` | El token que exige el modo público | `python -c "import secrets; print(secrets.token_urlsafe(32))"` |

Sin `UNIPILE_API_KEY` funciona igual: usa lo que enseña el buscador.

### 3. Arrancar el motor en modo público

```
python -I reinet/scripts/serve.py --local --publico
```

Solo sirve `/api`, todo con `Authorization: Bearer <REINET_MCP_TOKEN>`, y no arranca sin token. Prueba:

```
curl -s -X POST http://127.0.0.1:8766/api/tool -H "Authorization: Bearer <token>" -H "Content-Type: application/json" -d "{\"name\":\"buscar_fuera\",\"arguments\":{\"perfil\":{\"nombre\":\"Prueba\",\"rol\":\"Founder de una agencia de marketing\",\"ciudad\":\"Madrid\"},\"objetivo\":\"vender\"}}"
```

### 4. Darle una dirección pública

Vercel ejecuta Node y el motor es Python: tiene que correr en otro sitio. **Esto lo decide Miguel, no el agente.** Dos opciones:

- Un túnel desde el portátil que tiene el motor encendido. Rápido, pero ese portátil tiene que estar encendido durante el pitch.
- Un servidor con Python 3.10 y las variables del paso 2 en su panel.

### 5. Cuatro ficheros en `web/`

Están escritos y compilan contra `web/lib/types.ts`. Cópialos:

| De `reinet/docs/integracion/` | A |
|---|---|
| `motor.ts` | `web/lib/motor.ts` |
| `web/api-fuera-route.ts` | `web/app/api/fuera/route.ts` |
| `web/api-borrador-route.ts` | `web/app/api/borrador/route.ts` |
| `web/fuera.tsx` | `web/app/sala/[id]/fuera.tsx` |

Después, en `web/app/sala/[id]/page.tsx`, importa `Fuera` y ponlo debajo de `<Suggestions />`:

```tsx
import { Fuera } from "./fuera";
// ...
<Fuera me={{ id: person.id }} />
```

`fuera.tsx` usa las clases que ya usa `page.tsx` (`says`, `facts`, `src`, `notice`, `small`, `muted`). Los botones y las tarjetas van sin estilo: dales el de `globals.css`.

Antes de tocar rutas o componentes, lee `web/AGENTS.md`: esta versión de Next cambia cosas respecto a lo que conoces.

### 6. Variables en Vercel

`MOTOR_URL` (la dirección del paso 4, sin barra final) y `MOTOR_TOKEN` (el mismo valor que `REINET_MCP_TOKEN`). Luego `npx vercel deploy --prod` desde `web/`, como hasta ahora.

### 7. Opcional: meter el enriquecimiento en la base de datos

`reinet/data/export/enriquecimiento_sala.json` trae, por persona de la sala, hechos nuevos ya en el formato `{text, source}` de `RoomCard.facts`: su empresa según Nova, si esa empresa tiene vacantes abiertas y su trayectoria. Para el jurado trae además `encajan_en_sus_vacantes`: quién de la sala encaja en cada vacante de su empresa, con el motivo.

- Se cruza por `nombre`. Lo que no cruce, se deja fuera: no adivines.
- Añade los `facts` a los que ya tiene la ficha, sin duplicar por `text`.
- `encajan_en_sus_vacantes` y `vacantes_para_el` son tarjetas nuevas, no `matches`: enseña el motivo y el enlace de la vacante.
- `proyectos_para_el` (Shakers) es de uso interno: no lo enseñes en la app pública sin que Alex lo confirme.
- Se regenera con `python -I reinet/scripts/exportar_enriquecimiento.py`. El detalle de cada fichero está en `reinet/docs/INTEGRACION.md`.

## Reglas

- El token y las claves no llegan nunca al navegador. Las llamadas al motor salen de las rutas de `web/app/api/`, no de un componente.
- `roomAllowed()` delante de las dos rutas, como en `api/room`.
- No enseñes `puntos`: el brand book no quiere «score» ni «match». Se enseñan `reason` y `facts`.
- No guardes en ninguna base de datos lo que devuelve el motor sobre gente de fuera. No nos han dado sus datos: se lee a petición y se enseña (RGPD art. 14).
- No llames a `enriquecer_perfil` ni a `buscar_fuera` con `comprobar_ciudad` en bucle ni para toda la sala: cada perfil es una visita desde la cuenta de LinkedIn de quien puso la clave. El motor corta a los 40 por arranque.
- No cambies el motor para que elija él a quién enseñar con un modelo. El código decide; Claude redacta.
- Si algo del motor falla o falta, no lo parchees en `web/`: abre un comentario en el PR 1 o díselo a Alex.

## Referencia

Argumentos, campos de respuesta y tiempos de cada llamada: `reinet/docs/INTEGRACION.md`. Una pantalla que ya hace las dos cosas contra el motor, para comparar: `reinet/web/live.js`, bloque «Beyond this room».
