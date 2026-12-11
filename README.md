# nova-networking-hackathon

Hackathon Claude Community × Nova «Reinventing Networking in the AI Era» (Madrid, Nova House, 11-13/12/2026). Este repo centraliza toda la información recabada y, después, el código del reto.

## Lo que no cambia

- **Entrega**: domingo 13/12 a las 15:30 en BuilderBase › Hand in. Repo, deck de 5 diapositivas en PDF y vídeo de 1 minuto.
- **Demo en directo**: 5 minutos + 3 de preguntas.
- **Nota**: MVP 50 %, negocio 25 %, pitch 25 %.
- **Equipo**: de 2 a 4; sin equipo creado en BuilderBase no se puede entregar.

## Qué hay

| Ruta | Qué es |
|---|---|
| `docs/informe.md` | Logística, horario, reto, entrega, criterios, jurado, premios, con quién hablar y qué pasó en octubre |
| `docs/investigacion/sintesis.md` | **Empezar por aquí.** Una página con lo esencial de toda la investigación y lo que falta por comprobar |
| `docs/investigacion/datos-cuantitativo.md` | El dataset en números: quién hay, qué quieren, quién paga, el otro lado del mercado, y el grafo de relaciones con los caminos hasta la empresa objetivo |
| `docs/investigacion/datos-problemas.md` | Las respuestas abiertas leídas una a una: 9 problemas con cuántas personas los tienen, quiénes son y citas |
| `docs/investigacion/datos-soluciones.md` | Qué herramienta piden, quién pagaría, qué hace que alguien conteste a un desconocido y qué pasa con los mensajes escritos por IA |
| `docs/investigacion/jurado.md` | Quién es cada juez, qué ha dicho en público y qué valora; patrocinadores y organización |
| `docs/investigacion/nova.md` | Nova y Nova Recruiter: negocio, precios, las herramientas de su MCP y su tesis sobre networking |
| `docs/investigacion/mercado.md` | Productos que ya existen por área, huecos y datos con fuente |
| `docs/investigacion/participantes.md` | Equipos y participantes según BuilderBase el viernes a las 20:05 |
| `docs/investigacion/lecciones-hackiamm.md` | Qué funcionó y qué no en el hackathon anterior, y piezas reutilizables |
| `docs/post-linkedin.md` | Borradores del post de LinkedIn (sin publicar) |
| `kit/` | Kit del reto tal cual lo dan los organizadores: diapositivas (`Nova_Hackathon_The_Challenge.pdf`), `LEEME.md`, frase de entrevista y el dataset en Excel, `csv/` y `json/` |
| `analisis/scripts/` | Scripts de Python que producen las cifras de los tres análisis del dataset (solo librería estándar) |
| `analisis/salidas/` | Salidas en bruto de esos scripts y extractos de las 200 respuestas |
| `analisis/builderbase/` | Listas de equipos y participantes en JSON y el script que genera `participantes.md` |
| `local/` | Solo en el portátil, no se sube: PDF de créditos de Claude (enlace personal) y el zip original del kit |

## Cómo leer la investigación

- Cada archivo separa dato con fuente de deducción (marcada HIPÓTESIS).
- El dataset son perfiles reales anonimizados con **respuestas simuladas**: sirve para explorar y para una demo, no para dar cifras de mercado. Las cifras se citan como «N de 200».
- Repetir un análisis: `python -I analisis/scripts/cuantitativo/03_grafo.py kit` (cada script recibe la carpeta del kit).

## Antes de hacerlo público

Este repo es privado. `docs/investigacion/jurado.md`, `participantes.md`, `nova.md`, `analisis/builderbase/` y `docs/post-linkedin.md` son material interno y con datos de personas: no deben quedar a la vista del jurado ni en internet, y cambiar la visibilidad del repo publicaría también todo su historial. Para la entrega se publica el código desde un historial limpio (repo nuevo o historial reescrito sin esas rutas).
