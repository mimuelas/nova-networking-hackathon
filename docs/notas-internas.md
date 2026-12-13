# nova-networking-hackathon

Hackathon Claude Community × Nova «Reinventing Networking in the AI Era» (Madrid, Nova House, 11-13/12/2026). Este repo centraliza toda la información recabada y, después, el código del reto.

## Lo que no cambia

- **Entrega**: domingo 13/12 a las 15:30 en BuilderBase › Hand in. Repo, deck de 5 diapositivas en PDF y vídeo de 1 minuto.
- **Demo en directo**: 5 minutos + 3 de preguntas.
- **Nota**: MVP 50 %, negocio 25 %, pitch 25 %.
- **Despliegue**: push a `main` → producción en https://reinet-working.vercel.app (el nombre viejo, reinet-blond.vercel.app, sigue funcionando) (Vercel conectado a GitHub); `npm run deploy` solo para urgencias.
- **Equipo**: de 2 a 4; sin equipo creado en BuilderBase no se puede entregar.

## Qué hay

| Ruta | Qué es |
|---|---|
| `docs/informe.md` | Logística, horario, reto, entrega, criterios, jurado, premios, con quién hablar y qué pasó en octubre |
| `docs/guion.md` | **Pitch y demo** alrededor del caso de Alex (busca CTO): quién paga, las 5 diapositivas, la demo de 5 min con el QR, Nova sin prometer de más y lo que preguntará cada juez. Dos versiones para elegir: A, el agente como historia (`reinet/docs/PITCH_EN.md`), y B, el waterfall enrichment como titular (`reinet/docs/PITCH_EN_B.md`) |
| `docs/pitch/` | **Deck de entrega** en `alex/` (lo construye `alex/build.py`); `qr.svg` apunta a https://reinet-blond.vercel.app/app/. Los decks anteriores (`deck-*.pdf`) se quitaron el 13/12 y siguen en el historial de git |
| `docs/modelo-negocio.md` | **El modelo de negocio propuesto, contado de corrido**: tener agente es gratis y paga quien saca dinero de la conexión, solo cuando la otra persona acepta (29 € como hipótesis); ejemplos, quién paga y quién no, las cuentas, cómo se consigue a la gente, qué gana Nova y, al final, los otros modelos posibles y por qué no |
| `docs/negocio.md` | **Borrador del plan de negocio, para elegir**: quién puede pagar, cinco modelos de cobro comparados, opciones para el papel de la comunidad y para el precio, cuánto cuesta servir una petición (medido), cómo arranca, tamaño del mercado, competidores, qué gana Nova, qué hay que demostrar el primer año, riesgos y respuestas de negocio para el jurado |
| `docs/arquitectura.html` | **Esquemas del diseño de ReiNet con agentes representantes** (se abre en el navegador): el backend (entrada, alta con scrapers y entrevista, red de agentes, eventos en tiempo real y datos) y los casos de uso paso a paso, cada uno el primer día y un día cualquiera, diez días o un mes después (quien busca trabajo, quien contrata, quien busca inversores y quien no busca nada), con qué funciona hoy y qué falta |
| `docs/informe-ideas.md` | **Para decidir qué construir.** Informe del brainstorming del 12/12: las 10 candidatas, las tres finalistas con ejemplo, pegas y preguntas del jurado, y lo que no hay que decir en el pitch |
| `docs/investigacion/sintesis.md` | **Empezar por aquí.** Una página con lo esencial de toda la investigación y lo que falta por comprobar |
| `docs/investigacion/datos-cuantitativo.md` | El dataset en números: quién hay, qué quieren, quién paga, el otro lado del mercado, y el grafo de relaciones con los caminos hasta la empresa objetivo |
| `docs/investigacion/datos-problemas.md` | Las respuestas abiertas leídas una a una: 9 problemas con cuántas personas los tienen, quiénes son y citas |
| `docs/investigacion/datos-soluciones.md` | Qué herramienta piden, quién pagaría, qué hace que alguien conteste a un desconocido y qué pasa con los mensajes escritos por IA |
| `privado/docs/investigacion/jurado.md` (local, fuera del repo) | Quién es cada juez, qué ha dicho en público y qué valora; patrocinadores y organización |
| `docs/investigacion/nova.md` | Nova y Nova Recruiter: negocio, precios, lo que publican de su MCP y su tesis sobre networking |
| `docs/investigacion/nova-mcp.md` | El MCP de Nova Recruiter comprobado al conectarlo: cómo se entra, las 165 herramientas, qué devuelve una búsqueda y un perfil, tiempos, límites y qué no llamar |
| `docs/investigacion/nova-api.md` | La API pública de Nova Recruiter (36 operaciones, con clave): no busca perfiles, da listas, candidatos y ofertas; cómo la usa ReiNet en el modo «fuera» y en el match |
| `docs/investigacion/charlas.md` | Lo que se dice en las charlas y presentaciones del fin de semana, con quién lo cuenta y cuándo |
| `privado/docs/charlas/` (local, fuera del repo) | Material en bruto de cada charla, una carpeta por charla con su `LEEME.md`. Hay una: `2026-12-12-karumi-agent-to-agent/`, con la transcripción y el resumen que mandó Angels |
| `docs/investigacion/builderbase.md` | Lo que dice el panel de BuilderBase campo a campo: plazos, check-ins, entrega, criterios, jurado, premios, recursos y ayuda |
| `docs/investigacion/mercado.md` | Productos que ya existen por área, huecos y datos con fuente |
| `privado/docs/investigacion/participantes.md` (local, fuera del repo) | Equipos y participantes según BuilderBase el viernes por la noche (la hora está en el archivo) |
| `docs/investigacion/scrapers-en-directo.md` | Los scrapers de Alex probados en directo el 13/12 con personas de fuera de la sala: qué devuelve cada fuente, cuánto tarda, qué falla y cuánto dura lo gratis |
| `privado/docs/investigacion/personas-sala.md` (local, fuera del repo) | Información pública profesional de las 47 personas de la sala (LinkedIn entero, perfil estructurado y búsqueda web con agentes): qué hay, cobertura por dato, quién queda pobre, coincidencias entre personas y límites para comparar con el scraper |
| `docs/investigacion/lecciones-hackiamm.md` | Qué funcionó y qué no en el hackathon anterior, y piezas reutilizables |
| `docs/investigacion/ideas.md` | Brainstorming del 12/12: las 10 ideas candidatas, votos de los ideadores, notas y preguntas del jurado simulado, lo que ya existe para cada una y las tres finalistas |
| `docs/investigacion/propuesta-equipo.md` | La propuesta de valor que el equipo está perfilando (correo de Angels del 12/12): qué dice, qué problemas ataca con su dato, con qué candidatas coincide y qué le falta |
| `docs/producto/brand-book-v1.pdf` | **Brand book v1 de ReiNet** (12/12): claim, creencias, personalidad, posicionamiento, logotipo, color y contraste, tipografía (solo Archivo), los tres controles, voz, tono, vocabulario, microcopy, deck, vídeo y post. Lo marcado «Propuesta» está sin validar; los tokens en código están en `prototypes/app/app.css` (`:root`) |
| `docs/producto/brief-marca.md` | Encargo con el que se hizo el brand book. Su sección 8 está superada: IBM Plex Mono se retiró, manda el brand book |
| `docs/producto/plan-agente.md` | **Cómo queda el producto y qué falta** (13/12, acordado con Miguel): el norte, el recorrido de principio a fin, las decisiones (fuera el dataset, funcionar con pocos usuarios), el embudo de agentes con finalistas para deslizar, el estado y las piezas que faltan, por orden |
| `docs/producto/flujos.md` | ReiNet: decisiones de producto, usuarios, flujos numerados, caso de demo (Claudia G., R097) y las tres variantes de prototipo |
| `docs/producto/encargo-noche-stack.md` | Encargo para un agente nocturno (sin lanzar): Vite sin React, `app.js` partido por pantallas, servidor Node con Claude escribiendo los borradores (con plan B) y README de instalación, en una rama aparte y sin push |
| `docs/post-linkedin.md` | Borradores del post de LinkedIn (sin publicar) |
| `kit/` | Kit del reto tal cual lo dan los organizadores: diapositivas (`Nova_Hackathon_The_Challenge.pdf`), `LEEME.md`, frase de entrevista y el dataset en Excel, `csv/` y `json/` |
| `analisis/scripts/` | Scripts de Python que producen las cifras de los tres análisis del dataset (solo librería estándar) |
| `analisis/salidas/` | Salidas en bruto de esos scripts y extractos de las 200 respuestas |
| `privado/analisis/builderbase/` (local, fuera del repo) | Listas de equipos y participantes en JSON y el script que genera `participantes.md`; en `panel/`, los datos en bruto del panel (evento, criterios, entrega, horario, jurado, recursos) |
| `privado/analisis/sala/` (local, fuera del repo) | **La gente de la sala para la demo**: `personas.json` y `personas.csv` con los 43 participantes y los 4 jueces (nombre, equipo, enlace de LinkedIn y GitHub, foto y bio de BuilderBase). `extra.json` es la parte escrita a mano (jueces y equipo propio). En `linkedin/raw/`, el texto visible del perfil de LinkedIn de cada persona, un archivo por persona |
| `analisis/scripts/sala/` | `build_people.py` genera `personas.json` y `personas.csv` a partir de las listas de BuilderBase y de `extra.json`; `linkedin_profiles.js` lee los perfiles de LinkedIn uno a uno con el Chrome dedicado |
| `prototypes/bocetos/` | Tres bocetos de diseño para elegir (consola, ficha y escenario), cada uno un HTML que lee los datos de `prototypes/app/`; `index.html` los compara |
| `prototypes/privacidad/` | Política de privacidad del prototipo (la pide Google para el botón «Continuar con Google») |
| `analisis/scripts/app/` | `build_cards.py` genera las fichas que lee la web: `room.json` (las 47 personas de la sala) y `network.json` (las 200 del dataset), con el mismo formato de ficha por persona |
| `web/` | **Prototipo de ReiNet** (Next.js, pensado para móvil; se publica en Vercel). Pantallas: inicio, lista de la sala, tu representante y tus tres personas, búsqueda de quien paga y QR. Cómo arrancarlo y qué variables necesita: `web/README.md`. Los datos van en `web/data/` |
| `analisis/nova-mcp/` | Lista completa de herramientas del MCP de Nova Recruiter con sus parámetros (`tools.json`, `herramientas.md`), instrucciones del servidor y respuestas reales de ejemplo |
| `analisis/scripts/nova-mcp/` | Script que genera `herramientas.md` a partir de `tools.json` |
| `prototypes/` | Prototipos de front de ReiNet (HTML, CSS y JS sin dependencias, PWA). **`app/`**: la UI actual, con el flujo de Alex (rama `reinet-prototipo`) y el brand book v1; `app/data.js` sale de su motor con `app/build_data.py`. Las fotos del jurado y del equipo salen de los datos de la sala de Alex con `app/build_photos.py` (`app/fotos.js` y `app/fotos/`); la gente del dataset es simulada y no lleva foto. La exploración anterior (RUTA, PUENTE y RADAR) se quitó el 12/12 y sigue en el historial de git. Se sirve con `python3 -m http.server 4173 --directory prototypes` en `http://localhost:4173/app/` |
| `.impeccable/config.json` | Excepciones del revisor de diseño para los prototipos, cada una con su motivo |
| `.mcp.json` | Conexión del MCP de Nova Recruiter para Claude Code en este repo; cada persona entra con su cuenta con `/mcp` |
| `.gitattributes` | Marca los PDF como binarios para que git no les cambie los saltos de línea |
| `local/` | Solo en el portátil, no se sube: PDF de créditos de Claude (enlace personal) y el zip original del kit |

## Cómo leer la investigación

- Cada archivo separa dato con fuente de deducción (marcada HIPÓTESIS).
- El dataset son perfiles reales anonimizados con **respuestas simuladas**: sirve para explorar y para una demo, no para dar cifras de mercado. Las cifras se citan como «N de 200».
- Repetir un análisis: `python -I analisis/scripts/cuantitativo/03_grafo.py kit` (cada script recibe la carpeta del kit).

## Datos de personas reales

El repo es público desde el 13/12/2026 a las 15:45 (decisión de Miguel). Ese mismo día se sacaron del repo los datos de la sala a `privado/` (ignorada por git, solo en el PC de Miguel y en Supabase `reinet`): `analisis/sala/`, `analisis/builderbase/`, `docs/investigacion/{participantes,jurado,personas-sala}.md`, `docs/charlas/`, `reinet/data/export/`, `reinet/web/data.js`, `reinet/web/fotos/` y `web/data/room.json`. Siguen en el repo porque la app los lee en producción: `reinet/data/sala/`, `reinet/data/nova/`, `prototypes/app/data.js` y `prototypes/app/fotos/`. **El historial de git sigue teniendo todo**: limpiarlo exige reescribirlo y forzar el push.

Lo que sigue es la nota de antes de hacerlo público, por contexto: `docs/investigacion/jurado.md`, `ideas.md`, `participantes.md`, `nova.md`, `nova-mcp.md`, `builderbase.md`, `analisis/builderbase/`, `analisis/sala/`, `web/data/room.json`, `analisis/nova-mcp/`, `docs/guion.md`, `docs/negocio.md`, `docs/modelo-negocio.md`, `docs/informe-ideas.md`, `docs/investigacion/propuesta-equipo.md`, `docs/charlas/` y `docs/post-linkedin.md` son material interno y con datos de personas: no deben quedar a la vista del jurado ni en internet, y cambiar la visibilidad del repo publicaría también todo su historial. Para la entrega se publica el código desde un historial limpio (repo nuevo o historial reescrito sin esas rutas).
