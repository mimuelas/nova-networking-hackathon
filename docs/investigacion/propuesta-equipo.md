# Propuesta de valor del equipo (12/12)

Lo que el equipo está perfilando como idea, tal como llegó, y cómo encaja con la investigación. Material interno.

**Fuente**: correo de Angels a Miguel, asunto «Propuesta de valor», 12/12/2026 a las 14:06. Es el resumen que hizo Granola de una conversación del equipo; sin adjuntos. Trae un enlace a la transcripción en Granola, que no se ha abierto. Leído el 12/12 a las 14:14.

## Lo que dice el correo (tal cual)

**Plataforma para profesionales que saben a quién quieren llegar, pero no cómo.**

Propuesta central: convertir la red débil en presentaciones cálidas hechas por personas, no por bots, a cambio de ayuda mutua.

Funcionalidades clave
- Autoevaluación guiada al crear el perfil.
- Entender el *momentum* de cada persona para valorar si encaja, más allá del perfil.
- Mantener en el radar a viejos conocidos.
- Afianzar la red de contactos existente.
- Hacer a los candidatos más ágiles en su búsqueda.

Perfil y personalización
- Al registrarse: rellenar el perfil, con opción de subir el CV o un audio contando la trayectoria.
- La plataforma hace preguntas para personalizar el perfil poco a poco.
- Rutina diaria o semanal de diálogo con la plataforma para mantenerse conectado y actualizado.

Usuarios
- Principales: candidatos motivados con poco tiempo o pocos recursos.
- También autónomos, freelancers y recruiters. La propuesta vale para todos los perfiles, no solo candidatos.

Pendiente según el correo: «contar todo esto a Claudio» (HIPÓTESIS: es «Claude», mal transcrito).

## Qué problemas ataca

Cifras del dataset del kit (respuestas simuladas: son hipótesis). Fuente de cada una en `sintesis.md`.

| Lo que propone | Problema que ataca | Dato |
|---|---|---|
| «Saben a quién quieren llegar, pero no cómo» | El camino existe y la gente no lo ve | De 191 personas con empresa objetivo, 79 tienen a alguien de dentro a uno o dos contactos; 42 por un camino con confianza |
| «Convertir la red débil», «viejos conocidos en el radar» | La red que funciona es la que ya tienes y está dormida | 291 de 415 relaciones son débiles; 143 llevan más de un año sin contacto |
| «Presentaciones cálidas» | Los mensajes en frío caen al vacío | 66 personas lo citan; en frío contesta 1 de cada 8, a contactos propios 9 de 15 |
| «Hechas por personas, no por bots» | Lo que parece escrito por IA se descarta | Unas 79 personas lo descartan |
| «A cambio de ayuda mutua» | El apuro de pedir | 56 lo citan; 125 no tienen a nadie a quien se atreverían a pedir un favor |

## Con qué candidatas del brainstorming coincide

Es la parte de personas de la finalista 1 («quién de tu red te acerca»), más «Presenta tú» (J) y «Cadena de favores» (C). No incluye la otra mitad de la finalista 1: las rutas reales sacadas de Nova Recruiter. Notas del jurado simulado: J 2,9 y C 3,3 sobre 5 (`ideas.md`, sección 4).

## Valoración (opinión de Claude, 12/12)

A favor
- Es de lo mejor apoyado en el dataset: el grafo de relaciones y el recuento de caminos ya están hechos (`analisis/scripts/cuantitativo/03_grafo.py`).
- «Por personas, no por bots» coincide con lo que Nova defiende en público y con el dato de rechazo a lo escrito por IA.
- El jurado simulado de Ramón pidió algo muy parecido: que para cada candidato el agente encuentre a quien le conoce y prepare una presentación con doble sí (`ideas.md`, línea de «Lo que querría el lunes»). Es una simulación, no lo ha dicho él.

En contra
- **La frase central no es nueva.** «Presentaciones cálidas a través de tu red» lo hacen ya Gigi, Boardy, ChatIntro y Bridge, y Nova tiene Gravity y vende presentaciones (`ideas.md`, sección 5; `mercado.md`). Lo que sí distingue la propuesta son dos piezas: la **ayuda mutua** (qué gana quien presenta) y el **momentum** (si es buen momento para pedírselo a esa persona).
- **Son demasiadas cosas para un día.** Autoevaluación, perfil con CV o audio, preguntas progresivas y rutina diaria son un producto entero, no se ven en una demo de 5 minutos y se parecen a Career Clarity (preguntas que construyen un perfil).
- **No aparece Nova Recruiter**, y el MVP es el 50 % de la nota. Los caminos salen del dataset, cuyas empresas son ficticias; los perfiles de Nova Recruiter son públicos y anónimos, no contactos.
- **El camino lo encuentra un algoritmo.** Si Claude solo redacta el mensaje, Eduardo lo llamará envoltorio.
- Si se ofrece a recruiters para ordenar candidatos, entra en lo que la ley europea de IA trata como alto riesgo.

Propuesta de recorte (HIPÓTESIS, sin probar)
1. Un solo recorrido: la persona dice a quién quiere llegar → el agente encuentra por quién de su red llega → comprueba si es buen momento para esa persona y qué puede darle a cambio (P22: en qué puede ayudar cada uno) → deja lista la presentación para que la mande quien presenta, no un bot.
2. Que el agente actúe: si el intermediario no encaja o dice que no, busca otro camino. Un juez puede quitar a una persona en directo.
3. Nova Recruiter con un papel real: buscar ahí a la persona o el tipo de persona a la que se quiere llegar y usar su trayectoria (empresas y estudios) para encontrar el lazo que no se ve; y detectar entre los resultados a miembros de Nova (etapa «Nova Talent — Member»). Hay que probar hoy si esto funciona antes de prometerlo.
4. Perfil, autoevaluación y rutina diaria quedan como «lo siguiente» en una diapositiva.
