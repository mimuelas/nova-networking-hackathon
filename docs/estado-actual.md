# Estado actual

Actualizado el 12/12/2026 a las 17:08.

## Dónde estamos

- Hackathon en curso (viernes 11/12 19:45 → domingo 13/12 15:30). **Equipo creado en BuilderBase: «ReiNet»**, 3 de 4 plazas (Angels, líder, Miguel y Alex Aguirre), con un hueco libre (BuilderBase › My team, 12/12 a las 15:47). Entregas hechas: 0 de 4.
- Fase: elegir idea. Hay tres finalistas tras el brainstorming del 12/12 (informe para decidir en `docs/informe-ideas.md`; detalle en `docs/investigacion/ideas.md`); la recomendada es «El salto acompañado» (rutas reales de Nova Recruiter + quién de tu red ya recorrió ese tramo y te ofrece ayuda). **El equipo aún no ha elegido**, pero está perfilando una propuesta propia: presentaciones cálidas a través de la red débil, hechas por personas y a cambio de ayuda mutua (`docs/investigacion/propuesta-equipo.md`, correo de Angels del 12/12 a las 14:06). Coincide con la parte de personas de la finalista 1; le falta el papel de Nova Recruiter y recortar funcionalidades. No hay código del reto.
- Créditos de la API de Claude: 100 $ por persona, solicitados; Anthropic confirmó por correo el primer tramo.
- **Nova Recruiter**: cuenta creada en el entorno de pruebas con el Google de muelastenoriomiguel (empresa «Claude Code Community», la única forma de pasar el alta), plan Growth activo con la tarjeta de prueba de Stripe (sin cobro) y MCP conectado y probado. Para usarlo desde Claude Code en este repo está `.mcp.json`: al abrir una sesión nueva pide aprobar el servidor `nova-recruiter` y después se entra con esa cuenta desde `/mcp` (la aprobación se ha visto con `claude mcp list`; el inicio de sesión desde `/mcp` está sin probar).

## Hecho

- Kit del reto descargado de BuilderBase y guardado en `kit/` (dataset, diapositivas, LEEME).
- Informe de logística, reto, entrega, criterios, jurado y premios: `docs/informe.md`.
- Investigación en `docs/investigacion/`: tres análisis del dataset (números y grafo, problemas, soluciones), jurado, Nova y su MCP, mercado, participantes y lecciones de HackIAmm, con una síntesis de una página.
- Scripts y salidas de los análisis en `analisis/`.
- 11/12, de 20:18 en adelante:
  - Panel de BuilderBase leído entero y documentado en `docs/investigacion/builderbase.md`, con los datos en bruto en `analisis/builderbase/panel/`. Nuevo: premios con membresía de Nova, nombre completo de Cristian, ventanas de check-in, aviso con el wifi. Sin recursos nuevos.
  - MCP de Nova Recruiter conectado y documentado en `docs/investigacion/nova-mcp.md`: 165 herramientas (no 14), catálogo en `analisis/nova-mcp/herramientas.md` y 35 respuestas reales de ejemplo en `analisis/nova-mcp/ejemplos/`. Ejecutar una búsqueda tarda de 90 a 107 s; buscar y leer perfiles no gasta créditos (300 de 300).
  - En la cuenta de pruebas quedan tres búsquedas (3571, 3573, 3575) y una lista (1105) de prueba; ninguna campaña ni mensaje.
  - Cargo de Javier Vadillo confirmado en LinkedIn: Founding Full-Stack AI Engineer en Karumi (`jurado.md`, sección 4).
  - Foto de equipos y participantes rehecha a las 20:36 (`participantes.md`).
  - Correo profesional revisado: nada nuevo de los organizadores desde las 19:49.

- 12/12, hasta las 11:24: brainstorming con seis ideadores, jurado simulado (un agente por juez) y búsqueda de precedentes. 30 ideas, 10 candidatas, 3 finalistas, con lo que ya existe para cada una y las preguntas que haría cada juez: `docs/investigacion/ideas.md`. El MCP de Nova Recruiter quedó conectado desde Claude Code con `/mcp` (el inicio de sesión que estaba sin probar funciona).
- 12/12, 11:38: invitados al repo de GitHub, con permiso de escritura, `angelsgutierrezd` (Angels Gutierrez) y `alexaguirrebuild` (Alex Aguirre, la cuenta cuyo correo público es el que dio Miguel). Invitaciones pendientes de aceptar.
- 12/12, 14:02: charla de Karumi (sábado 12:00, Tony, cofundador) guardada y resumida. Angels la grabó y transcribió con Granola: la transcripción y el PDF del resumen están en `docs/charlas/2026-12-12-karumi-agent-to-agent/` y lo que nos sirve, en `docs/investigacion/charlas.md`. No hay audio. Añadido `.gitattributes` para que git trate los PDF como binarios.
- 12/12, 14:14: leída y guardada la propuesta de valor que mandó Angels (`docs/investigacion/propuesta-equipo.md`). Según un correo de BuilderBase («Alex Aguirre joined ReiNet»), Alex ya está en el equipo: serían 3 de 4; sin comprobar en el panel.
- 12/12, 14:58: el equipo amplía la propuesta a «un agente que representa a cada persona y habla con los agentes de los demás», para todo tipo de usuario. Apuntada en `propuesta-equipo.md` con lo que ya existe: Jack & Jill hace el caso candidato-recruiter (60 M$ levantados). Recomendación de Claude: construir solo la pieza de agentes dentro de la red que la persona ya tiene. Sin decidir.
- 12/12, 15:48: el equipo se inclina por la plataforma de agentes con demo sobre la gente de la sala (`propuesta-equipo.md`, tercera vuelta). Reparto dicho por Miguel: un compañero se encarga de reunir la información de cada persona; el resto, de la plataforma y de la conversación entre agentes. Comprobado en BuilderBase a las 15:47: sigue habiendo 42 personas y 11 equipos, y el panel solo enseña el correo de los miembros del propio equipo; de los demás da nombre, bio, foto y enlace a LinkedIn (41 de 42).
- 12/12, 16:03: lista de la gente de la sala en `analisis/sala/personas.json` y `personas.csv`: 43 participantes (los 42 del panel más Miguel, que el panel no se lista a sí mismo) y los 4 jueces; 46 de 47 con enlace de LinkedIn (falta el de Maytee, que no lo puso). Es la entrada para construir los perfiles de la demo. Sin correos. Acordado con Miguel: en la demo cada persona elige su nombre tras escanear el QR.
- 12/12, 16:29: empezada la recogida de información pública de la gente de la sala, para tener con qué comparar las herramientas del compañero. Leídos 18 de 46 perfiles de LinkedIn (`analisis/sala/linkedin/raw/`, con `analisis/scripts/sala/linkedin_profiles.js`: uno a uno y despacio, con la cuenta de Miguel). El resto, y la búsqueda en otras webs, pasa a una sesión aparte que abre el frente.
- 12/12, 16:55: LinkedIn de la sala completo: 46 de 46 perfiles leídos enteros. Los 18 primeros se habían guardado sin experiencia ni estudios (el perfil carga esas secciones al hacer scroll dentro de la página, no de la ventana) y se han vuelto a leer con el lector corregido. Perfil estructurado por persona en `analisis/sala/linkedin/perfiles.json` (titular, ubicación, acerca de, experiencia, estudios, certificaciones, proyectos, premios, idiomas, enlaces y contactos en común que enseña LinkedIn) y publicaciones recientes aparte y recortadas en `actividad.json`, con `analisis/scripts/sala/parse_linkedin.py`. LinkedIn solo enseña en el perfil los primeros puestos y estudios de cada lista. Corregido en `build_people.py` el enlace de Edu Labrador, que venía de BuilderBase con texto pegado detrás.
- 12/12, 16:57: búsqueda fuera de LinkedIn de los 43 participantes con 7 agentes en paralelo: una ficha por persona en `analisis/sala/web/` (web personal, GitHub, publicaciones, charlas, proyectos, prensa, hackathons, premios y una línea por empresa y universidad), cada dato con su URL y por qué es esa persona. GitHub confirmado de 32, proyectos de 38, hackathons anteriores de 25. Quedan pobres los 4 jueces (tienen `jurado.md`), Maytee (sin LinkedIn ni rastro), Leticia Ramos, Miguel Sánchez Velo, Luis García Castro y Angels. Coincidencias entre personas de la sala (misma empresa, universidad o hackathon) en `analisis/sala/coincidencias.json`. Resumen y límites para comparar con el scraper del compañero en `docs/investigacion/personas-sala.md`.
- 12/12, 17:08: borrador del producto, el pitch y la demo en `docs/guion.md`. Modelo hablado con Miguel: gratis para el usuario, pagan fundadores y autónomos que buscan clientes, socios o inversores (recruiters después); cada persona tiene un representante y quien paga habla con él, no con la persona. El mentor que resumió la idea como «waterfall enrichment» es el juez de Karumi. Pendiente de que el equipo lo corrija.

## Pendiente

- Elegir la idea y escribir el guion de la demo (un usuario del dataset, tres acciones) antes de programar.
- Charlas de Cristian (sábado 15:30) y de Eduardo (domingo 12:00): apuntar lo que digan en `docs/investigacion/charlas.md`. La del reto del viernes y la de Karumi ya están apuntadas.
- Check-in de sábado y domingo en BuilderBase (abre a las 07:00). El del viernes está hecho.
- Sin fuente todavía: proyectos ganadores de la edición de octubre.
- MCP de Nova sin probar: campañas, mensajes y contacto (envían o cobran), ATS y CRM, y las claves de Settings › API (`nova-mcp.md`, sección 11).
- Post de LinkedIn: borradores en `docs/post-linkedin.md`, sin publicar.
- Antes del domingo: decidir de qué repo o historial sale la entrega (este no se hace público tal cual; ver README).

## Origen

Todo lo anterior al 11/12 a las 20:16 se recabó en el repo `varios` (carpeta `hackathon-madrid-2026/`, commits 7ae6557 a fa776e6) y se movió aquí.
