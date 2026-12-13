# Migración de ReiNet al Vercel de Alex

13/12/2026. El Vercel Hobby de `mimuelas` (proyecto `reinet`) agotó los 100 despliegues del día, sobre todo por las previews de cada rama del workflow `.github/workflows/deploy.yml`. ReiNet pasa a desplegarse desde el Vercel de Alex. Supabase sigue siendo la nuestra (`reinet`, ref `aviyhhabuudbnuqrakjp`); las claves de Claude (Anthropic) y de Firecrawl son las de Alex.

Las claves no están en este repo: van en el archivo `reinet-claves-para-alex.env` que Miguel le pasa a Alex aparte.

## Qué se despliega

- **Front estático**: `prototypes/` (`outputDirectory` de `vercel.json`); `/` redirige a `/app/`. Sin paso de build (`buildCommand` vacío).
- **Funciones Node** (`api/*.js`, Node 22 por `engines` de `package.json`, dependencia `@anthropic-ai/sdk` por `npm install`): chat del agente, MCP para chatbots, solicitudes, Gmail, intención, enlace del MCP.
- **Funciones Python** (`api/*.py`, dependencias en `requirements.txt` de la raíz): motor de Alex (`tool.py`, `persona.py`, `health.py`). `vercel.json` les mete `reinet/motor` y `reinet/data` con `includeFiles`.
- `vercel.json` ya lo trae todo (duraciones de 120 s incluidas) y tiene `git.deploymentEnabled: false`: Vercel no despliega solo por cada push; despliega el workflow de GitHub Actions.

## Pasos

1. **Crear el proyecto en el Vercel de Alex.** Desde una copia local del repo:
   ```
   npx vercel@69.1.0 login
   npx vercel@69.1.0 link        # crea el proyecto (p. ej. «reinet») en su cuenta
   ```
   Framework «Other», sin build, directorio de salida `prototypes` (lo coge de `vercel.json`).
2. **Variables de entorno** (Settings › Environment Variables, entorno **Production**), con los valores del archivo `.env` que le pasa Miguel (`ANTHROPIC_API_KEY` y `FIRECRAWL_API_KEY` van vacías: pone las suyas):
   | Variable | Para qué |
   |---|---|
   | `ANTHROPIC_API_KEY` | **La de Alex**: chat del agente, ronda de agentes, lectura de perfiles |
   | `SUPABASE_URL` | Supabase `reinet` |
   | `SUPABASE_ANON_KEY` | Comprobar el login de cada petición |
   | `SUPABASE_SERVICE_ROLE_KEY` | Cuentas, solicitudes, estado del agente, tokens del MCP (solo servidor) |
   | `APIFY_TOKEN` | LinkedIn en vivo, búsqueda web, Instagram, anuncios de Meta |
   | `UNIPILE_API_KEY` | Perfiles y publicaciones de LinkedIn |
   | `NOVA_API_KEY` | Nova Recruiter (staging) |
   | `REINET_GUARDAR_FUERA` | `1`: guarda en Supabase las fichas leídas en vivo |
   | `FIRECRAWL_API_KEY` | **La de Alex** |
   | `REINET_PUBLIC_URL` | Opcional: URL pública si no se traslada `reinet-working.vercel.app` (paso 5) |

   Se cargan rápido con `npx vercel@69.1.0 env add <NOMBRE> production` o pegando el archivo en la pantalla de variables (acepta un `.env` pegado). Telegram ya no existe: sus tres variables no hacen falta.
3. **Despliegue: GitHub Actions con las claves de Alex (recomendado).** El workflow sigue sirviendo y evita el bloqueo de Hobby a autores que no son del equipo (despliega una copia sin `.git`). En el repo de GitHub, Settings › Secrets and variables › Actions, cambiar:
   - `VERCEL_TOKEN`: un token de Alex (vercel.com › Account Settings › Tokens).
   - `VERCEL_ORG_ID` y `VERCEL_PROJECT_ID`: los de `.vercel/project.json` que deja el `vercel link` del paso 1.

   Si Alex no es admin del repo, se los pasa a Miguel y los pone él. En esta rama el workflow ya **solo despliega `main`** (antes cada push a cualquier rama gastaba un despliegue preview: eso fue lo que agotó el cupo). Para probar una rama, `npx vercel@69.1.0 deploy` a mano o «Run workflow» en Actions.

   Alternativa: conectar el repo por Git en el Vercel de Alex. Requiere que la app de Vercel en GitHub tenga acceso al repo de `mimuelas` y quitar `git.deploymentEnabled: false` de `vercel.json`; con Hobby, además, Vercel bloquea los commits de autores que no son del equipo de Alex. Si se elige esta vía, el workflow sobra y se borra (decisión del equipo; no está borrado).
4. **Primer despliegue**: con los secretos cambiados, cualquier push a `main` (o «Run workflow» en Actions sobre `main`). A mano: `npx vercel@69.1.0 deploy --prod`.
5. **Dominio (recomendado: trasladar `reinet-working.vercel.app`).** Los decks, el QR, los orígenes de Google y las direcciones MCP que ya tiene la gente apuntan a `reinet-working.vercel.app`. Si se traslada, no hay que tocar nada más:
   1. Nosotros (cuenta `mimuelas`): proyecto `reinet` › Settings › Domains › quitar `reinet-working.vercel.app` (y `reinet-blond.vercel.app` si se quiere conservar también).
   2. Alex: su proyecto › Settings › Domains › añadir `reinet-working.vercel.app`.

   Si no se traslada, Alex queda con su propia URL (`https://<su-proyecto>.vercel.app`) y hay que hacer lo de «Fuera de Vercel».

## Fuera de Vercel (solo si cambia la URL)

- **Login con Google**: el cliente OAuth «ReiNet web» (proyecto de Google Cloud `reinet`, cuenta de Miguel) solo acepta los orígenes autorizados. Alex nos pasa su URL y la añadimos nosotros en «Orígenes de JavaScript autorizados». Sin eso, el botón de Google y la conexión de Gmail fallan en su dominio. El ID de cliente está en `prototypes/app/app.js` (`GOOGLE_CLIENT_ID`) y no cambia.
- **Supabase**: nada. El login usa `signInWithIdToken` (sin redirecciones) y el front lleva la URL y la clave pública en `prototypes/app/db.js`.
- **MCP para chatbots**: la dirección que da Configuración › Asistente de IA se construye con el dominio desde el que se abre la app (`api/mcp-link.js`): `https://<dominio>/api/mcp?k=<token>`. Los tokens viven en Supabase y siguen valiendo; quien ya conectó su chatbot con `reinet-working.vercel.app` tiene que copiar la dirección nueva y cambiarla en su chatbot.
- **Enlaces de invitación**: `REINET_PUBLIC_URL` con la URL nueva (lo usa `api/_db.js`; sin ella apuntan a `reinet-working.vercel.app`).
- **Decks y QR**: apuntan a `reinet-working.vercel.app`; habría que regenerarlos.

## Cómo comprobar que funciona

Con `URL` = el dominio final:

1. `curl -s $URL/api/health`: `ok: true`, y en `providers` `true` para Apify, Unipile, Firecrawl y Claude (nunca enseña claves).
2. Abrir `$URL/app/` en el móvil y **entrar con Google**: si falla con «origin not allowed», falta el origen del paso «Login con Google».
3. **Chat**: tecla de destellos de la cabecera › preguntar «¿a quién debería escribir hoy?»: responde en directo y usa herramientas del motor.
4. **Buscar persona**: buscador de nombres › nombre y apellido de alguien de fuera › «Buscarme en directo fuera de la sala»: monta la ficha con fuentes en 6-9 s.
5. **MCP**: Configuración › Asistente de IA › Conectar › copiar la dirección y probarla:
   ```
   curl -s -X POST "<dirección>" -H "Content-Type: application/json" -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
   ```
   Devuelve la lista de herramientas. Después, añadirla como servidor MCP remoto en Claude o ChatGPT y pedirle «usa ReiNet para decirme a quién escribir hoy».
6. Configuración › Herramientas › **Gmail** › Conectar: abre el permiso de Google y queda «Conectado».
