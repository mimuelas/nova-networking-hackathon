# nova-networking-hackathon

Hackathon Claude Community × Nova «Reinventing Networking in the AI Era» (Madrid, 11-13/12/2026): toda la información recabada y, después, el código del reto.

Leer `docs/estado-actual.md` al empezar la sesión y actualizarlo en el mismo commit que cada cambio. El índice de lo que hay está en `README.md`; la investigación se empieza por `docs/investigacion/sintesis.md`.

Repo (código, commits, comentarios) en inglés; UI mobile-first, en español y en inglés (el pitch es en inglés): la app se escribe en español y `prototypes/app/i18n.js` la pasa a inglés con el diccionario `prototypes/app/en.js`; todo texto nuevo que salga en pantalla lleva su línea en `en.js`. Los documentos de `docs/` están en español: son para el equipo.

## Reglas de este repo

- **Fuente única**: la información recabada vive en `docs/` (lo leído y concluido), `kit/` (lo que dan los organizadores, sin modificar) y `analisis/` (scripts y salidas). Información nueva → su archivo de `docs/investigacion/` y su línea en el índice de `README.md`, en el mismo commit.
- **Dato o hipótesis**: toda cifra con su fuente (archivo y script, o enlace y fecha); lo deducido se marca HIPÓTESIS. Las respuestas del dataset son simuladas: nunca se presentan como cifras de mercado.
- **`kit/` no se edita.** Los análisis leen de ahí y escriben en `analisis/salidas/`. Los scripts reciben la carpeta del kit como argumento y usan solo la librería estándar.
- **`local/` no se sube** (PDF de créditos con enlace personal, zip original). Tampoco claves: las de la API de Claude y de Nova Recruiter van en `.env`, que está ignorado.
- **El repo es público** (desde el 13/12/2026, decisión de Miguel). Los datos de personas reales que la app no necesita viven en `privado/` (ignorada por git, solo en local) y en Supabase `reinet`; nada de eso vuelve al repo. Siguen dentro solo los que la app lee en producción (`reinet/data/sala/`, `reinet/data/nova/`, `prototypes/app/data.js`, `prototypes/app/fotos/`). El historial de git aún los tiene: limpiarlo exige reescribirlo y forzar el push, solo si Miguel lo pide. Detalle en «Datos de personas reales» de `docs/notas-internas.md`.
- **Despliegue**: cada push a `main` despliega solo a producción (https://reinet-working.vercel.app, y también el nombre viejo reinet-blond.vercel.app, que siguen llevando los decks y el QR; proyecto de Vercel `reinet` conectado al repo de GitHub; otras ramas, a preview). `npm run deploy` solo para urgencias: sube la carpeta tal cual, con lo que no esté commiteado.
- **Entrega**: domingo 13/12 a las 15:30. Lo que pide el jurado está en `docs/informe.md`, sección 0.
