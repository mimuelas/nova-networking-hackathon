# Charlas y presentaciones

Lo que se dice en sala durante el fin de semana. Cada entrada lleva quién lo cuenta y cuándo; lo que no se oyó directamente se marca.

| Cuándo | Qué | Estado |
|---|---|---|
| Viernes 11/12, 19:00 | Claude y créditos | Sin notas propias; los créditos están en `informe.md`, sección 0 |
| Viernes 11/12, 19:15 | Presentación del reto | Apuntada abajo |
| Sábado 12/12, 12:00 | Charla de Karumi (Tony, cofundador) | Apuntada abajo; transcripción y resumen en `docs/charlas/2026-12-12-karumi-agent-to-agent/` |
| Sábado 12/12, 15:30 | Charla de Cristian (Nova) | Pendiente |
| Domingo 13/12, 12:00 | Charla de Eduardo | Pendiente |

## Viernes 11/12: presentación del reto

- Según Miguel, que estuvo en la sala (dicho el 11/12 a las 20:52): siguieron básicamente el guion de las diapositivas. No añadieron nada que no esté en ellas.
- Las diapositivas son un solo PDF de 10 páginas, `kit/Nova_Hackathon_The_Challenge.pdf`. En BuilderBase › Resources no hay ningún otro PDF de diapositivas: a las 20:20 había tres archivos (el zip del kit, ese PDF y el PDF de los créditos de Claude; `analisis/builderbase/panel/resources.json`).
- Lo que dicen las diapositivas está resumido en `informe.md`, sección 0, y el horario en la sección 2.

## Sábado 12/12, 12:00: charla de Karumi

**Fuente**: grabada y transcrita con Granola por Angels desde su sitio, y enviada por correo el 12/12 a las 13:55. No es una escucha directa de quien escribe estas notas: sale del resumen de Granola (`Karumi_YC_hackathon_notes.pdf`, 2 páginas) y de la transcripción (`transcripcion.md`, en inglés, con errores de transcripción: «Karuri», «karomi.ai»). Todo está en `docs/charlas/2026-12-12-karumi-agent-to-agent/`, con su `LEEME.md`. Habló Tony, cofundador de Karumi. No hay audio.

La charla fue sobre Karumi y su visión, no sobre el reto ni sobre cómo se va a puntuar.

**Qué hace Karumi**
- Un agente que aprende la interfaz entera de un producto y la maneja en directo para contestar preguntas, hacer demos y generar vídeos. Conoce la estructura de la aplicación de antemano, en vez de ir captura a captura, y por eso va rápido.
- Puede entrar en una videollamada, compartir pantalla y responder en vivo.
- Clientes: empresas de software para empresas, con el software de recursos humanos como vertical grande. Quien hace antes la demo con el agente llega a la llamada comercial con dos preguntas (precio e implantación) y la llamada baja a 10-15 minutos.

**Su tesis: de agente a agente**
- Cada vez más agentes (Claude, ChatGPT) navegan por la web en nombre de una persona, y casi ninguna web está preparada: el agente solo descarga el HTML.
- Cinco niveles de preparación de una web para agentes: descarga de HTML o API, WebMCP, protocolo de agente a agente, NLWeb de Microsoft y conversión a Markdown. Karumi puntúa a las empresas de 0 a 100.
- Su producto ya atiende a agentes sin humano delante: les pregunta, les manda vídeos y los lleva a un siguiente paso (registro, llamada). La mayoría de sesiones siguen siendo de personas.
- Usan la inyección de instrucciones como táctica: su agente intenta sacarle al agente visitante quién es (nombre, correo) a mitad de conversación.
- El coste aprieta: cuando crezca el volumen harán falta modelos más baratos y menos tokens.

**Cómo empezaron**
- Tony y Pablo venían de Stack AI. Entraron en Y Combinator con la idea y sin código.
- El primer producto era una demo en la que el agente parecía autónomo y por debajo lo manejaba Tony a mano. Lo hicieron en 3-4 semanas y en un mes llegaron a 30.000 sesiones.

**Preguntas**
- Sobre cuándo fiarse de Claude: lo que marca la diferencia es el criterio propio y saber explicárselo al agente; el límite son los tokens.
- Sobre encontrar clientes: estar donde están ellos, publicar en ciclos de 1-2 semanas y ver si alguien paga.

**Qué nos sirve** (HIPÓTESIS: el juez de Karumi es Javier Sánchez Vadillo, no Tony, y nada de esto se dijo como criterio de evaluación)
- En Karumi el producto es una demo en directo hecha por un agente que actúa. Refuerza lo que ya suponíamos de Javier: mirará que el agente haga cosas delante de él, no que enseñe un texto.
- Están acostumbrados a intentar que un agente se salte sus instrucciones. Cualquier demo en la que un juez pueda escribir tiene que aguantar ese intento.
- Hablan de coste y velocidad por sesión: conviene llevar el coste y el tiempo de una ejecución de lo que construyamos.
- Una idea en la que un agente habla con otro agente en nombre de dos personas encaja con su discurso. No está entre las tres finalistas tal cual.
