# Propuesta de valor, aterrizada (12-dic)

El jurado de Karumi nos bajó a tierra: «un MCP que se conecta a todo y te dice a quién escribir» es demasiado amplio. Lo que vale es lo de debajo, el scraping y el enriquecimiento. Así que el producto pasa a ser eso, y lo demás (MCP, conectores) es el cómo.

## La frase

> **ReiNet te da la ficha completa de cualquier profesional: qué hace, qué busca, qué ofrece y qué escribirle. Cada dato con su fuente.**
> Para founders que contratan, venden y buscan socio sin tener equipo.

Título de slide (7 palabras): **Enriquecimiento de perfiles para founders sin equipo**.

## Para quién

**Primero, el founder de 1 a 10 personas**, sin recruiter ni comercial. Hace él cuatro trabajos:
- contratar a los primeros;
- vender a los primeros clientes;
- buscar socio o cofundador;
- hablar con inversores.

Los cuatro empiezan igual: una lista de nombres y la pregunta «¿a quién de estos escribo y qué le digo?». Esa pregunta es el producto.

Lo dijo Tony en la charla de Karumi: «Unless companies are one person, we are still alive». Nuestro usuario es esa persona sola.

**Después, el recruiter, como canal y no como pitch.** Nova encuentra al candidato y revela su email con créditos. Lo que le falta es qué está haciendo ahora esa persona, qué busca y cómo abrirle la conversación. ReiNet se lo da por MCP, que es como Nova ya trabaja con agentes. No competimos con Nova: nos enchufamos a ella.

## Qué entra y qué sale

**Entra:**
- un nombre, una URL (web, GitHub, perfil público) o una lista: un CSV, los asistentes de un evento de Luma o una shortlist de Nova;
- lo que buscas tú, en una frase. Si tienes Shakers o Nova conectados, sale de ahí sin escribirlo.

**Sale, por cada persona:**
- quién es y qué hace ahora;
- qué ofrece y qué busca, cuando lo publica;
- señales recientes: prensa, repos, charlas, eventos;
- el % de encaje con lo que buscas, con el motivo en una línea;
- el primer mensaje redactado, que envías tú;
- el enlace a la fuente de cada dato.

## En qué nos diferenciamos

| | Apollo, ContactOut, Lusha | Clay | ReiNet |
|---|---|---|---|
| Pensado para | equipos de ventas | equipos de growth que montan sus flujos | el founder solo |
| Lo que te da | cómo contactar (email, teléfono) | lo que montes con sus fuentes | por qué esa persona, por qué ahora y qué decirle |
| Esfuerzo | filtrar una base | montar la tabla | una frase |

Ellos te dicen cómo contactar. ReiNet te dice a quién y qué decirle. El email lo dejamos a quien ya lo vende (ContactOut es uno de los motores de Nova), y podemos integrarlo.

## «¿Esto no lo hace cualquiera con Firecrawl y un prompt?»

Es la pregunta que hará un ingeniero. La respuesta, en cuatro puntos:

1. **Identidad.** Decidir que este GitHub es de esta persona y no de otra con el mismo nombre es lo difícil. En la sala quitamos 2 GitHub dudosos. Preferimos un hueco a un dato falso.
2. **El encaje lo calcula código, no el modelo.** Es determinista, tiene tests y no gasta tokens. Claude solo redacta el mensaje. Eso escala en coste, y Karumi nos dijo justo que la conversación entre agentes pedirá modelos baratos.
3. **El encaje es tuyo.** Lo que buscas sale de lo que ya usas (Shakers, Nova, tu Claude). Una herramienta genérica no sabe qué buscas tú.
4. **Se puede vender en Europa.** Cada dato lleva su fuente y solo hay datos profesionales públicos: ni email personal, ni teléfono, ni dirección, y LinkedIn no se scrapea. Riesgo abierto: enriquecer perfiles públicos con fines comerciales sigue pidiendo base legal en el RGPD (interés legítimo) y avisar a la persona. Hay que tenerlo pensado antes de que lo pregunten.

## La prueba: la demo

Todo esto está hecho y en el PR:
- **47 personas del hackathon** (43 participantes y 4 jurados), enriquecidas desde la lista de BuilderBase con búsqueda abierta.
- **152 datos, cada uno con su fuente**: 41 personas con «ofrece» y 26 con «busca».
- **8 recomendaciones por persona**, con su % de encaje, el motivo y el primer mensaje. Ejemplo: a Héctor le sale Jorge con un 99 %, porque Héctor busca equipos que llevan IA a producción y Jorge hace justo eso.
- 5 perfiles casi vacíos no reciben recomendaciones; la app les dice qué completar.
- 41 tests en verde.

Lo que hemos hecho para esta sala es lo que haría un founder con su lista.

## Negocio (propuesta; se cierra hoy)

Los precios son propuesta del equipo, no un dato validado.

| Quién paga | Qué compra | Propuesta |
|---|---|---|
| Founder | fichas al mes, encaje con lo que busca y mensajes | gratis tu propia ficha; de pago, unos 29 €/mes por 200 fichas |
| Plataformas (Nova, Shakers, ATS) | la ficha por MCP o API, dentro de sus créditos | por ficha, con reparto de ingresos |
| Organizadores de eventos | la sala enriquecida de su evento, como la de esta demo | por evento |

Los eventos son también el canal de entrada: cada asistente que busca su nombre ve su ficha y, con ella, el producto.

## Qué sale del pitch

- El swipe tipo Tinder, «Rutas» y «Reactivar» con el dataset de Nova pasan al roadmap.
- «MCP que se conecta a todo» deja de ser la idea: es cómo llegamos a Nova, a Shakers y al Claude de cada uno.
- El lema se queda para el cierre: **MCP habla con MCP, agente con agente; al final, humano con humano.**

## Las 5 slides

1. **El problema.** Un founder con una lista de nombres y una pregunta: ¿a quién escribo y qué le digo?
2. **La ficha.** Captura de «Tu ficha» y de una recomendación con su motivo y su mensaje.
3. **Demo en vivo.** QR y «busca tu nombre»: 47 personas y 152 datos con su fuente.
4. **Por qué nosotros.** Identidad, encaje determinista, fuente en cada dato y los límites que nos ponemos.
5. **Negocio y canal.** Founders por suscripción, plataformas por MCP y eventos como canal.

## Vídeo de 1 minuto

- **0-10 s:** el founder y su lista. «¿A quién escribo?»
- **10-40 s:** la demo: busca un nombre, abre la ficha con sus fuentes y elige una recomendación con su mensaje.
- **40-55 s:** la diferencia: Apollo te da el email; ReiNet, a quién y qué decirle.
- **55-60 s:** el lema.

## Cambios a la demo para que cuente esta historia (hechos)

- En la portada, el contador «47 personas · 152 datos con su fuente», calculado de los datos.
- Un selector de objetivo (contratar, vender, socio, inversión) en la pestaña de recomendaciones. Cada objetivo suma hasta 3 puntos con su motivo y deja fuera a quien no lo cumple. Inversión sale vacía porque hoy nadie en la sala publica que invierte; con Aviato se llenaría (ver FUENTES_ENRIQUECIMIENTO.md).
- La pestaña «En la sala» pasa a llamarse «A quién escribir». El titular de la portada dice ahora «A quién escribir hoy, y qué decirle».
