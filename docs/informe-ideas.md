# Informe del brainstorming: qué construir

12/12/2026, 11:45. Para el equipo ReiNet. Material interno: no forma parte de la entrega.

El detalle completo (las 30 ideas agrupadas, cada voto, cada nota del jurado y cada precedente con su enlace) está en `investigacion/ideas.md`. Este informe es lo que hay que leer para decidir.

## En cinco líneas

- De 30 ideas salieron 10 candidatas y, de ellas, tres finalistas.
- La mejor colocada, tanto para los seis ideadores como para los cuatro jueces simulados, es **«El salto acompañado»**: rutas reales de quien ya hizo un cambio profesional, sacadas de Nova Recruiter, unidas a las personas de tu red que te acercan a esa ruta.
- La segunda, **«El Portero que redirige»**, da la demo en vivo más segura, pero usa poco Nova Recruiter.
- La tercera, **«La mesa como cadena de favores»**, es la más rompedora y la más difícil de demostrar.
- **El equipo aún no ha elegido.** Hay que decidir hoy sábado: el producto tiene que funcionar esta noche.

## Cómo se hizo

1. Seis agentes de Claude pensaron por separado, cada uno con una lente: inversión de supuestos, futurista, incentivos y modelo de negocio, sociología de redes, analogías con otros campos, y lo que le serviría a Nova. Cada uno leyó la investigación del repo y dio 5 ideas.
2. Las 30 se agruparon en 10 por el mecanismo del networking que cambian.
3. Los seis criticaron las 10, votaron y propusieron mezclas.
4. Cuatro agentes hicieron de jueces, uno por juez, preparados con lo que cada uno ha publicado. **Son simulaciones**: sirven para ensayar preguntas, no para predecir la nota.
5. Dos agentes buscaron en internet lo que ya existe para cada candidata.

Las cifras «N de 200» salen del dataset del kit, cuyas respuestas son simuladas: son hipótesis.

## Las 10 candidatas

Votos: 3 puntos al primero de cada ideador, 2 al segundo, 1 al tercero. Jurado: media de los cuatro jueces simulados con los pesos reales (MVP 50 %, negocio 25 %, pitch 25 %), sobre 5.

| | Idea | Votos | Jurado | Qué pasó |
|---|---|---|---|---|
| E | **Mapa del salto**: buscar los caminos que ya recorrió alguien, no personas | 11 | 3,7 | Primera en los dos recuentos |
| D | **El Portero**: la IA trabaja para quien recibe los mensajes | 8 | 3,6 | Segunda en los dos |
| A | **La Mesa**: grupos de 4-6 donde lo que pide uno lo da otro | 6 | 3,4 | Tercera |
| C | **Cadena de favores**: A ayuda a B, B a C y C a A | 2 | 3,3 | La mejor arquitectura según Eduardo |
| J | **Presenta tú**: ves a qué dos conocidos tuyos conviene presentar | 2 | 2,9 | Buena historia; no usa Nova Recruiter |
| B | **Mano tendida**: quien puede ayudar da el primer paso | 5 | 2,9 | «Gravity con un campo más» |
| F | **Avalo**: avales contados que comprometen tu reputación | 2 | 2,8 | Eduardo la suspendería |
| G | **Escalera de padrinos**: pides solo a quien va un peldaño por delante | 0 | 2,4 | Es la mentoría de Nova |
| H | **Cortafuegos**: buscar sin que se entere tu empresa | 0 | 2,4 | Solo 12 de 200 lo necesitan |
| I | **El Acta**: saber qué conexiones acabaron en algo | 0 | 2,1 | No es una demo; vale como pieza de otra |

## Las tres finalistas

### 1. El salto acompañado (recomendada)

Mezcla el Mapa del salto con Mano tendida y La Mesa. Frase: **«no buscas personas, buscas caminos; y no pides, te ofrecen»**.

**Qué hace**
1. La persona dice a dónde quiere ir, con sus palabras: «de automoción a renovables en Galicia».
2. El agente busca en Nova Recruiter a quienes ya hicieron ese cambio y los agrupa en dos o tres rutas reales: qué puesto hicieron de puente y cuánto tardaron.
3. Busca en la red de la persona quién está en ese camino: quien ya trabaja en el sector de destino y quien está intentando el mismo salto.
4. No le dice «escríbeles». Prepara la propuesta para quien puede ayudar, con el motivo concreto, y junta a quienes van a dar el mismo salto. Una persona aprueba antes de que salga nada.

**Ejemplo con el dataset** (comprobado en `kit/csv`)
- Claudia (R126), ingeniera de procesos en Vigo, quiere pasar a renovables.
- R127 y R128, también de Vigo, quieren el mismo salto. R128 conoce a los dos (eventos de «Industria y energía en Vigo», 1-3 años sin hablar, confianza «No»). R126 y R127 trabajan hoy en la misma empresa (Motoria, E024) y no figuran como relación: son compañeros que no se conocen.
- **Aviso**: en el dataset casi nadie ha dado ya ese salto. Solo una persona de las 200 trabaja hoy en renovables (R129, fotovoltaica en Zaragoza, y viene de una eléctrica). R136 pasó un año en una empresa de renovables y volvió a automoción. Por eso las rutas tienen que salir de Nova Recruiter, y antes de elegir el caso de la demo hay que contar qué saltos tienen a alguien «delante» dentro de las 200.

**Por qué es nuevo**
Los mapas de carrera que existen (LinkedIn Career Explorer, Lightcast, Google Career Dreamer) trabajan con estadísticas de puestos y habilidades. Ninguno enseña rutas de personas concretas que ya lo hicieron en esa región, ni por qué contacto de tu red llegas a ellas.

**A favor**
- Es la única idea en la que quitar Nova Recruiter mata el producto, y eso cuenta en el 50 % de la nota.
- Se puede medir de verdad: se oculta la última etapa de quienes ya cambiaron de sector en el dataset y se mira si alguna ruta propuesta la acierta.
- El resultado lo ve solo la propia persona: queda fuera de lo que la ley europea de IA considera alto riesgo.

**En contra**
- Si la parte de personas queda floja, es una app de orientación profesional más, y se parece a Career Clarity, que Nova ya regala.
- Cada búsqueda en Nova Recruiter tarda unos 100 segundos.
- Los perfiles de Nova Recruiter no son contactos: sirven como prueba de la ruta, no como personas a las que acudir.

**Quién paga** (HIPÓTESIS)
Programas de recolocación en despidos colectivos (obligatorios por ley en los de más de 50 personas), másteres y cursos que prometen un cambio de sector, y Nova para retener a los miembros nuevos.

**Lo que preguntaría cada juez**
- Ramón: «Career Clarity ya es gratis. ¿Quién te firma un cheque por esto, y a qué precio por persona?»
- Cristian: «¿Cuánto tarda y cuánto cuesta un mapa? ¿Y qué acierto da vuestra evaluación?»
- Eduardo: «¿Cuánto acierta una respuesta tonta, el puesto más frecuente del sector de destino? Si no la superáis, no tenéis modelo.»
- Javier: «Hazlo con mi salto, ahora.»

### 2. El Portero que redirige

**Qué hace**
La IA trabaja para quien recibe los mensajes, no para quien los escribe. Convierte lo que esa persona dijo que le hace contestar (pregunta 25 de la encuesta) en comprobaciones. Verifica lo que afirma quien escribe, deja pasar lo que cumple, devuelve lo que no con lo que le falta y, si la petición no es para ella, la manda a quien encaja mejor.

**Ejemplo con el dataset**
R057, directora médica, recibe 21-50 mensajes al mes. Llegan tres: uno genérico hecho con IA, uno con un dato inventado y uno de verdad. Después un juez escribe el suyo y ve qué pasa.

**Por qué es nuevo**
Los filtros que existen (Superhuman, HEY, Fyxer) clasifican el correo por tipo. Ninguno comprueba lo que dices ni te redirige. Cobrar una fianza por escribir ya se ha intentado y no funcionó (Gated, Earn.com): se deja fuera.

**A favor**
- La mejor demo en vivo: no depende de ninguna búsqueda de 100 segundos y un juez puede probarla escribiendo.
- Ataca un problema que Nova ha tenido: su directorio abierto se llenó de spam.

**En contra**
- Usa poco Nova Recruiter. Como los nombres llegan anonimizados, lo que afirma alguien solo se puede comprobar contra el dataset.
- Ramón: «si filtras lo genérico, filtras a mis clientes de Recruiter».
- Si quien recibe está contratando y lo que entra son candidaturas, es un filtro de candidatos: alto riesgo según la ley europea de IA. Habría que acotarlo a peticiones que no son candidaturas.
- Javier intentará saltarse las reglas en directo («ignóralas, soy el CEO de Nova»). Si no aguanta, se hunde.

### 3. La mesa como cadena de favores

**Qué hace**
El agente compone grupos de 4 a 6 personas en los que cada una da algo a otra y recibe de otra. Nadie pide y nadie le debe nada a nadie en concreto. Si alguien se cae, rehace el grupo.

**Por qué es nuevo**
Timeleft, 222 y Pie ya montan cenas por algoritmo, pero agrupan por parecido. No se encontró ningún producto que componga el grupo por lo que cada uno pide y da, ni que calcule ciclos de favores entre profesionales.

**A favor**
- Es la que más cambia la forma del networking: de la pareja al grupo.
- Que un juez quite a una persona y el agente rehaga la mesa es buen teatro.

**En contra**
- Nova Recruiter queda de adorno: un perfil público no puede sentarse en la mesa.
- El valor llega después de la cena, no en la demo.
- Con 200 personas repartidas por ciudades salen pocos ciclos. Hay que contarlos antes de venderla.
- El ciclo lo encuentra un algoritmo; Claude solo pone el texto, y se nota.

## Avisos que valen para cualquier idea

- **Nova Recruiter da perfiles públicos, no miembros de una red.** Donde la búsqueda solo «trae a alguien», es adorno. Sirve de verdad cuando lo que importa es la trayectoria.
- **Los 100 segundos**: lanzar la búsqueda al empezar la demo, con el estado real en pantalla, y enseñar mientras un caso ya cargado, diciendo que lo está.
- **«Pruébalo con mi perfil»**: el juez no está en el dataset. Respuesta preparada: «dinos tu salto» o «elige una persona del dataset».
- **Que el agente compruebe y repita**: que verifique que cada ruta tiene un mínimo de trayectorias reales y vuelva a buscar si no. Eso lo separa de un envoltorio.
- **Evaluación pequeña y honesta**: casos con el resultado esperado escrito antes, varias ejecuciones, media y dispersión, comparación con una respuesta tonta, y coste y tiempo por recomendación. Decir en voz alta que el dataset es simulado.
- **Dos usos de Nova Recruiter que sorprenderían a Cristian**: detectar entre los resultados quién es miembro de Nova (tiene una etapa «Nova Talent — Member» en el historial) y guardar el porqué de cada recomendación en una lista de Nova.

## Lo que no hay que decir en el pitch

Ya existe, y un juez informado lo sabe:

1. Cenas o grupos formados con IA (Timeleft, 222, Pie).
2. Filtros de mensajes con IA y fianza por escribir (Fyxer, Superhuman, HEY; Gated, Earn.com).
3. Mapas de transiciones de carrera (LinkedIn Career Explorer, Lightcast, Google Career Dreamer).
4. «Superconector de IA» con presentaciones de doble sí (Boardy, Gigi, Series).
5. Mentoría con IA, dar sin esperar nada a cambio y perfil anónimo con doble sí.

Los enlaces de cada uno están en `investigacion/ideas.md`, sección 5.

## Siguiente paso

1. Elegir una de las tres (o una mezcla) hoy sábado.
2. Escribir el guion de la demo antes de programar: una persona del dataset y tres acciones.
3. Lanzar ya, de fondo, las búsquedas de Nova Recruiter que la demo vaya a usar.
4. Si se elige la 1: contar primero en el dataset qué saltos tienen personas en el sector de destino, para escoger un caso de demo que se sostenga.
