# Encargo de noche: Vite, app.js por pantallas y Claude escribiendo los borradores

Guardado el 12/12/2026 por la noche. **Se lanza cuando Angels lo diga**, no antes. Es el texto que recibe el agente: está escrito para él.

---

## Para el agente

Trabajas solo, de noche, sin nadie a quien preguntar. Angels lo leerá por la mañana. Lo que no puedas decidir con lo que hay aquí, no lo decides: lo apuntas en el informe y sigues con lo demás.

### Contexto

- Repo del hackathon Claude Community × Nova (Madrid, entrega el **domingo 13/12 a las 15:30**). Lee primero `CLAUDE.md`, `docs/estado-actual.md` y la skill `recursos` (`~/.claude/skills/recursos/SKILL.md`): el Mac tiene 16 GB y hay más sesiones abiertas.
- La app es `prototypes/app/`: `index.html`, `app.js` (una sola IIFE de unas 1200 líneas), `app.css` (tokens de color, letra, radios, sombras y espacios en `:root`; clases `mt-*`/`mb-*` con la escala de Tailwind), `data.js` (generado por `build_data.py` desde el motor de Alex; **no se edita a mano**), `fotos.js` y `fotos/`. `prototypes/icon.svg` y `prototypes/manifest.webmanifest` están un nivel arriba.
- Hoy se sirve con `python3 -m http.server 4173 --directory prototypes` (`http://localhost:4173/app/`). Ese servidor es de Angels: **no lo cierres**.
- Lo que puntúa el jurado (`docs/informe.md`, sección 0): MVP 50 % (funciona en directo, profundidad técnica, **buen uso de Claude**, uso real del dataset y de la API de Nova). Hoy Claude está apagado en la app: los borradores salen de una plantilla (`card.primer_paso.mensaje`; el propio dato dice «Desactivado: sin clave»).
- Reglas del repo: código, commits y comentarios en inglés; UI y `docs/` en español; actualizar `docs/estado-actual.md` en el mismo commit que cada cambio; claves solo en `.env` (ignorado).
- Reglas de producto que no se tocan: **lo envía la persona, nunca el agente** («Le llega de tu parte, no de ReiNet»); Claude reescribe el texto, **no cambia qué tarjeta sale ni por qué**; los datos simulados se marcan como tales; el «% de encaje» no se enseña.

### Dónde trabajas

1. En el repo `reinet-front`, actualiza la rama sin forzar nada: `git fetch origin` y, si `angelsgutierrezd/reinet-front` tiene algo nuevo en remoto, `git pull --ff-only`. Si hay cambios sin commitear o la rama ha divergido, **para** y apúntalo en el informe.
2. Crea tu copia aparte desde lo último de esa rama:
   `git worktree add /Users/angelsdimitri/orca/workspaces/nova-networking-hackathon/reinet-front-vite -b angelsgutierrezd/reinet-front-vite angelsgutierrezd/reinet-front`
   y trabaja **solo ahí**. No toques el worktree `reinet-front` ni ningún otro.
3. Commits pequeños en tu rama. **No hagas push, no fusiones, no abras PR.** Angels lo revisa por la mañana.

### Qué hacer, en este orden

**Paso 1 · Vite sin React (sin cambiar nada de lo que se ve)**
- `package.json` en la raíz del worktree con Vite como dependencia de desarrollo y los scripts `dev`, `build` y `preview`. Raíz de Vite: `prototypes/app`; `icon.svg` y `manifest.webmanifest` a su carpeta `public/` (corrige las rutas de `index.html`). Sin React, sin Tailwind instalado, sin TypeScript.
- `data.js` y `fotos.js` siguen siendo scripts que definen `window.REINET` y las fotos: cárgalos como ahora o conviértelos en módulos, pero `build_data.py` tiene que seguir generando un archivo que la app lea sin tocarlo a mano. Si cambias su salida, cambia el script y dilo.
- `npm run build` tiene que dejar en `dist/` una versión minificada que funcione abierta con `npm run preview`.

**Paso 2 · `app.js` partido por pantallas**
- Módulos ES en `prototypes/app/src/` (o similar): utilidades y estado, componentes (tarjeta, hoja, aviso, menú inferior), y un archivo por pantalla o grupo de pantallas: entrada, carga, herramientas, onboarding (resumen, aspira, busca, cómo), primer paso, barajas, borrador y petición, espera, puente. Un `main.js` con el router.
- **Mover, no reescribir.** Misma lógica, mismos textos, mismas clases. Si ves un fallo, apúntalo; arréglalo solo si es evidente y dilo en el commit.
- Al acabar, el comportamiento tiene que ser idéntico: compruébalo con las capturas (abajo) y recorriendo a mano los flujos clave con el script de pruebas.

**Paso 3 · Servidor con Claude escribiendo los borradores**
- Carga antes la skill `claude-api` y síguela para el SDK, los modelos y el streaming.
- Un servidor Node pequeño con el SDK oficial `@anthropic-ai/sdk`, montado dentro de Vite (middleware en `configureServer`) para que todo arranque con un solo `npm run dev`. Para `npm run preview`/producción, el mismo manejador en un `server.js` que sirva `dist/` y la API.
- La clave sale de `.env` (`ANTHROPIC_API_KEY`). Tu worktree no lo tiene (está ignorado): si existe `/Users/angelsdimitri/orca/workspaces/nova-networking-hackathon/reinet-front/.env`, enlázalo con `ln -s` desde tu worktree en vez de copiarlo, y no lo leas ni lo muestres. Crea `.env.example` con el nombre de la variable y nada más. **Nunca** escribas una clave en el código, en un commit ni en el informe.
- Endpoint `POST /api/draft` que recibe lo que el front ya tiene (quién eres, a quién escribes, el motivo de la tarjeta con sus fuentes, el tipo de borrador: reactivar, café con el hueco elegido, o pedir una presentación con lo que pides y lo que ofreces) y devuelve el texto **en streaming**. Modelo: Claude Haiku 5.5 (rápido para la demo en directo). Instrucciones al modelo: español, tono de la persona, corto (2-4 frases), concreto, sin inventar datos que no vengan en la petición, sin prometer nada en nombre de ReiNet.
- En el front, el borrador (`openDraft`) y la petición (`openAsk`) piden el texto a `/api/draft` y lo van escribiendo en el campo según llega. Una línea pequeña bajo el campo dice «Escrito con Claude». Si la persona ya ha editado el texto, no se le pisa.
- **Plan B obligatorio:** si no hay clave, falla la red o tarda más de 6 s, se queda la plantilla de ahora sin mostrar error. La demo no puede caerse por esto.
- Si no hay clave en `.env` cuando llegues aquí: déjalo escrito y probado con el plan B, y apunta en el informe que falta probarlo con Claude de verdad.

**Paso 4 · README e informe**
- `README.md` de la raíz: cómo instalar y arrancar la app (`npm install`, `.env`, `npm run dev`, `npm run build`), con lo mínimo y sin borrar lo que ya hay. Un apartado «Cómo lo hicimos con Claude Code» solo como esqueleto con puntos a completar por el equipo; no inventes la historia.
- Una línea en `docs/estado-actual.md` (en tu rama) y el informe en `docs/producto/informe-noche-stack.md`.

### Cómo comprobar cada paso

- Sintaxis: `node --check` en cada módulo; `npm run build` sin errores.
- Un solo servidor tuyo a la vez, en un puerto libre que no sea 4173. Ciérralo al terminar: deja solo lo que encontraste.
- Capturas sin ventana con el Chrome instalado (`/Applications/Google Chrome.app/Contents/MacOS/Google Chrome --headless=new --window-size=500,900 --virtual-time-budget=9000 --screenshot=…`; no baja de unos 500 px de ancho). Rutas: `#/entrar`, `#/leyendo/R006`, `#/herramientas/R006`, `#/conectar/R006`, `#/aspira/R006`, `#/busca/R006`, `#/como/R006`, `#/primero/R006`, `#/feed/R006/reactivar`, `#/feed/R006/conocer`, `#/feed/R006/eventos`, `#/espera/R006/con-R006-R187`, `#/puente/R006/con-R006-R187` y sus etapas `yes` y `destino`. Saca las de **antes** (servidor de Angels en 4173) y las de **después** (tu servidor) y compáralas lado a lado. Guárdalas en el scratchpad de la sesión, no en el repo.
- Flujos con clics (Chrome con `--remote-debugging-port` y un script de Node): borrador de café con cambio de hueco y «Enviar»; Herramientas → «Ver más» → conectar y desconectar; puente → «Sí, os presento» → «No, gracias» en destino (la espera acaba en «Andrés no puede ahora» con todas las horas).
- Si algo se ve distinto y no sabes si es a propósito, déjalo como estaba y apúntalo.

### Qué no hacer

- No uses el MCP de Nova Recruiter ni nada que envíe, cobre o publique.
- No cambies el diseño: ni colores, ni tamaños, ni textos de la UI (salvo la línea «Escrito con Claude»).
- No edites `kit/`, `data.js` a mano, ni archivos fuera de tu worktree.
- No borres nada de la rama de Angels ni de otros worktrees. No cierres procesos que no hayas abierto tú.

### Informe de la mañana (`docs/producto/informe-noche-stack.md`)

En español, corto, para Angels (sin experiencia de desarrollo):
1. Qué está hecho y cómo verlo (comandos exactos).
2. Qué has comprobado y cómo (capturas, flujos), y qué no.
3. Qué falta y por qué (por ejemplo, la clave).
4. Qué tiene que decidir ella, con tu recomendación.
5. Rama, commits y ruta del worktree.

---

## Para Angels: cómo lanzarlo

Di en la sesión «lanza el encargo de noche». Antes de irte:

1. Deja el Mac enchufado. Al lanzarlo se arranca `caffeinate` para que no se duerma mientras trabaja.
2. Deja abierta la sesión desde la que se lanza.
3. Si quieres que pruebe Claude de verdad, pon la clave en `.env` en la raíz del repo: `ANTHROPIC_API_KEY=…`. El archivo está ignorado en git.
4. Para o avisa a la otra sesión que trabaja en el front, para que no toque `prototypes/app/` esta noche.
