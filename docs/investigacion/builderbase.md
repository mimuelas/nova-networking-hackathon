# BuilderBase: lo que dice el panel del hackathon

Leído el 11/12/2026 entre las 20:19 y las 20:36 con la sesión de Miguel (muelastenoriomiguel). Los datos en bruto están en `analisis/builderbase/panel/` (un JSON por bloque, tal cual los carga la página). Lo que aquí contradice a las diapositivas del reto va señalado; lo deducido, marcado HIPÓTESIS.

Panel: `https://builderbase.com/track-dashboard/claude-community-nova-hackathon-reinventing-networking/overview` (la página pública del evento, `/event/…`, solo enseña la portada). Secciones: Overview, Brief, My team, Hand in, Resources y Help.

## Fechas y plazos

| Qué | Cuándo (hora de Madrid) | Fuente |
|---|---|---|
| Inicio del evento | viernes 11/12, 18:00 | `event.json` (`start_at`) |
| Cierre de entregas | **domingo 13/12, 15:30** | `track.json` (`submission_deadline_effective`) |
| Fin del evento | domingo 13/12, 17:00 | `event.json` (`end_at`) |
| Periodo de evaluación del jurado | domingo 13/12, 17:00 a 19:00 | `schedule.json` |
| Check-in día 1 | viernes 17:30 a 23:00 (escaneo de QR en pantalla) | `schedule.json` |
| Check-in día 2 | sábado 07:00 a 18:00 | `schedule.json` |
| Check-in día 3 | domingo 07:00 a 18:00 | `schedule.json` |

- La diapositiva 8 del reto pone la deliberación a las 18:00 y los premios a las 18:30; BuilderBase da al jurado de 17:00 a 19:00. Manda la diapositiva (es el horario que presentaron en sala); la ventana de BuilderBase es solo el margen que tienen para puntuar.
- Hay un check-in por día y Miguel lleva 1 de 3 (hecho el viernes a las 18:24). BuilderBase dice que puede entregar (`can_submit: true`); **HIPÓTESIS**: los check-ins de sábado y domingo no bloquean la entrega, pero conviene hacerlos.

## Equipos

- De 2 a 4 personas; para entregar hacen falta al menos 2 (`track.json`, `submissionMinSize: 2`). La inscripción fue individual y los equipos se forman en My team.
- A las 20:36: 11 equipos, 42 personas en la lista y 3 sin equipo; 46 inscripciones aceptadas en total (`track.json`, `registration_count`). El aforo configurado es de 70.
- **Miguel seguía sin equipo en BuilderBase a las 20:36.** Hand in dice «Submitting needs a team».
- La lista completa, con lo que cada persona puso en su perfil, está en `participantes.md`.

## Qué se entrega (Hand in)

Cuatro campos, texto literal de `submission_fields.json`:

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| Code repository | enlace | sí | «Link to the repo for your working product. Make sure it's public (or shared with the judges) and includes a README with setup steps.» |
| Pitch deck | un archivo | sí | «Upload a PDF deck of 5 slides maximum: problem, user, product, business and next steps.» |
| Demo video | enlace | sí | «A 1-minute video of your product working, in case the live demo fails. Paste a YouTube, Loom or Google Drive link and make sure it's viewable by anyone with the link.» |
| How you built it with Claude Code | texto | no | «Optional: how Claude Code shaped your workflow, agents or tooling, and which parts you wrote with it.» |

- Después del evento: los resultados salen en el panel y por correo cuando los publiquen los organizadores; los certificados llegan por correo con los resultados (sección Brief).

## Cómo se puntúa

Tres criterios, cada uno de 1 a 5, con deslizador y sin evaluación a ciegas (`criteria.json`, `track.json`):

| Criterio | Peso | Descripción literal |
|---|---|---|
| MVP | 50 % | «The product works live. Technical depth, good use of Claude, and real use of Nova's dataset and API.» |
| Business | 25 % | «A clear problem and user, who pays and why, and why now.» |
| Pitch | 25 % | «A clear story, a live demo (not the backup video), delivered within the time.» |

- La diapositiva 9 dice «real use of the data»; BuilderBase añade «and API». La «API» es el MCP de Nova Recruiter (`nova-mcp.md`).

## Jurado y organización

- Jueces dados de alta en BuilderBase (`staff.json`): **Javier Vadillo, Ramón Rodrigáñez y Cristian García Fernández**. La diapositiva 9 añade a Eduardo (Claude Community Madrid), que en BuilderBase no figura como juez.
- El nombre completo de Cristian confirma lo que `jurado.md` daba como probable: es Cristian García Fernández.
- Organiza Pitchless. En el chat de ayuda figura Geoffrey Rolin Jacquemyns como propietario, junto a otras 14 personas de la organización en BuilderBase (`organisers.json`).
- La ficha de Pitchless enlaza como «web» un grupo de WhatsApp: `https://chat.whatsapp.com/DMgvXB32TJ4BZdhPskcgCm` (`event.json`). **HIPÓTESIS**: es el grupo de la comunidad de Pitchless, no uno propio de este hackathon.

## Premios

`track.json` da más detalle que la diapositiva y que la sección Brief:

| Puesto | Premio |
|---|---|
| 1.º | 1.000 € y membresía **Lifetime** de Nova |
| 2.º | 500 € y membresía **Annual** de Nova |
| 3.º | Membresía Annual de Nova (un año) |

## Recursos

Tres archivos en dos lotes (`resources.json`); no ha aparecido ninguno nuevo desde las 19:55:

- **Challenge data kit** (visible desde las 19:27): `kit_hackathon_networking.zip` (847.080 bytes) y `Nova_Hackathon_The_Challenge.pdf` (668.430 bytes). Instrucciones literales: «Start with LEEME.md. To interview someone from the survey, use prompt_entrevista.txt with their row. To get into Nova Recruiter and connect it to Claude, see slide 6 of Nova_Hackathon_The_Challenge.pdf. Questions about the data: Cristian.» Están en `kit/`.
- **Claude API Credits** (visible desde el inicio y solo tras el check-in): `Claude API Credits - Claude Community x Nova Hackathon.pdf` (225.700 bytes). Está en `local/`, sin subir, porque lleva un enlace personal.

## Ayuda y avisos

- **Aviso fijado en Overview** («Wifi passwords», actualizado a las 18:14): las claves de las tres redes de la oficina (Nova_Coworking, Nova_Guest y MeetingRoom_Nova). No se copian aquí: se leen en el panel.
- **Help** tiene cuatro vías: organizadores (Pitchless), mentores («Message a mentor»), soporte de BuilderBase (el chat de la esquina) y un Help desk que solo se abre cuando ya estás en un equipo.
- A las 20:21 la lista de mentores estaba vacía (0 mentores dados de alta).
- No hay sesiones ni charlas cargadas en BuilderBase: el horario de charlas solo está en la diapositiva 8.

## La portada pública (texto anterior al evento)

`landing.txt` guarda el texto de la portada con la que se abrió la inscripción. Sirve como contexto, pero está superada por las diapositivas:

- Planteamiento: «AI is changing how we work, yet networking still runs on small talk and luck. How should people meet, connect and build meaningful professional relationships when AI is part of everything we do?» y «We've left the challenge open on purpose.»
- Prometía «a dataset and a talent search API» de Nova y «mentor check-ins through the day» el sábado.
- Decía que los equipos los formaría la organización el viernes y que las demos serían a las 15:00 con cierre a las 17:00. Las dos cosas cambiaron: los equipos se forman solos y las demos empiezan a las 15:30.

## Lugar

C/ de Aranjuez, 2, Tetuán, 28039 Madrid (40.4493524, -3.7073271; `venue.json`).
