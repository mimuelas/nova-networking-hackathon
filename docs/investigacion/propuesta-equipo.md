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

## Segunda versión: el agente como representante de cada persona (12/12, 14:58)

**Fuente**: Miguel, de palabra a Claude el 12/12 hacia las 14:50, contando lo que ha hablado el equipo. Amplía el correo de arriba.

Lo que añade
- **Para todo el mundo**: empleados que buscan trabajo, recién graduados, estudiantes que quieren ir a eventos, fundadores (clientes, socios, inversores), autónomos y freelancers (clientes) y recruiters.
- **Alta**: la persona pasa su información (CV, LinkedIn, InfoJobs), el agente la recoge, le hace preguntas y le propone perfiles o caminos a los que puede aspirar.
- **Cada persona tiene un agente que la representa** y con el que habla de forma rutinaria. Los agentes hablan entre sí: el del recruiter con los de los candidatos, y cada agente avisa a su persona de novedades.
- **Funciones**: barridos periódicos de ofertas, empresas y eventos; hoja de ruta con gente que ya hizo ese camino; el agente señala qué hace bien y mal la persona; búsqueda de inversores, recursos e información; mantener el contacto con viejos conocidos a través de sus agentes.
- **Momentum**: quien usa la plataforma y habla con su agente está activo. El recruiter busca no solo encaje técnico sino gente que está en su momento, y no pierde tiempo con quien tarda en contestar.
- **Objetivos de fondo**: que la gente sea más proactiva (*agency*) sin tener que saber usar la IA, porque el agente insiste y pregunta; y que los perfiles dejen de ser clones.

### Lo que ya existe (buscado el 12/12 a las 14:58)

- **Jack & Jill** (Londres): un agente para candidatos (Jack, por voz, gratis) y otro para empresas (Jill). Jack entrevista a la persona sobre su experiencia y lo que quiere; Jill aprende lo que busca la empresa; cuando los dos coinciden, presentan a las personas y se saltan la candidatura. 20 M$ en octubre de 2025 y 40 M$ en septiembre de 2026; cobra a la empresa un 10 % por contratación. Es casi exactamente el caso candidato-recruiter de esta versión. https://thenextweb.com/news/jack-and-jill-40m-series-a · https://techcrunch.com/2025/10/16/jack-jill-raises-50-million-to-bring-conversational-ai-to-job-hunting · https://siliconangle.com/2026/09/16/jack-jill-raises-40m-to-change-the-face-of-job-hunting-with-ai-agents/
- **Refer** (el agente representa al candidato y cobra si encuentra trabajo) y **Jobright Agent** (envía candidaturas por ti). https://gizmodo.com/reverse-recruiter-startup-wants-you-to-pay-if-its-ai-agent-finds-you-a-job-2000786519 · https://www.theregister.com/2025/06/24/ai_may_take_jobs_but/
- Para el networking general con un agente: Boardy, Series y Gigi (`mercado.md`).
- Hoja de ruta de carrera: Career Clarity, de Nova (`nova.md`).
- No se encontró: agentes que hablen entre sí **dentro de la red que una persona ya tiene** (viejos conocidos, lazos débiles) para acabar en una presentación hecha por una persona y con ayuda a cambio.

### Valoración (opinión de Claude)

A favor
- El momentum y el agente que insiste hasta sacar lo que distingue a cada persona son las dos piezas más propias. Atacan algo real: el recruiter que escribe a quien no contesta y los perfiles que parecen todos iguales.
- «Agentes que hablan con agentes» es el discurso de Karumi en su charla de hoy (`charlas.md`).
- El lado del recruiter da a Nova Recruiter un papel natural.

En contra
- El caso central (agente del candidato con agente del recruiter) ya lo hace Jack & Jill con 60 M$.
- Son una docena de productos. Queda un día y el producto tiene que funcionar esta noche.
- Se ha ido hacia una plataforma de empleo, lejos de «reinventar el networking», y ha perdido lo de «presentaciones hechas por personas, no por bots» del correo.
- Recoger datos de LinkedIn o InfoJobs de forma automática va contra sus condiciones y no cabe en un día: en la demo, subir el CV o pegar el texto.
- Un agente que ordena candidatos para un recruiter, y más con una señal de actividad, es selección de personal: alto riesgo según la ley europea de IA. El momentum además castiga a quien tiene poco tiempo (turnos, cuidados) y se puede falsear.
- En la demo no hay historial de uso: el momentum saldría de datos del dataset (situación, horas que dedica, último contacto), y hay que decirlo.
- Objeción del jurado simulado de Cristian: «Claude haciendo de persona y respondiendo a Claude no valida nada».

Recorte propuesto (HIPÓTESIS): mantener la visión como marco del pitch y construir una sola pieza, la que no hace Jack & Jill: el agente de una persona habla con los agentes de **la gente que ya conoce** para encontrar quién le abre una puerta, si es buen momento y qué puede dar a cambio, y termina en una presentación que manda una persona. Cada agente responde solo con lo que su persona declaró en el dataset (P22, P25, situación) y cita el campo.

## Tercera vuelta: demo con la gente de la sala (12/12, 15:21)

**Fuente**: Miguel, de palabra a Claude el 12/12 hacia las 15:15.

Lo que plantea el equipo
- La fortaleza sería un motor con conectores que trae información real al momento: Nova Recruiter, LinkedIn, InfoJobs, Shakers, webs, y un buscador de gente que ya hizo el camino que la persona quiere seguir. No usarían Apify ni Firecrawl: un compañero replicaría lo que hacen.
- La persona no tiene que subir nada ni entrar en LinkedIn: el agente reúne lo público y luego pregunta.
- **Demo**: dejar creados los agentes de todos los participantes y de los jueces, enseñar un QR, que cada uno entre y vea su agente.
- Según Miguel, les han dicho que no hace falta usar la API de Nova. Sin apuntar quién lo dijo.

Lo que hay ya en el repo para esa demo
- Lo que cada participante escribió en su perfil de BuilderBase, con su enlace a LinkedIn o GitHub: 42 personas en 11 equipos el 11/12 a las 20:36 (`participantes.md`, `analisis/builderbase/participants.json`). Hay que refrescarlo.
- El dossier de los cuatro jueces (`jurado.md`).
- Con eso se pueden crear los agentes de la sala sin recoger nada de LinkedIn.

Sobre la API de Nova
- El criterio que rellenan los jueces dice literalmente: «The product works live. Technical depth, good use of Claude, and real use of Nova's dataset and API.» (`builderbase.md`, criterio MVP, 50 %). Que no sea obligatoria no quita que puntúe.

Opinión de Claude
- La demo con QR es lo mejor que ha salido: convierte a los jueces en usuarios y responde al «hazlo con mi perfil». Dejar los agentes creados de antemano quita el riesgo de que la recogida de datos falle en directo.
- Lo que la hace networking es lo que los agentes hacen entre sí: que cada persona vea con qué tres personas de la sala debería hablar antes de irse, por qué y qué puede darle a cada una.
- Sigue sin convencer: montar esta noche varios conectores por ingeniería inversa. No hacen falta para esa demo y es donde se iría la noche.
- Precedente a comprobar: el emparejamiento de asistentes en eventos ya existe (Brella, Grip, Swapcard; de memoria, sin buscar hoy).

### Comprobado en BuilderBase (12/12, 15:47)

- Browse teams and people: 11 equipos y 42 personas, igual que el viernes. Las 24 primeras personas tienen la misma bio y el mismo enlace que en `analisis/builderbase/participants.json`; las otras 18 no se han vuelto a leer.
- El panel solo da el correo de los miembros del propio equipo (My team). De los demás: nombre, bio, foto y enlace a LinkedIn (41 de 42) o GitHub. Para entrar en la demo vale el nombre o el enlace de LinkedIn; no hacen falta correos.
- Reparto dicho por Miguel: un compañero reúne la información de cada persona (y si no llega, se simula); el resto del equipo hace la plataforma y la conversación entre agentes. Nova Recruiter entra como una fuente más.

## Lo que dijo un mentor (12/12, hacia las 16:54)

**Fuente**: Miguel, de palabra a Claude. El equipo le contó la idea al juez y mentor de Karumi (dicho por Miguel a las 17:05; sin confirmar el nombre). A él no le terminó de convencer lo de los agentes.

- Según Miguel, la idea se transmitió mal y sonó a un cúmulo de cosas. El mentor la resumió como «waterfall enrichment»: reunir datos de muchas fuentes para que recruiters, fundadores y otros tengan el perfil completo delante y elijan mejor.
- Lo que pidió cuidar: quién paga, a quién va dirigido exactamente, ejemplos reales (esta empresa, esta persona) y una historia bien contada.
- Para la demo se mantiene lo del QR con la gente de la sala.

Qué es «waterfall enrichment» (buscado el 12/12 a las 16:54)
- Es el método que popularizó Clay: consultar varios proveedores de datos en orden hasta que uno devuelve el dato. Clay lo vende a equipos de ventas; levantó 115 M$ en septiembre de 2026 con una valoración de 7.100 M$. https://www.clay.com/guides/waterfall-enrichment · https://thenextweb.com/news/clay-raises-115m-series-d-7-1bn-valuation-wellington
- Para selección de personal, perfiles enriquecidos es lo que ya vende Nova Recruiter.

Opinión de Claude
- La etiqueta describe el motor, no el producto, y como categoría ya tiene dueño. Presentarse como «enriquecimiento de datos para recruiters» ante dos jueces de Nova es presentarse como otro Nova Recruiter.
- Lo que no tiene ninguna base de datos enriquecida es el presente: qué quiere la persona ahora y si está en su momento. Eso solo sale de que la persona hable con su agente. Frase propuesta: «todas las bases de datos saben dónde has estado; ninguna sabe qué quieres ahora».
- La demo (cada persona ve su agente) y el pitch (recruiters que eligen perfiles) cuentan hoy dos historias distintas. Hay que elegir un comprador que encaje con la demo.
- Comprador recomendado: quien organiza eventos y comunidades (Nova, Pitchless, congresos). Es el problema más citado del dataset (eventos y comunidades que no sirven, 94 de 200), es lo que la demo enseña en la sala y la métrica principal de Nova es el número y el valor de las conexiones entre miembros (`nova.md`). Segundo comprador, como ampliación: recruiters, como capa encima de Nova Recruiter.
