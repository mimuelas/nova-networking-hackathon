# Estado actual

Actualizado el 12/12/2026 por la tarde (UI con el flujo de Alex y el brand book).

## Dónde estamos

- Hackathon en curso (viernes 11/12 19:45 → domingo 13/12 15:30). **Equipo creado en BuilderBase: «ReiNet»**, 2 de 4 plazas (Angels, líder, y Miguel), con dos huecos libres (BuilderBase › My team, 11/12 a las 21:57). Entregas hechas: 0 de 4.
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
- 12/12, tarde: Angels cierra con Claude los usuarios y flujos de ReiNet y hay tres prototipos de front: RUTA (quien busca, con dial), PUENTE (quien presenta sin cuenta y doble sí, con teclas) y RADAR (2 conexiones, 2 eventos y 3 empleos al momento, red en anillos y REC). Caso de demo: Claudia G. (R097), con tres caminos a Estudio Linmovia y ninguno a Pléyade Games. Decisiones y flujos en `docs/producto/flujos.md`; código en `prototypes/`, en HTML sin servidor. Se ven con `python3 -m http.server 4173 --directory prototypes` en `http://localhost:4173`. Nova Recruiter queda fuera del front por decisión de Angels, aunque el criterio MVP lo pide.
- 12/12, tarde: la UI pasa al flujo de Alex (rama `reinet-prototipo`: portada «entra como», importando tu perfil, feed con Reactivar, Conocer, Rutas y Eventos, y borrador que envías tú) con el brand book v1 de Angels (Archivo, aluminio, un solo naranja, versión suave y con degradados). Cuando el motor encuentra a alguien que te presenta, el botón es «Pedir a…» y sigue el flujo del puente sin cuenta hasta el doble sí. Está en `prototypes/app/`, con los datos del motor de Alex para 7 personas del reto, el jurado y el equipo (`app/build_data.py`). Siguiendo el vocabulario del brand book, el «% de encaje» de Alex no se enseña.
- 12/12, tarde (2): la entrada de `prototypes/app/` pasa a ser como una app: inicio con solo el logo y un fundido, buscador «entra como» en vez del listado, conexión del perfil simulada (enlace, CV, CV desde LinkedIn, Nova o Shakers, tu IA) y una carga «Estamos generando tus conexiones». Las barajas pasan de pestañas a menú inferior, y hay un botón para reiniciar la demo. Los wireframes del flujo están en un lienzo privado de Angels en claude.ai («ReiNet · wireframes del flujo»), para mover cosas antes de pasarlas a la app.

## Pendiente

- Elegir la idea y escribir el guion de la demo (un usuario del dataset, tres acciones) antes de programar. Hay prototipos de ReiNet para elegir variante (`docs/producto/flujos.md`); falta decidir qué da la visibilidad, la tabla de puntos, qué API dará eventos y empleos, y si Nova Recruiter entra.
- Charlas de Cristian (sábado 15:30) y de Eduardo (domingo 12:00): apuntar lo que digan en `docs/investigacion/charlas.md`. La del reto del viernes y la de Karumi ya están apuntadas.
- Check-in de sábado y domingo en BuilderBase (abre a las 07:00). El del viernes está hecho.
- Sin fuente todavía: proyectos ganadores de la edición de octubre.
- MCP de Nova sin probar: campañas, mensajes y contacto (envían o cobran), ATS y CRM, y las claves de Settings › API (`nova-mcp.md`, sección 11).
- Post de LinkedIn: borradores en `docs/post-linkedin.md`, sin publicar.
- Antes del domingo: decidir de qué repo o historial sale la entrega (este no se hace público tal cual; ver README).

## Origen

Todo lo anterior al 11/12 a las 20:16 se recabó en el repo `varios` (carpeta `hackathon-madrid-2026/`, commits 7ae6557 a fa776e6) y se movió aquí.
