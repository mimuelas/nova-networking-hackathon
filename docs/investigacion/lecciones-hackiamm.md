# Lecciones de HackIAmm para el hackathon de Madrid

Lectura del repo `C:/Users/mikke/dev/third-party/hackiamm` (solo lectura) el 11/12/2026. Las rutas son relativas a esa carpeta. Los archivos que ya no están en el árbol se citan como `commit:ruta` y se leen con `git -C C:/Users/mikke/dev/third-party/hackiamm show <commit>:<ruta>`. Todo lo deducido sin evidencia escrita va marcado **HIPÓTESIS**.

Fuentes principales: `git log --all`, `CLAUDE.md`, `idea.md`, `contexto/`, `presentacion/` (guion, estructura, LEEME, deck), `creativos/README.md`, `confidencial/*.md` (notas del evento, sin subir a git), `dc64960:PLAN.md`, `af979b1:equipo/miguel/guion-reunion-13-11.md`, `6369004:equipo/mario-a/presentacion.md`.

## 0. Lo esencial en cinco líneas

- HackIAmm (Damm, Barcelona, 26-28/11/2026) era un **hackathon de idea y pitch**, no de producto: 10 minutos de presentación, criterios de relevancia, originalidad, viabilidad, impacto B2B y presentación (`contexto/criterios-evaluacion.md`). Ningún criterio pedía software funcionando.
- El equipo quedó segundo con **«Un solo número»**: WhatsApp como única entrada del bar y Bar Manager como única salida (`idea.md`).
- **No se construyó ningún producto.** En el repo no hay código de aplicación, ni llamadas a la API de Claude, ni despliegue, ni evaluación. La «demo» fue un **vídeo hecho con Remotion** (`creativos/src/demo/`, `creativos/src/v2/`) dentro de un **deck en HTML** (`presentacion/`).
- En Madrid el reparto es al revés: **MVP 50 %** (funciona en directo, profundidad técnica, uso de Claude, datos reales). Lo que en HackIAmm bastó, un vídeo bonito, aquí sería suspender la mitad de la nota.
- Lo más reutilizable es el **método** (contexto transcrito, criterios mapeados, guion con tiempos y recortes, fuentes etiquetadas, preguntas preparadas) y la **maquinaria de presentación** (deck HTML con vista de presentador y exportación a PDF, kit de Remotion con voz). La parte técnica del MVP hay que montarla desde cero.

## 1. Qué se construyó

### Producto (propuesta, no software)

- Idea en una frase: «WhatsApp es por donde el bar habla; Bar Manager es donde ve el resultado» (`idea.md`).
- Arquitectura **dibujada, no implementada**: entra el mensaje (texto, audio o foto) → se entiende (voz a texto, foto, idioma, intención) → un agente decide qué funcionalidades toca → un **servidor MCP** llama a los backends que Damm ya tiene → sale un resumen por WhatsApp y el resultado en Bar Manager (`presentacion/estructura.md`, lámina 8 `arquitectura`; `presentacion/guion.md` §8).
- Datos: análisis propio de los cuatro Excel del set de datos de Damm (10.000 bares, 553.465 líneas de ventas) con «script propio sobre los Excel completos» (`confidencial/drive-notas/dataset.md`, sección «Cruces hechos»; `65c10c3:equipo/mario-a/caso-datos.md`). El script no está en el repo. **HIPÓTESIS:** lo escribió y ejecutó Claude Code en local sin guardarlo.
- Un bar real de la muestra como protagonista, con el nombre cambiado (`6369004:equipo/mario-a/presentacion.md` §1 y §3).

### Stack

| Pieza | Tecnología | Dónde |
|---|---|---|
| Vídeo de la demo | Remotion 4.0.529, React 19, TypeScript, versiones fijadas | `creativos/package.json`, `creativos/.npmrc` |
| Voz del vídeo | ElevenLabs (clave en `.env`) y, de respaldo, la voz de Windows por PowerShell | `creativos/scripts/voz-elevenlabs.mjs`, `creativos/scripts/sonidos-elevenlabs.mjs`, `creativos/scripts/voz-local.ps1` |
| Recursos de marca | Descargador de ~270 recursos y corte de 103 clips con ffmpeg | `creativos/scripts/descargar-assets.mjs`, `creativos/scripts/cortar-clips.mjs`, `creativos/assets/manifest.json`, `creativos/assets/clips.json`, `creativos/galeria.html` |
| Sustitución de la pantalla de un móvil en un vídeo real | Python (numpy, scipy, Pillow) y homografía | `creativos/scripts/pantalla-movil/`, `creativos/src/plantillas/Movil.tsx`, `creativos/src/plantillas/homografia.ts` |
| Deck | HTML, CSS y JS sin dependencias | `presentacion/index.html`, `presentacion/deck.js`, `presentacion/deck.css`, `presentacion/notas.js` |

### Cómo se usó Claude

- **Solo como herramienta de trabajo (Claude Code), no dentro de un producto.** El `CLAUDE.md` dice que el equipo usa «sobre todo Claude Code en la nube».
- **Investigación previa con agentes:** 137 ideas en 14 familias «generadas desde 8 ángulos distintos» (`dc64960:ideas/README.md`) y un estudio de Damm de ~3.000 líneas (`dc64960:conocimiento/damm/`). El `PLAN.md` habla de «lo que los agentes no pudieron abrir (LinkedIn, muros de pago)».
- **Debate entre dos sesiones de Claude**, una haciendo de jurado escéptico de Damm, cinco rondas: `confidencial/dialogo-ideas.md`. Salieron un concepto, la evidencia de los datos, una tabla de objeciones y respuestas, y una lista de ideas aparcadas con su motivo.
- **Claude decidiendo el paquete de la presentación** por encargo de una persona: «Las decisiones de este documento las ha tomado Claude por encargo de Mario A y son propuesta» (`6369004:equipo/mario-a/presentacion.md`).
- **Claude proponiendo la organización del equipo:** roles, quién programa y horario con hora de congelación (`af979b1:equipo/miguel/guion-reunion-13-11.md` §7, «PROPUESTA DE CLAUDE»).
- No hay prompts de producto, tools, agentes en ejecución ni evaluación: no existía producto.

### Despliegue y demo

- Sin despliegue. El deck se abre con doble clic en `index.html`, sin red, desde un USB (`presentacion/LEEME.md`).
- Demo: vídeo de 1:45 con voz dentro de la lámina 6, que arranca con una tecla y pasa sola a la siguiente lámina al acabar (`presentacion/LEEME.md`, `presentacion/estructura.md`). Hubo dos versiones: `presentacion/media/demo.mp4` (28/11, 00:38) y `presentacion/media/un-mensaje.mp4` («v2», 28/11, 09:13). **HIPÓTESIS:** no consta cuál se proyectó.
- Se especificó una **maqueta en directo** de 60 segundos: pantalla partida (chat a la izquierda, Bar Manager a la derecha) y en medio «una franja que enseña qué ha entendido la IA: funcionalidad elegida y datos extraídos. Es lo que demuestra que hay IA real» (`6369004:equipo/mario-a/presentacion.md` §10). **No hay rastro de ella en ninguna rama**, y el deck final (`presentacion/estructura.md`) ya no la incluye. **HIPÓTESIS:** se abandonó por falta de tiempo.

## 2. Cronología real

Horas del `git log` (hora de España) y, para el día 1, fechas de modificación de `confidencial/` (no está en git: son las horas reales de escritura en este PC).

| Cuándo | Qué | Evidencia |
|---|---|---|
| 06/11 16:42 | Preparación: `PLAN.md`, estudio de Damm, 137 ideas, bases y precedentes (~6.000 líneas) | `dc64960` |
| 13/11 | Única reunión de preparación (guion de hora y media) | `af979b1:equipo/miguel/guion-reunion-13-11.md` |
| 24/11 20:59-22:43 | Kit de creativos agnóstico: recursos de Damm, plantillas de Remotion, 103 clips y voz | `505b332`, `2e569d5`, `a6ea186` |
| 27/11 ~09:00 | Empieza el evento. Brief y Drive ese mismo día | `contexto/reto.md` |
| 27/11 10:10 | Estudio de Bar Manager con fuentes públicas (último commit que llega a `main`) | `ef0fad4` |
| 27/11 11:50-12:58 | Transcripción del brief y del Drive, análisis del set de datos | `confidencial/drive-notas/*.md` |
| 27/11 12:59 | Fin del debate entre dos sesiones: concepto «Un gestor para cada bar» (web con asistente) | `confidencial/dialogo-ideas.md` |
| 27/11 15:01 | Notas de las charlas con Damm: el reto va de Bar Manager, «no hay que implementar la solución completa, pero sí demostrarla» | `confidencial/notas-charla-1.md` |
| 27/11 tarde | **Giro tras el feedback del jurado:** WhatsApp como entrada única y Bar Manager como salida | `confidencial/propuesta-actual.md`, «Lo que más gustó a los jueces» |
| 27/11 17:51-18:08 | Esquema visual, propuesta, roadmap y reparto en cuatro bloques | `confidencial/esquema-idea.html`, `propuesta-actual.md`, `reparto-tareas.md` |
| 27/11 19:18 | **Idea cerrada** y repo «limpio»: se borran 6.386 líneas de preparación | `4c93742` |
| 27/11 20:31-21:14 | Material oficial transcrito a `contexto/`, merge, mapa de mensajes por criterio, caso con datos y paquete de la presentación | `d6e3333`, `15b1be1`, `06bf42c`, `65c10c3`, `6369004` |
| 28/11 00:38 | Deck HTML (16 láminas), guion y vídeo de demo con voz provisional | `ba2ff0c` (3.356 líneas) |
| 28/11 01:25 | Deck «mucho más visual» | `d55daa8` |
| 28/11 09:13 | **Vídeo v2 y pista de sonido, a la hora del ensayo y los pitches** (los pitches empezaban a las 9:00) | `faf5b55` (1.602 líneas) |
| 29/11 23:37 | Mapa de networking: jurado, organización y participantes | `007b726` |

### Dónde se fue el tiempo

1. **Decidir la idea se comió el día 1 entero**, de ~9:00 a 19:18 (unas 10 horas de 24), con un giro a media tarde tras hablar con el jurado. El concepto de las 12:59 era otro.
2. **La presentación se hizo de noche y de madrugada:** deck y vídeo entre las 21:00 y las 01:25, y el vídeo v2 se acabó a las 09:13 del día de los pitches. De la idea cerrada al pitch hubo unas 14 horas, sueño incluido.
3. **Prototipo: cero horas efectivas.** Estaba en el reparto (`confidencial/propuesta-actual.md`, «Bloque 2: Prototipo», con «Grabar la demo como respaldo») y especificado (`6369004:…/presentacion.md` §10), pero no llegó a existir.
4. **La preparación previa se tiró:** el 27/11 a las 19:18 se borró casi todo para no contaminar la idea (`CLAUDE.md`: «no la recuperes del historial de git»). Lo que sí se usó del todo fue el kit de creativos del 24/11. **HIPÓTESIS:** la investigación sirvió para orientarse y para las preguntas a Damm, pero no fue a la entrega.

## 3. Qué funcionó y qué no

### Lo que funcionó

- **Una frase que se repite**, con el cierre volviendo a la pregunta del principio: «¿Qué sabe Damm de sus 150.000 bares?» (`presentacion/guion.md`, láminas 2 y 15).
- **Cada cifra con su fuente** en pequeño al pie (Brief · Dicho por Damm · Datos de ventas · Propuesta nuestra) y una lámina anexo con el origen de todo (`presentacion/estructura.md`, «Etiquetas de fuente» y lámina 16).
- **Cada criterio del jurado con su lámina**: tabla «Qué cubre cada criterio» (`presentacion/estructura.md`) y, antes, el mapa afirmación → prueba → estado (`65c10c3:equipo/mario-a/mapa-mensajes.md`).
- **Escuchar al jurado en las mentorías:** el giro de la tarde salió de «lo que más gustó a los jueces» (`confidencial/propuesta-actual.md`). El guion de la reunión ya lo anticipaba: «Cada mentoría es un pre-pitch» (`af979b1:…/guion-reunion-13-11.md` §3.2).
- **Un caso real del dataset como protagonista** (bar `8100005422`, nombre inventado), con lo real y lo supuesto separados (`6369004:…/presentacion.md` §3 y §13).
- **El kit de vídeo preparado antes del evento**: sin él, el vídeo no habría salido en una noche (`creativos/`, commits del 24/11).
- **Preparar las preguntas y el orden de recortes**: «Si no cabe en 10 minutos, recortar en este orden» y «Preguntas que pueden caer» (`presentacion/guion.md`).
- **Abogado del diablo con Claude**: una sesión hace de jurado escéptico y la tabla de objeciones sale de ahí (`confidencial/dialogo-ideas.md`).
- **Respuestas cortas para no parecer un chatbot**: «Si el asistente escribe párrafos, parece un chatbot. Responde con una línea y un enlace» (`6369004:…/presentacion.md` §2).

### Lo que no funcionó o quedó flojo

- **Sin prototipo.** Lo admiten antes de empezar: «Lo más flojo hoy es el prototipo, por tiempo y no por idea» (`confidencial/dialogo-ideas.md`). El checkpoint 3 de las bases pedía «grado de madurez» y el guion de la reunión proponía «una demo que funcione de verdad, aunque sea pequeña, y no una maqueta a medias» (`af979b1:…` §2.1).
- **Trabajo hasta el último minuto:** vídeo v2 a las 09:13 del día de los pitches; la voz siguió provisional hasta tener clave de ElevenLabs (`presentacion/estructura.md`, «Pendiente»).
- **Guion al límite del tiempo:** «Va al límite de los 10 minutos: entre 9:30 hablando ágil y 10:20 hablando tranquilo» (`presentacion/guion.md`).
- **Datos poco presentes en el pitch:** «El set de datos solo aparece en `bar` (27 %) y `damm` (59,5 %)» (`presentacion/estructura.md`). El análisis era bueno, pero apenas se vio.
- **Huecos sin cerrar al presentar:** cifra de ahorro sin fijar («Hueco: estimación de cuánto», `presentacion/guion.md` §11), nombre del proyecto y reparto de voces pendientes (`presentacion/estructura.md`).
- **Una afirmación técnica sin validar en el centro del pitch:** «el agente los llama igual que un botón» da por hecho que los sistemas de Damm dejan llamarse desde fuera; «Nadie de Damm lo ha confirmado» (`presentacion/guion.md`, «Por comprobar»).
- **Git disperso:** `main` se quedó en `ef0fad4` (27/11, 10:10). Lo entregado vive en la rama `mario/creativos`. El paquete de la presentación (`6369004`) solo está en `checkpoint-idea` y nunca se fusionó: su contenido pasó al guion final a mano (**HIPÓTESIS** por las frases que coinciden, como «altavoz / oído»).
- **Ninguna retrospectiva escrita.** No hay nota de lecciones ni del feedback del jurado tras el resultado; solo el mapa de networking (`equipo/andres/networking-hackiamm.md`).

## 4. Piezas reutilizables este fin de semana

En orden de utilidad para Madrid.

| # | Pieza | Ruta | Para qué en Madrid | Qué adaptar |
|---|---|---|---|---|
| 1 | **Motor del deck en HTML**: pasos por lámina, vista de presentador con guion y cronómetro (`P`), rejilla (`G`), exportación a PDF con `?imprimir`, sin red | `presentacion/deck.js`, `presentacion/deck.css`, `presentacion/index.html`, `presentacion/notas.js`, `presentacion/LEEME.md` | El PDF de 5 diapositivas y el apoyo de la demo de 5 minutos | Quitar la marca de Damm (colores y logo en `deck.css` e `index.html`) y la fuente Neue Haas. Dejar 5 láminas (problema, usuario, producto, negocio, siguientes pasos). Comprobar que `?imprimir` saca un PDF limpio. Quitar la lámina de vídeo o usarla para el respaldo grabado |
| 2 | **Patrón de guion**: tiempo y voz por lámina, `[→]` por paso, orden de recortes, «por comprobar antes de decirlo» y «preguntas que pueden caer» | `presentacion/guion.md`, `presentacion/estructura.md` (tabla de láminas y «Qué cubre cada criterio») | 5 minutos de demo y 3 de preguntas | 5 minutos son ~650 palabras, de las que la mitad es la demo en vivo. Mapear los criterios de Madrid (MVP 50, Negocio 25, Pitch 25) |
| 3 | **CLAUDE.md de hackathon** con fase actual, «no repienses la idea», carpetas por persona, separar dato oficial de deducción y prohibición de pasar material a herramientas externas | `CLAUDE.md`, `dc64960:CLAUDE.md` | El repo de Madrid desde el minuto uno | Añadir lo que faltó: stack, comandos de arranque y de test, ruta del dataset, regla de `main` siempre presentable, hora de congelación y reglas del MCP de Nova (coste, límites) |
| 4 | **`contexto/` + mapa de criterios**: transcribir a Markdown el reto, los criterios y el dataset; luego, para cada criterio, una afirmación con su prueba y su estado | `contexto/README.md`, `contexto/criterios-evaluacion.md`, `contexto/dataset.md`, `65c10c3:equipo/mario-a/mapa-mensajes.md` | Primera hora del viernes | La prueba de «MVP» aquí es una función que corre, no una cita del brief |
| 5 | **Kit de vídeo con Remotion**: duración de cada escena según la voz (`plan.ts`), subtítulos troceados, voz por frase desde un JSON, respaldo con voz local, plantillas `Cifra`, `ClipRotulado`, `Cierre`, y el truco de `remotion.env` para que el `.env` con claves no acabe dentro del vídeo | `creativos/src/demo/plan.ts`, `creativos/scripts/voz-elevenlabs.mjs`, `creativos/scripts/voz-local.ps1`, `creativos/guion/locucion-demo.json`, `creativos/src/plantillas/Plantillas.tsx`, `creativos/remotion.config.ts`, `creativos/README.md` | Envolver el vídeo de 1 minuto (rótulo inicial, cifra, cierre) | El cuerpo del vídeo debe ser una **grabación de pantalla del producto real**, no una animación. Quitar los recursos de Damm (`public/damm/`, permisos solo para HackIAmm). No hace falta el descargador ni los clips |
| 6 | **Especificación de la demo con IA visible**: pantalla partida y en medio «qué ha entendido la IA» (herramienta elegida y datos extraídos); respuestas de una línea con enlace al resultado; respaldo grabado | `6369004:equipo/mario-a/presentacion.md` §2 y §10 | La interfaz del MVP: enseñar las llamadas a herramientas de Claude (Nova MCP, consultas al grafo) en un panel lateral cuenta para «buen uso de Claude» y «profundidad técnica» | Aquí hay que construirla de verdad |
| 7 | **Debate con un jurado escéptico** entre dos sesiones de Claude, con evidencia, objeciones y respuestas, ideas aparcadas y su motivo, y un orden de construcción que empieza por los datos | `confidencial/dialogo-ideas.md` | Elegir la idea el viernes en menos de 2 horas y preparar las preguntas | Darle al «jurado» los criterios de Madrid. Limitar a 2 o 3 rondas |
| 8 | **Organización del equipo**: filtro de ideas, cuatro roles («responsable de una pieza, no exclusividad»), opción B (dos programan, uno integra y tiene la última palabra), horario con hora de congelación y vídeo de respaldo | `af979b1:equipo/miguel/guion-reunion-13-11.md` §6 y §7 | Reparto del viernes por la noche | Con un equipo de 2 a 4 y MVP al 50 %, al menos dos personas en el producto |
| 9 | **Reparto en bloques con tres momentos para juntarse** (guion de demo cerrado, datos reales dentro del prototipo, prototipo congelado y ensayo) | `confidencial/propuesta-actual.md` («Reparto en cuatro bloques»), `confidencial/reparto-tareas.md` | Plan del sábado | Poner hora a cada momento |
| 10 | **Caso con datos honesto**: cómo se mide «vacío», correlación frente a causa, porcentajes que valen para la muestra y no para el total, anonimizar al protagonista | `65c10c3:equipo/mario-a/caso-datos.md`, `confidencial/drive-notas/dataset.md` | Usar los 200 perfiles, la encuesta y el grafo con rigor | Guardar el script de análisis en el repo (en HackIAmm se perdió) |
| 11 | **Mapa de networking**: persona, rol, cargo, «con qué conectar», acción hecha | `equipo/andres/networking-hackiamm.md` | Doble uso: contactos del propio evento y, **HIPÓTESIS**, una referencia de la salida que debería dar un producto de networking (a quién, por qué y qué hacer) | Ninguno para el uso personal |
| 12 | **Kit técnico agnóstico** (lista de lo que convenía llevar preparado): plantilla web desplegada, claves con límites, generador de datos sintéticos, Remotion y simulador de canal | `dc64960:PLAN.md` §4 | Andamiaje del viernes | En HackIAmm solo se hizo el de Remotion |

**Lo que no existe y hay que hacer desde cero:** cliente de la API de Claude, prompts de producto, uso de herramientas y MCP, patrón de evaluación, scripts de despliegue, README de instalación y vídeo del producto funcionando. Ninguno de estos está en el repo, en ninguna rama.

## 5. Cómo se trabajó en equipo con Claude Code

- **Convención declarada:** Claude Code en la nube, cada sesión en su rama y PR contra `main` al terminar (`CLAUDE.md`).
- **La realidad en git:** cuatro ramas (`main`, `miguel/hackathon`, `checkpoint-idea`, `mario/creativos`); `main` parada desde el 27/11 a las 10:10; el trabajo del evento repartido entre `checkpoint-idea` y `mario/creativos`, con un solo merge (`15b1be1`). Cinco identidades de autor (Mario Alvarez, Tenocode, Miguel Muelas, mmuelas99, Andres Muelas). **HIPÓTESIS:** no hubo PR revisados en el evento; los commits se hicieron directos sobre la rama de cada uno.
- **Cómo evitaron pisarse:** por carpetas, no por ramas. `equipo/<persona>/` libre para cada uno, con la regla «no toques las de los demás sin que te lo pidan» (`CLAUDE.md`). `creativos/` y `presentacion/` tenían un dueño claro (**HIPÓTESIS:** Tenocode es Mario T, «quien más Remotion haya hecho»). Lo sensible, en `confidencial/` (fuera de git), así que en la nube no estaba.
- **Reparto real** (por autoría de commits y notas): uno llevó el repo, el cierre de la idea y el paquete de la presentación (Mario A); otro el kit de vídeo, el deck y el vídeo (Tenocode); otro las notas de las charlas con Damm, el feedback del jurado y el estudio de Bar Manager (Miguel); y el último el networking posterior (Andrés). En las notas, la mesa de trabajo de Miguel tenía dos sesiones de Claude en paralelo («la otra sesión») que se pasaban los resultados por archivos.
- **Coordinación por documentos:** cada bloque escribía un Markdown que el siguiente leía (`propuesta-actual.md` → `reparto-tareas.md` → `presentacion.md` → `guion.md`). Funcionó para el relato; para código haría falta algo más estricto.
- **Reglas contra el desvío de Claude:** «No repienses ni juzgues la idea, ni abras investigación nueva, salvo que te lo pidan» y «La única fuente válida sobre el reto es `contexto/`» (`CLAUDE.md`). Con eso Claude no reabría la idea en cada sesión.

## 6. Checklist para Madrid (11-13/12/2026)

### Viernes por la noche (objetivo: idea cerrada y «hola mundo» desplegado antes de dormir)

- [ ] **Leer las bases**: propiedad intelectual, si se puede traer código previo y formato exacto de la entrega (en HackIAmm las bases cedían el proyecto ganador a Damm: `dc64960:conocimiento/evento-y-bases.md`).
- [ ] **Transcribir a `contexto/`** el reto, los criterios con sus pesos y la estructura del dataset (200 perfiles, encuesta de 26 preguntas, 655 empresas, 415 relaciones), como `contexto/README.md`.
- [ ] **Perfilar el dataset con un script que se guarda en el repo**: qué problemas de networking salen más en la encuesta, cómo es el grafo y si hay perfiles «protagonista» para la demo.
- [ ] **Probar el MCP de Nova Recruiter en la primera hora**: acceso, latencia, límites, coste y qué devuelve. Si falla, plan B con datos locales.
- [ ] **Decidir la idea con un límite de 2 horas**: filtro con los criterios de Madrid (¿se puede enseñar funcionando en 5 minutos?, ¿usa Claude de forma no trivial?, ¿usa los datos reales?, ¿quién paga?). Una ronda de jurado escéptico con Claude (`confidencial/dialogo-ideas.md`) y desempata quien lleve el producto.
- [ ] **Escribir el guion de la demo antes del código**: un usuario del dataset y tres acciones de punta a punta. Es lo que se construye; lo demás no.
- [ ] **Andamiaje y despliegue desde el minuto uno**: repo con `CLAUDE.md` (fase, stack, comandos, «main siempre presentable», hora de congelación), README de instalación desde el primer commit, una llamada real a Claude desplegada y accesible por URL.
- [ ] **Presupuesto de API**: modelo por tarea, prompt caching del contexto fijo (dataset, instrucciones) y un tope de gasto por persona.
- [ ] **Reparto con responsable por pieza**: dos en producto (uno integra y tiene la última palabra), uno en datos y negocio, uno en pitch y vídeo (con tres personas, quien lleva negocio lleva también el pitch).

### Sábado

- [ ] **Por la mañana**: el recorrido de la demo entero, de extremo a extremo, con datos reales y Claude de verdad, aunque sea feo.
- [ ] **Cada mentoría es un pre-pitch**: llevar la demo corriendo y apuntar en el momento lo que les gusta y lo que no (así salió el giro de HackIAmm).
- [ ] **Por la tarde, profundidad técnica visible**: panel de «qué ha hecho Claude» (herramientas, consultas al grafo y a Nova), y una mini evaluación con casos de la encuesta para poder decir «acierta en X de Y».
- [ ] **Negocio con supuestos a la vista**: quién paga, cuánto y por qué; cifras con su fuente o etiquetadas como hipótesis (`presentacion/estructura.md`, «Etiquetas de fuente»).
- [ ] **Por la noche, hora de congelación de funcionalidades** (proponer 23:00): desde entonces solo arreglos. Grabar el vídeo de 1 minuto y el respaldo de la demo **sobre el producto real**.
- [ ] Deck de 5 láminas con el motor de `presentacion/deck.js` y el PDF sacado con `?imprimir`.

### Domingo hasta las 15:30

- [ ] Solo arreglos y ensayo. Ensayos cronometrados de 5 minutos, al menos tres, con orden de recortes escrito (`presentacion/guion.md`).
- [ ] Preparar los 3 minutos de preguntas: lista de preguntas difíciles con respuesta de dos frases (coste, privacidad de los perfiles, qué pasa si Claude se equivoca, por qué no es un chatbot más).
- [ ] **README probado en una máquina limpia** (clonar, instalar, arrancar).
- [ ] **Entregar a las 14:00** (repo, PDF y vídeo), no a las 15:30. Lo que se haga después es margen.
- [ ] Respaldo para la demo en directo: vídeo grabado y datos en local por si cae la red o Nova.

### Los 5 errores a no repetir

1. **Llegar al pitch sin producto funcionando.** En HackIAmm la maqueta especificada (`6369004:…/presentacion.md` §10) nunca se construyó y la demo fue un vídeo. En Madrid, el MVP vale el 50 %.
2. **Tardar un día en cerrar la idea.** La idea se cerró a las 19:18 del día 1, con un giro a media tarde (`4c93742`, `confidencial/propuesta-actual.md`). Aquí hay 48 horas en total: límite de 2 horas el viernes.
3. **Rematar a la hora del pitch.** Vídeo v2 a las 09:13 del día de los pitches (`faf5b55`), voz provisional y guion al límite de tiempo. Congelar el sábado por la noche y entregar con hora y media de margen.
4. **Que los datos apenas se vean.** El análisis era sólido, pero en el pitch solo salían dos cifras (`presentacion/estructura.md`). Aquí «uso real de los datos» es parte del MVP: que la demo corra sobre los perfiles, la encuesta y el grafo, y que se vea.
5. **Git disperso.** `main` parada desde la mañana del día 1, la entrega en una rama y un paquete que nunca se fusionó (`6369004`). Aquí el repo es la entrega: `main` siempre presentable y ramas cortas que se fusionan a menudo.
