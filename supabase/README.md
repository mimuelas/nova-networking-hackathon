# Supabase de ReiNet

Proyecto `reinet` (ref `aviyhhabuudbnuqrakjp`, Fráncfort, plan Free), en la cuenta de Supabase de Miguel (mikkeek99, organización `bwenger`). Dirección: `https://aviyhhabuudbnuqrakjp.supabase.co`. Creado el 12/12/2026 con la Management API.

## Qué hay

| Tabla | Qué guarda | Quién la lee |
|---|---|---|
| `people` | Una fila por persona: nombre, titular, empresa, ciudad, enlaces, qué ofrece y qué busca, y el perfil estructurado (`profile`). `aliases` lleva sus otros ids (`S-xxxxxxxx` del motor, `T-*`/`J-*` de la app). `kind`: `participant`, `judge`, `dataset` (simulada, `simulated = true`) o `external` (alguien buscado en vivo). | Servidor; cada cuenta, solo su propia persona |
| `sources` | Una fila por lectura de una fuente: `kind` (linkedin, web_research, firecrawl, apify…), `url`, `tool`, `fetched_at` y la respuesta tal cual (`raw`). | Igual |
| `facts` | Un dato por fila, con su `url`, su `evidence` (por qué es esa persona), `category` y `confidence` (`confirmed`, `inferred`, `doubtful`). | Igual |
| `accounts` | Una fila por usuario de Auth (la crea un trigger al registrarse): correo, nombre y foto de Google, `app_pid` (el perfil con el que entra en la app), `person_id` (se resuelve solo desde `app_pid`), `onboarding`, `progress`, `tips`. | Solo su dueño |
| `messages` | Lo que la persona envía desde la app (mensaje, café, evento, presentación). | Solo su dueño |
| `photos` | La foto de cada perfil de LinkedIn que ReiNet ha leído (sala o fuera), por `slug`, con `url` y `read_at`. La rellenan `fotos_perfil` y cada lectura de perfil por Apify; las listas de `buscar_persona` y `buscar_fuera` salen ya con las guardadas. Decidido por Miguel el 13/12: se guardan las fotos de todos. | Solo el servidor |
| `agent_state` | Estado del agente por usuario y clave (`mcp`, `chat:web`…), del endpoint de chat y sus conectores. | Solo el servidor |

Sin correos, teléfonos ni direcciones de personas reales (`reinet/CLAUDE.md`, regla 3): `people` no tiene columna para ello y la carga se salta los bloques de contacto.

**Seguridad (RLS)**: quien no ha entrado no lee nada. Quien ha entrado lee y cambia solo su cuenta y sus mensajes, y lee solo la persona unida a su cuenta. Lo que la app enseñe de otras personas lo sirve el servidor, que usa la clave `service_role` (se salta RLS; nunca en el navegador). Límite conocido: una cuenta elige quién es en la app, así que puede unirse a cualquier persona y leer su ficha; no hay verificación de identidad.

## Acceso (Auth)

- **Google**: activado con el cliente OAuth «ReiNet web» (proyecto de Google Cloud `reinet`). La app usa el botón de Google (Google Identity Services) y entrega el token a Supabase con `signInWithIdToken`, con nonce. No hay redirección ni secreto de cliente: basta con que el origen esté dado de alta en el cliente de Google (`https://reinet-working.vercel.app`, `https://reinet-blond.vercel.app`, `https://reinet-app.vercel.app`, `http://localhost:4173`, `http://localhost`).
- **Anónimo**: activado. Quien entra eligiendo su nombre, sin Google, recibe una cuenta anónima para que su onboarding y sus mensajes también se guarden. Límite subido a 300 altas por hora y dirección IP (toda la sala sale por la misma wifi).

## Variables

| Variable | Dónde | Para qué |
|---|---|---|
| `SUPABASE_URL` | servidor y `.env` | dirección del proyecto |
| `SUPABASE_ANON_KEY` | servidor, `.env` y front (`prototypes/app/db.js`; es pública) | comprobar la sesión de un usuario |
| `SUPABASE_SERVICE_ROLE_KEY` | **solo servidor** y `.env` | leer y escribir todo |

Los valores están en Bitwarden (`env/REINET_SUPABASE_URL`, `env/REINET_SUPABASE_ANON_KEY`, `env/REINET_SUPABASE_SERVICE_ROLE_KEY`, `env/REINET_SUPABASE_DB_PASSWORD`), en `.env` de la raíz (ignorado) y en Vercel.

## Cliente para el servidor

Python, sin dependencias: `reinet/motor/bd.py`.

```python
import bd                                   # con reinet/motor en sys.path, como api/_motor.py
if bd.conectado():                          # False si faltan las variables; el resto lanza ValueError
    p = bd.guardar_persona({"nombre": "…", "titular": "…", "linkedin": "https://www.linkedin.com/in/…"})
    f = bd.guardar_fuente(p["id"], "firecrawl", "https://…", raw=respuesta, herramienta="fuera.py")
    bd.guardar_datos(p["id"], [{"categoria": "project", "texto": "…", "url": "https://…", "evidencia": "…"}], fuente_id=f["id"])
    ficha = bd.leer_persona(p["id"])        # también por alias (S-…, T-…) o por URL de LinkedIn; trae sources y facts
    cuenta = bd.cuenta_de(token)            # la cuenta del usuario que manda `Authorization: Bearer <token>`
    bd.enlazar_cuenta(cuenta["id"], p["id"])  # la app abrirá ese perfil
```

`guardar_persona` acepta los nombres del motor (nombre, titular, ciudad, empresa, ofrece, busca…) o los de las columnas; empareja por id, alias o LinkedIn y, si la persona es nueva, le da un id `p-<uuid>`. Volver a guardar una fuente (`persona, tipo, url`) sustituye sus datos, no los duplica.

Node (funciones `api/*.js`): no hay módulo aparte; `api/_auth.js` comprueba el token del usuario y la tabla `agent_state` se lee por REST con la clave `service_role`.

## Cliente del navegador

`prototypes/app/db.js` (con `prototypes/app/vendor/supabase-2.120.0.js`, la librería oficial en versión fija, sin compilación). Deja `window.ReiNetDB`:

- `await ReiNetDB.ready`: la cuenta y los mensajes de quien ya tenía sesión, o `null`.
- `await ReiNetDB.token()`: el token de acceso para mandar `Authorization: Bearer …` a las rutas de `api/`.
- `ReiNetDB.account()`: la fila de `accounts` (`id`, `email`, `name`, `picture`, `app_pid`, `person_id`…).

`app.js` lo usa para entrar (Google o anónimo), unir la cuenta al perfil elegido y guardar cada 1,5 s lo que cambie del onboarding, el progreso, los avisos vistos y los mensajes enviados. El navegador conserva una copia (`reinet:sesion`) solo para pintar al instante; al abrir, manda lo que hay en la base. Si Supabase no responde, la app sigue con esa copia.

## Cambiar el esquema y cargar datos

- Migraciones en `supabase/migrations/`, con la versión que les dio Supabase al aplicarlas. Se aplican con la Management API (`POST /v1/projects/<ref>/database/migrations`, con el token `env/SUPABASE_ACCESS_TOKEN` de Bitwarden) o con `supabase db push`.
- Carga de lo que ya hay en el repo: `python -I supabase/seed.py` (con `--dry` solo cuenta). Lee `privado/analisis/sala/`, `reinet/data/sala/` y `prototypes/app/data.js`. **La investigación de la sala no está en el repo** (es público desde el 13/12): vive en `privado/`, ignorada por git, en el PC de Miguel y ya cargada en esta base. Cargado el 12/12/2026: 54 personas (43 participantes, 4 jueces y las 7 personas simuladas que enseña la app), 283 fuentes y 1.573 datos. Se puede repetir.
- La precarga de más gente no está hecha (pendiente de decidir): el esquema ya la admite (`kind = 'external'`).
