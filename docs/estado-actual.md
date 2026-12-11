# Estado actual

Actualizado el 11/12/2026 a las 20:53.

## Dónde estamos

- Hackathon en curso (viernes 11/12 19:45 → domingo 13/12 15:30). Equipo formado en persona; nombre por decidir y **sin crear todavía en BuilderBase** (comprobado a las 20:36: Miguel no figura en ninguno).
- Fase: recabar y centralizar toda la información disponible. No hay código del reto ni idea elegida.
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

## Pendiente

- Crear el equipo en BuilderBase (sin equipo de 2 a 4 no se puede entregar). El equipo lo estaba creando el viernes a las 20:52; falta comprobarlo en el panel.
- Charlas del sábado (Karumi 12:00, Cristian 15:30) y del domingo (Eduardo 12:00): apuntar lo que digan en `docs/investigacion/charlas.md`. La presentación del reto del viernes ya está apuntada: siguió el guion de las diapositivas.
- Check-in de sábado y domingo en BuilderBase (abre a las 07:00). El del viernes está hecho.
- Sin fuente todavía: proyectos ganadores de la edición de octubre.
- MCP de Nova sin probar: campañas, mensajes y contacto (envían o cobran), ATS y CRM, y las claves de Settings › API (`nova-mcp.md`, sección 11).
- Post de LinkedIn: borradores en `docs/post-linkedin.md`, sin publicar.
- Antes del domingo: decidir de qué repo o historial sale la entrega (este no se hace público tal cual; ver README).

## Origen

Todo lo anterior al 11/12 a las 20:16 se recabó en el repo `varios` (carpeta `hackathon-madrid-2026/`, commits 7ae6557 a fa776e6) y se movió aquí.
