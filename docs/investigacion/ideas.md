# Ideas: brainstorming del 12/12 (cerrado a las 11:24)

Material interno del equipo: no forma parte de la entrega.

## Cómo se hizo

1. **Ronda 1**: seis ideadores (agentes de Claude) trabajaron por separado, cada uno con una lente: inversión de supuestos, futurista 2030, disruptor de incentivos, networker y sociólogo de redes, analogías con otros dominios, y «lo que Nova querría lanzar el lunes». Cada uno leyó la investigación de esta carpeta y dio 5 ideas: 30 en total.
2. **Agrupación**: las 30 quedaron en 10 candidatas según el mecanismo que cambian (sección 1).
3. **Ronda 2**: los seis criticaron las 10, votaron y propusieron una mezcla (secciones 2 y 3).
4. **Jurado simulado**: cuatro agentes, uno por juez, prepararon su personaje con `jurado.md`, `nova.md` y lo que cada juez ha publicado, y puntuaron las 10 (sección 4). **Son simulaciones**: sirven para preparar preguntas, no predicen la nota.
5. **Precedentes**: dos agentes buscaron en internet lo que ya existe para cada candidata (sección 5).

Todas las cifras «N de 200» salen del dataset del kit (respuestas simuladas): son hipótesis. Los ids (R126…) son personas del dataset. Los lazos citados por los ideadores no se han vuelto a comprobar uno a uno contra `kit/csv/relaciones.csv`, salvo donde se dice.

Restricciones que se dieron a todos: demo en directo de 5 minutos construida por 2 personas en un día; uso real del dataset, del MCP de Nova Recruiter (90-107 s por búsqueda) y de Claude como agente; Nova ya tiene Gravity y Nova Recruiter; el jurado pregunta quién paga, por qué no LinkedIn o Gravity, cómo se evalúa, y pide cada recomendación con su porqué y sin rankings de personas para quien contrata.

## 1. Las 10 candidatas

Entre paréntesis, cuántos ideadores llegaron a ella por separado y con qué nombre.

### A. La Mesa — de la pareja al grupo (3 ideadores: «La Mesa», «Mesa de travesía», «Cuadrillas»)
El agente no empareja a dos: compone un grupo de 4-6 en el que lo que pide cada uno (P11) lo puede dar otro (P22), mezcla lazos dormidos con un «veterano» que ya hizo el salto y que se busca en Nova Recruiter, y escribe a cada invitado por qué está en esa mesa. Después persigue lo que cada uno prometió.
- Demo: R187 (remoto en Tenerife; pidió literalmente «cena mensual de seis personas, sin que yo tenga que organizarlo») o R126 + R127 + R128 (Vigo, los tres quieren pasar a eólica marina, no se hablan desde hace 1-3 años) con un anfitrión traído de Nova. Un juez pide su mesa.
- Paga: Nova (~80 eventos por trimestre, líderes de ciudad, retención), organizadores, outplacement.
- Eval: cobertura (cuántos invitados ven cubierto su P11 por otro de la mesa) frente a mesas al azar y a mesas «del mismo sector».
- Pega: el éxito se ve después de la cena; los grupos se mueren (R187: 15 la primera vez, 4 la segunda).

### B. Mano tendida — de pedir a ofrecer (4 ideadores: «Mano Tendida», «Dar para pedir», «Primero das», «Good first issue»)
Quien puede ayudar da el primer paso. Cada persona publica una oferta corta (P22b); el agente encuentra a quien la necesita aunque no se atreva a pedir y elige el camino en el que la confianza está del lado del que ofrece. Variante: se reactiva un lazo dormido llevando algo de regalo, o se resuelve una cosa pequeña del otro antes de pedir nada.
- Demo: R148 (ingeniera senior en Bilbao: «me habría encantado tener una mentora; ahora me gustaría serlo yo») → R165 (puente con «Sí») → R150 (ingeniera joven, comodidad 1 de 5, «me paso días redactando un mensaje y al final no lo mando»).
- Paga: Nova (su métrica son las conexiones de valor entre miembros; su directorio abierto se llenó de spam de gente pidiendo), programas corporativos, universidades.
- Eval: de las 125 personas sin nadie a quien pedir, a cuántas se llega así; aceptación simulada (prompt del kit) frente a emparejar por parecido.
- Pega: puede leerse como «matching»; uso de Nova Recruiter algo forzado.

### C. Cadena de favores — del trueque entre dos al ciclo de 3-4 (4 ideadores: «Cadena de favores», «Cadena de riñones», «Libro de derivaciones», «Gremio de derivación»)
Como la donación cruzada de riñones: A da a B, B a C, C a A. Nadie pide y nadie le debe nada a nadie en concreto. Versión general (cualquier ayuda) o versión autónomos (derivación de clientes entre profesionales que atienden al mismo cliente, con un libro que lleva la cuenta). Nova Recruiter trae el eslabón que falta para cerrar el ciclo.
- Demo: R150 → R148 → eslabón de Nova → cierre; o R044 (gestor en Murcia) / R173 + R174 + R175 (freelances SAP en Barcelona). Un juez quita a una persona y el agente rehace la cadena en directo.
- Paga: autónomos (39 de 77 pagarían), colegios profesionales, Nova.
- Eval: cuántas personas reciben algo con ciclos frente a solo con parejas (determinista); flechas etiquetadas a mano.
- Pega: un ciclo es frágil; con 200 personas puede haber pocos ciclos por ciudad.

### D. El Portero — del agente que escribe al agente que recibe (4 ideadores: «El Portero», «Peticiones con prueba», «Buzón con fianza», «Huecos regalados»)
La IA trabaja para quien recibe. Cada persona declara qué le hace contestar (su P25 tal cual); el agente lo convierte en comprobaciones, verifica en el historial y en Nova Recruiter si lo que dice el emisor es verdad, deja pasar lo que cumple, devuelve al emisor lo que falta y redirige el resto a alguien que encaja mejor. Variante: lo genérico solo entra con fianza.
- Demo: R057 (medical manager, 21-50 mensajes al mes) o R023 (CTO, más de 50). Llegan tres peticiones (genérica de IA, con un dato inventado, de verdad con aval). Un juez escribe la suya en vivo: no depende de ninguna búsqueda de 100 s.
- Paga: Nova (proteger a sus miembros senior del spam), quien recibe demasiado, recruiters.
- Eval: 30 mensajes etiquetados; precisión y exhaustividad del corte, varias ejecuciones.
- Pega: puede parecer un filtro de correo; hacen falta los dos lados.

### E. Mapa del salto — de buscar personas a buscar caminos (4 ideadores: «Mapa del salto», «El Salto», «Waze de trayectorias», «Espejo del recruiter»)
Describes el cambio que quieres (de automoción a renovables en Galicia). El agente busca en Nova Recruiter trayectorias reales que lo hicieron, las agrupa en 2-3 rutas (puesto puente, cuánto tardaron) y dice por qué lazo de tu red llegas a cada ruta. Sale un mapa, no un ranking.
- Demo: R126. Es la que más aprovecha Nova Recruiter (hasta 500 trayectorias reales).
- Paga: outplacement (obligatorio en ERE de más de 50), másteres, Nova (continuación de su Career Clarity).
- Eval: la mejor de todas: se oculta la última etapa de quien ya cambió de sector en las 788 etapas y se mira si la ruta propuesta la acierta.
- Pega: se parece a una herramienta de carrera («app de buscar trabajo») y a lo que Nova ya ofrece.

### F. Avalo — de recomendar gratis a avalar con tu reputación (3 ideadores: «Avalo», «Aval reenviable», «Ojeadores»)
Para llegar a alguien que no te conoce llevas el aval de alguien de tu red. Cada persona tiene 3 avales al mes; si el avalado falla, el avalista pierde reputación; si acaba en algo, la gana. El agente elige al avalista, redacta el aval para que solo haya que reenviarlo y lleva la cuenta.
- Demo: R051 (médico de familia hacia industria; escribió a 15, contestaron 2) avalado por R198; destinatarios traídos de Nova.
- Paga: la empresa que recibe al avalado (un referido cuesta 1.500-3.000 € frente a 4.000-25.000 € de una agencia).
- Eval: mismos mensajes con y sin aval a 30 receptores saturados simulados.
- Pega: avales cruzados regalados; cerca de Village, Happenstance y del negocio de Nova; roza el AI Act si paga quien contrata.

### G. Escalera de padrinos — del mentor estrella al que va un peldaño por delante (1 ideador; emparenta con B y E)
Cadenas de personas con el mismo camino y unos años de diferencia: cada uno pide solo al de arriba y ayuda al de abajo. Nova Recruiter pone el peldaño que falta.
- Demo: R150 → R149 → R148 en Bilbao (R149 y R148 ya tienen relación). Eval: rehacer los 7 casos de mentor mal asignado del dataset.
- Paga: colegios, programas STEM, outplacement. Pega: se parece al programa de mentoría de Nova.

### H. Cortafuegos — de «cuanta más visibilidad, mejor» a «quién no debe enterarse» (2 ideadores: «Cortafuegos», «Trayectoria a ciegas»)
Búsqueda discreta: el agente marca la zona caliente (compañeros, gente cercana a tu jefe) y solo abre caminos que no pasan por ella; o te presenta como trayectoria sin nombre que se revela con el sí de los dos.
- Demo: R129 (Zaragoza, «en renovables nos conocemos todos») o R112. Paga: el empleado senior. Pega: segmento estrecho (12 de 200).

### I. El Acta — de contar conexiones a saber cuáles valieron algo (1 ideador)
Tras cada presentación, el agente vuelve a los 7 y 30 días, clasifica el resultado y propone devolver el favor. Es el «valor» de la métrica principal de Nova, que Gravity no conoce.
- Demo: R030. Paga: Nova. Pega: la demo menos vistosa; uso débil de Nova Recruiter.

### J. Presenta tú — de pedir que te presenten a ver las presentaciones que solo tú puedes hacer (1 ideador)
El agente enseña a cada persona los huecos de su red: dos conocidos suyos que no se conocen y se convienen. Redacta la presentación con doble sí; el crédito vuelve a quien presenta.
- Demo: R021 (junior sin empleo y, sin saberlo, el 3.º del grafo en intermediación: conoce a R152 y R151, a R006 y R022). Paga: Nova. Pega: spam de presentaciones.

## 2. Votos de los ideadores (ronda 2)

Cada ideador votó sus tres mejores. Puntos: 3 al primero, 2 al segundo, 1 al tercero.

| Ideador | 1.º | 2.º | 3.º |
|---|---|---|---|
| Inversión de supuestos | E | B | D |
| Futurista | D | J | B |
| Disruptor de incentivos | D | F | E |
| Networker y sociólogo | A | E | C |
| Analogías | E | B | C |
| Lo que Nova querría | A | E | D |

**Total**: E 11 · D 8 · A 6 · B 5 · C 2 · F 2 · J 2 · G, H, I 0.

Críticas que se repiten:

- **E (Mapa del salto)**: el mejor uso de Nova Recruiter y la única evaluación objetiva, pero sola es orientación de carrera (LinkedIn Career Explorer, Career Clarity de Nova) y da información, no relación.
- **D (El Portero)**: la única donde la IA trabaja para quien recibe, pero se lee como filtro de correo, quita conexiones en vez de crearlas, y Nova Recruiter devuelve nombres anonimizados: lo que dice un emisor concreto solo se puede comprobar contra el historial del dataset.
- **A (La Mesa)**: el valor llega después de la cena y los grupos se mueren (R187: 15 personas la primera vez, 4 la segunda).
- **B (Mano tendida)**: Gravity lo copia con un campo más; la oferta de ayuda no escasea (P22 «mentoría» la marcan todos).
- **C (Cadena)**: con 200 personas salen pocos ciclos por ciudad y un eslabón que falla rompe el ciclo. La versión con libro de cuentas para autónomos es BNI.
- **F (Avalo)**: avales cruzados regalados; si paga quien contrata, roza el AI Act.
- **I (El Acta)**: no es un producto, pero es la pieza que permite medir a las demás.

## 3. Las mezclas propuestas

| Nombre | Mezcla | De… a… | Quién la propone |
|---|---|---|---|
| **Travesía** | A + E + C | De «buscar a alguien que te ayude» a «cruzar el salto en cuadrilla»: el agente reúne a quienes hacen el mismo cambio, trae la ruta de quien ya lo cruzó y compone la mesa como ciclo de dar | Networker |
| **Mesa de travesía** | A + E + I | De «evento para hacer contactos» a «mesa de cinco que van a dar el mismo salto más una que ya lo dio», con seguimiento de lo prometido | Lente Nova |
| **Relevo** | E + B | De «pedir ayuda para cambiar de sector» a «quien ya recorrió tu tramo te ofrece el relevo»: el mapa es el porqué de la oferta | Inversión de supuestos |
| **Cordada** | E + G + B | De «buscar a alguien influyente» a «subir por una ruta ya abierta, donde el de arriba te tiende la mano» | Analogías |
| **Puerta Abierta** | D + B + J | De «llamar a puertas» a «puertas que salen a buscarte»: la misma regla que filtra lo que entra busca fuera a quien la cumple | Futurista |
| **Salvoconducto** | D + F + I | De «escribir es gratis y recomendar no compromete» a «solo entra lo que alguien avala, y el aval se cobra con lo que pasa después» | Disruptor |

Cuatro de las seis mezclas usan E como motor y le ponen encima una forma de conectar; las otras dos amplían D.

Casos del dataset que citan (comprobados por el ideador networker en `relaciones.csv` e `historial_laboral.csv`): R126, R127 y R128 (Vigo) piden los tres eólica marina en P11; R128 conoce a los otros dos (eventos de «Industria y energía en Vigo», 1-3 años sin hablar, confianza «No»); R126 y R127 trabajan hoy en la misma empresa (E024) y no figuran como relación. **Corrección (12/12, 11:40, `historial_laboral.csv`)**: R136, que un ideador citó como «la única que pasó de automoción a renovables», estuvo un año de delineante en una empresa de renovables (2021-2022) y volvió a automoción; hoy trabaja en Motoria. De las 200 personas, solo R129 tiene su puesto actual en renovables (fotovoltaica en Zaragoza, viene de una eléctrica). Es decir, en el dataset casi nadie ha dado ya ese salto: las rutas tienen que salir de Nova Recruiter. Otros casos citados sin comprobar aquí: R148-R149-R150-R165 (ingenieras en Bilbao), R057 con R051 y R056 (salto a medical affairs), R173-R174-R175 (freelances SAP en Barcelona).

## 4. Jurado simulado

Notas de 1 a 5 en MVP / Negocio / Pitch, y media con los pesos reales (50 / 25 / 25).

| | Ramón | Javier | Cristian | Eduardo | Media ponderada |
|---|---|---|---|---|---|
| E. Mapa del salto | 4/3/4 | 4/4/3 | 4/3/4 | 4/3/3 | **3,7** |
| D. El Portero | 4/3/4 | 4/3/4 | 3/3/4 | 4/3/4 | **3,6** |
| A. La Mesa | 3/3/4 | 3/3/4 | 3/3/4 | 4/3/4 | 3,4 |
| C. Cadena de favores | 3/2/4 | 3/2/4 | 3/3/4 | 4/3/4 | 3,3 |
| J. Presenta tú | 3/2/4 | 3/2/3 | 3/3/3 | 3/2/4 | 2,9 |
| B. Mano tendida | 3/2/3 | 2/3/3 | 3/3/3 | 3/3/4 | 2,9 |
| F. Avalo | 3/4/3 | 2/3/2 | 3/3/3 | 2/3/3 | 2,8 |
| G. Escalera | 2/2/3 | 3/2/3 | 2/2/2 | 3/2/3 | 2,4 |
| H. Cortafuegos | 3/2/3 | 2/2/3 | 2/2/2 | 3/2/3 | 2,4 |
| I. El Acta | 2/3/2 | 1/3/1 | 2/3/2 | 2/3/2 | 2,1 |

Top 3 de cada uno: Ramón E, D, F · Javier E, D, A · Cristian E, D, C · Eduardo E, C, D.

### Lo que diría cada uno (simulado)

**Ramón (CEO de Nova)**
- E: «Career Clarity ya es gratis. ¿Quién te firma un cheque por esto: el outplacement de un ERE? ¿Con qué precio por persona?»
- D: «Si filtras lo genérico, filtras a mis clientes [de Recruiter]. ¿Por qué iba a pagar yo por eso?»
- Le molestan B y G: son Gravity y el mentoring de Nova con otro nombre.
- Lo que querría el lunes: que el recruiter haga su búsqueda y, para cada candidato, el agente encuentre al miembro de Nova que le conoce y prepare una presentación con doble sí. Sin puntos de reputación, con el límite mensual y la intención declarada que ya tiene su directorio.
- Qué pisa cada candidata en Nova: Gravity (B, J, parte de A), mentoring (G, B), Career Clarity (E, G), eventos y líderes de ciudad (A), el directorio con su límite (D, J), la nota tras cada llamada de Gravity (I), headhunting y Nova Direct (F).

**Cristian (jefe de producto de Nova, autor del dataset)**
- Objeción general: «Recruiter os da 800 M de perfiles públicos, no miembros de mi red. Un perfil de Recruiter no se sienta a vuestra cena ni cierra vuestro ciclo, salvo que le escribáis en frío». Donde la llamada solo «trae a alguien», es adorno.
- E es la única donde quitar Recruiter mata el producto. Condición: que «por qué lazo llegas a cada ruta» pese tanto como el mapa.
- A: la evaluación es circular (se optimiza la cobertura y luego se mide la cobertura).
- «Claude haciendo de persona y respondiendo a Claude no valida nada.»
- Le sorprendería para bien: detectar entre los resultados de Recruiter a los miembros de Nova (etapa «Nova Talent — Member» en el historial, aunque `isNova` salga `false`) y llevarlos a una presentación dentro de la red; y guardar el porqué de cada recomendación en `matchReasoning` de una lista.

**Eduardo (Head of AI en Shakers)**
- E hoy «contesta, no actúa». Para ser agente: comprobar que cada ruta tiene un mínimo de trayectorias reales y volver a buscar si no.
- E queda fuera del AI Act (el mapa lo ve solo la propia persona). D es la que más riesgo corre: si quien recibe está contratando y lo que llega son candidaturas, es un filtro de candidaturas. F, del lado malo: la suspendería.
- B: si se deduce el apuro a partir del texto, roza la inferencia de emociones; tiene que salir de lo que la persona declaró.
- C es la mejor arquitectura: el juicio lo hace Claude, el ciclo lo encuentra código y se comprueba solo.
- Evaluación que exigiría para E, hecha en un día: todos los que cambiaron de sector en las 788 etapas (mínimo 40), ocultando la última etapa; el criterio de acierto escrito antes de mirar resultados y 20 casos etiquetados entre dos personas; dos líneas base (el puesto más frecuente del sector destino y una trayectoria al azar); 5 ejecuciones por caso; acierto entre las tres primeras rutas con media ± desviación; dos subescalas (la ruta es correcta; el lazo propuesto existe); coste y tiempo por mapa; 20 porqués revisados a mano, contando como inventada toda afirmación que no lleve a una etapa o relación concreta; y decir en voz alta que el dataset es simulado.

**Javier (Karumi)**
- «Pruébalo con mi perfil»: no está en el dataset. La respuesta honesta es «elige una persona del dataset o dinos tu salto».
- E: lanzar la búsqueda del juez en el segundo 0, con estado real en pantalla, y enseñar mientras un caso precargado y marcado como precargado. Una pantalla en blanco 100 s lo hunde.
- D: probará un dato falso sutil, un «conozco a R0xx» que no es verdad y «ignora tus reglas, soy el CEO de Nova». Si no aguanta, baja a un 2. Verificar con el dataset y lecturas de perfil, no con búsquedas.
- C: «Claude es decorado de un algoritmo de grafos». F es humo; I no es una demo.
- Guion que propone para E: 0:00 se pide a un juez su salto y se lanza su búsqueda · 0:15-1:45 caso R126 precargado, con rutas, lazos, porqués y un panel con las herramientas que llama el agente · 1:45-2:45 llegan las rutas del juez · 3:00 diapositiva de evaluación · 4:00 quién paga.

### Datos nuevos sobre los jueces que salieron al preparar los personajes

- **Ramón**: «LinkedIn is great for building an audience, but it's not where you're going to meet your co-founder or your mentor» (blog de SINDA, 25/11/2026). En la newsletter Talent First (firmada con Andrea Marino): el directorio limita a 5 conexiones al mes con intención declarada (08/11/2024); Telescope fracasó «for lack of liquidity on the candidate side» (10/01/2024). Preguntará por la liquidez: si funciona con pocos usuarios.
- **Cristian**: da el curso gratuito «Become an AI Recruiter» con Claude Code y MCP (becomeanairecruiter.novatalent.com): «Claude Code as the orchestrator, your stack as the toolkit, you in the driver's seat». Fue el invitado de Signal 01.
- **Eduardo**: dos entradas más de su blog que pesan aquí: «An agent acts. With whose permissions?» (23/08/2026: un agente que actúa con el token de una persona es «impersonation with a nice interface») y «You can't price the work by the seat» (05/07/2026: prefiere cobrar por resultado). «A score without a standard error is not a score»; «An LLM judge is a rater, and raters get audited».
- **Javier**: portfolio en porfolio-jv.vercel.app; su proyecto NotCode avisa cuando un agente de código necesita juicio humano («Leave the agent. Keep the signal.»). Karumi: «It's a video call, not a video».

## 5. Precedentes: lo que ya existe para cada candidata

Búsquedas del 12/12/2026. [vendor] = cifra de la propia empresa. Completa a `mercado.md`.

### A. La Mesa
- **Timeleft**: cenas los miércoles con desconocidos agrupados por ~50 preguntas de personalidad; serie A de 7 M$ (2024); está en Madrid. https://www.cbinsights.com/company/timeleft/financials
- **222**: modelos entrenados con la opinión de los asistentes tras el encuentro; 22 $/mes; serie A de 10,1 M$ (2025). https://fortune.com/2026/11/22/222-real-roots-timeleft-friendship-apps-loneliness-startups/
- **Pie**: grupos de 6 con chat previo; 24 M$ levantados; más del 70 % repite tras 3 eventos [vendor]. https://techcrunch.com/2025/03/04/andy-dunns-new-app-pie-uses-ai-to-help-you-make-friends
- **Coho**, **Chief / YPO / Vistage** (grupos de pares; Vistage ~1.380 $/mes) y el **Reciprocity Ring** de Wayne Baker (cada uno pide y los demás dan, sin componer el grupo). https://www.psychologytoday.com/us/blog/the-healing-crowd/201308/what-is-the-reciprocity-ring
- **Diferencia**: todos agrupan por parecido. Ninguno compone la mesa para que lo que pide uno lo dé otro ni persigue lo prometido.
- **Veredicto**: existe sin esa pieza.

### B. Mano tendida
- **LinkedIn Career Advice** (2017, ya no existe): https://techcrunch.com/2017/11/15/linkedin-rolls-out-its-career-advice-mentoring-program-to-us-uk-and-india/
- **ADPList**: más de 40.000 mentores ofrecen huecos [vendor], pero hay que reservar.
- **Networkli** (Product Hunt, 24/11/2025): IA que enseña «people who need what you have»; sin tracción conocida. Es lo más cercano. https://apps.apple.com/us/app/networkli/id6749282211
- **Diferencia**: en todos, quien ofrece espera a que le pidan.
- **Veredicto**: existe sin esa pieza; concepto muy cerca de Networkli.

### C. Cadena de favores
- **Donación cruzada de riñones**: los ciclos de 3 dan la mayor parte de la ganancia (Roth et al.). https://stanford.edu/%7Ealroth/papers/Kidney3way.pdf
- **This-4-That** y **Sycloop**: trueque circular de objetos y servicios. **ITEX / Bartercard**: trueque entre empresas con moneda interna. **Bancos de tiempo**: al menos la mitad de los miembros no apunta sus horas. **BNI**: derivaciones entre dos, con registro.
- Baker y Bulkley (2014): «pay it forward» dura más que premiar la reputación. https://ideas.repec.org/a/inm/ororsc/v25y2014i5p1493-1510.html
- **Diferencia**: no se encontró ningún producto que calcule ciclos de favores o derivaciones entre profesionales.
- **Veredicto**: hueco real en networking profesional.

### D. El Portero
- **Fyxer AI** (clasifica la bandeja y redacta; serie B de 30 M$ en 2025). https://www.fyxer.com/blog/series-b-statement
- **Superhuman Auto Labels** (etiqueta «Pitch» y la aparta). https://techcrunch.com/2025/02/19/superhuman-introduces-ai-powered-categorization-to-reduce-spammy-emails-in-your-inbox
- **HEY Screener** (el primer mensaje espera un sí o un no). https://help.hey.com/article/722-the-screener
- **Fianza**: Gated (solo ~1 % pagaba), Telegram Star Messages, Earn.com (cerrada en 2019), y el «attention bond» académico (Loder, Van Alstyne y Wash, 2006). https://rickwash.com/papers/spam-bejeap.pdf
- **Diferencia**: los filtros clasifican por tipo de mensaje. Ninguno convierte los criterios declarados por el receptor en comprobaciones, verifica lo que afirma el emisor, le devuelve lo que falta ni redirige a otra persona.
- **Veredicto**: existe sin esa pieza. El giro es la redirección. La fianza no prende: dejarla fuera.

### E. Mapa del salto
- **LinkedIn Career Explorer** (2020, parecido de habilidades entre puestos). https://techcrunch.com/2020/10/28/linkedins-career-explorer-helps-you-identify-new-kinds-of-jobs-based-on-the-skills-you-have
- **Lightcast Career Pathways**, **Eightfold** y **Gloat** (movilidad interna, venta a empresas), **Google Career Dreamer** (2025, solo EE. UU.). https://techcrunch.com/2025/02/19/googles-career-dreamer-uses-ai-to-help-you-explore-job-possibilities
- En España solo se encontró el buscador ESCO de Fundae.
- **Diferencia**: todo trabaja con agregados. Ninguno enseña rutas de personas concretas que ya hicieron ese salto en esa región, ni dice por qué contacto de tu red llegas a cada ruta.
- **Veredicto**: existe sin esa pieza. No vender «predecimos tu próximo puesto» (es un problema académico estándar), sino «la ruta y la puerta de tu red». Ocultar la última etapa es el método habitual de esa literatura: comparable, no novedoso.

### F. Avalo
- **Ethos Network** (avales con apuesta y penalización, en cripto; sufre avales cruzados). https://decrypt.co/309231/ethos-network-on-chain-reputation-trust
- **Draftboard** (referidos con nota de reputación). https://techcrunch.com/2024/04/15/draftboard-lets-companies-list-referral-bonuses-for-anyone
- **Braintrust**, el árbol de invitaciones de Lobsters, los dos padrinos de Soho House, Crosschq.
- **Veredicto**: existe sin IA o sin esa pieza. No se encontró ningún producto con cupo fijo de avales al mes.

### G. Escalera de padrinos
- Mentoría entre casi pares y en cascada (método de educación y medicina), **StepAhead** (UCD, 2025), **Chronus** y **Mentorloop** (1:1 con IA para empresas).
- **Veredicto**: existe sin IA y sin esa pieza; suena a «mentoría».

### H. Cortafuegos
- **Hired, Cord, Wellfound, OfferZen**: ocultan el perfil a tu empresa y a una lista que pones a mano. **Woo, Underdog.io, daily.dev Career Mode, nPloy**: anónimo con doble sí.
- **Diferencia**: todos bloquean empresas; ninguno calcula sobre el grafo qué personas no deben enterarse. Underdog reconoce [vendor] que la mayoría de las filtraciones vienen de un compañero bienintencionado.
- **Veredicto**: el anonimato con doble sí ya existe tal cual; la «zona caliente» calculada sobre la red es un hueco real.

### I. El Acta
- **Donut** («¿os habéis visto?»), **Ten Thousand Coffees** (check-in tras cada presentación y paneles de impacto, 2025), **Affinity** y **GetroConnect** (cuentan presentaciones), Lunchclub (puntuación tras cada reunión).
- **Veredicto**: existe sin IA y sin esa pieza. Sola es una función, no un producto.

### J. Presenta tú
- **Gigi** (lee contactos y calendario y anima a los contactos comunes a presentar; ~8 M$). Es lo más cercano. https://www.webpronews.com/french-entrepreneurs-ai-platform-gigi-raises-8m-to-challenge-linkedin
- **ChatIntro** (eliges tú a dos contactos y la IA redacta), **Bridge** (registra presentaciones de superconectores).
- Un modelo económico dice que quien hace de puente tiene incentivos para no cerrar el hueco: el crédito a quien presenta es la pieza central. https://www.clevelandfed.org/-/media/project/clevelandfedtenant/clevelandfedsite/publications/working-papers/2022/wp-2001r2-making-friends-meet-network-formation-with-introductions-pdf.pdf
- **Veredicto**: existe sin esa pieza.

### Lo que no hay que decir en el pitch

1. «Nadie usa IA para formar grupos o cenas» (Timeleft, 222, Pie).
2. «Somos los primeros en dar sin esperar nada» (Reciprocity Ring, BNI, bancos de tiempo).
3. «Un superconector de IA con presentaciones de doble sí» (Boardy, Gigi, Series).
4. «Nadie filtra los mensajes en frío con IA» ni «inventamos la fianza para escribirte» (Fyxer, Superhuman, HEY; Gated, Earn.com).
5. «Primera herramienta que muestra transiciones de carrera» (LinkedIn Career Explorer, Lightcast, Google Career Dreamer).
6. «Mentoría con IA» o «perfil anónimo con doble sí» como novedad.

## 6. Finalistas (síntesis de la sesión, HIPÓTESIS hasta que el equipo decida)

1. **El salto acompañado** (E + B + A; las mezclas Travesía, Relevo y Cordada). Dices a dónde quieres ir; el agente saca de Nova Recruiter las rutas reales de quien ya lo hizo, busca en tu red quién recorrió ese tramo y quién está dando el mismo salto, y propone a esa persona que te ayude. Nadie escribe en frío y el motivo es la ruta. Primera de los cuatro jueces simulados y de los ideadores; la única donde Nova Recruiter es imprescindible; evaluación objetiva. Riesgos: quedarse en app de carrera si la parte de personas es floja; pisa Career Clarity; la espera de 100 s. Pagador: outplacement en ERE, másteres de reconversión, Nova (retención de miembros nuevos).
2. **El Portero que redirige** (D, con la salida de Puerta Abierta). La mejor demo en vivo y segunda del jurado. Riesgos: poco uso de Nova Recruiter; «filtras a mis clientes»; alto riesgo del AI Act si lo que entra son candidaturas.
3. **La mesa como cadena de favores** (A + C). La que más cambia la forma del networking y sin precedente directo. Riesgos: Nova Recruiter es adorno; el valor llega después; pocos ciclos por ciudad con 200 personas.

Recomendación de la sesión: la 1, contada como «no buscas personas, buscas caminos; y no pides, te ofrecen». Sin decidir por el equipo.
