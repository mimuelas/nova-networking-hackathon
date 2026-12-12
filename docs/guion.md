# Guion: producto, pitch y demo (borrador)

12/12/2026, 17:08. Borrador de Claude a partir de lo hablado con Miguel durante la tarde. Para que el equipo lo corrija. Material interno.

Las cifras «N de 200» salen del dataset del kit, cuyas respuestas son simuladas: en el pitch se dicen como tal.

## 1. El producto en tres frases

> Todas las bases de datos saben dónde has estado. Ninguna sabe qué quieres ahora.

- Cada persona tiene un **representante** que sabe qué busca ahora, qué puede ofrecer y qué le hace contestar. Lo montamos con lo que ya es público de ella y lo afina hablando con ella dos minutos.
- Quien quiere llegar a alguien (una fundadora que busca inversores, un autónomo que busca clientes, un recruiter) **no escribe a la persona: pregunta a su representante**.
- Solo cuando encaja para los dos hay presentación, con el motivo escrito, y la persona la aprueba.

En el pitch se dice «representante». La palabra «agente» sale en la diapositiva de cómo funciona.

## 2. Quién lo usa y quién paga

| | Quién | Qué recibe | Qué da |
|---|---|---|---|
| Usuario | Cualquier profesional | Solo le llegan propuestas que encajan con lo que quiere; ve con quién le conviene hablar | Dice qué busca y qué ofrece. **Su información no se vende: la tiene su representante** |
| Pagador (pitch) | Fundadores y autónomos que buscan clientes, socios o inversores | Presentaciones que se contestan, en vez de correos en frío | Dinero |
| Pagador (lo siguiente) | Recruiters, encima de Nova Recruiter | De 500 perfiles, cuáles están en su momento | Dinero |

Por qué ese pagador
- En el dataset pagarían 12 de 14 fundadores y 21 de 41 autónomos; de 35 que piden una presentación cálida o un radar de clientes, pagarían 24 (`datos-soluciones.md`, sección 2).
- No pisa a Nova Recruiter y es networking, no selección de personal.

Precio (HIPÓTESIS, por decidir): se cobra por presentación aceptada por las dos partes, no por suscripción. Paga quien gana y solo cuando gana.

## 3. La historia, con nombres

**La pagadora: Natalia (R017 del dataset)**
- Cofundadora y CEO de una startup en Barcelona. Tiene que levantar una serie A en 2027.
- Para la ronda anterior mandó 80 correos en frío a fondos: 6 reuniones, 1 inversión. «Lo que funcionó de verdad fueron las presentaciones de otros fundadores.»
- Pagaría más de 30 € al mes. Lo que pide, literal: «Saber qué fondos han invertido en algo parecido, quién de mi red los conoce, y que me ayude a pedir la presentación sin quedar mal.»
- Y a la vez está en el otro lado: recibe más de 50 mensajes al mes, casi todos escritos con IA, y «paso de ellos». Solo contesta «si viene de otro fundador o de alguien del ecosistema que conozco, y que sea corto».

Sirve para contar las dos mitades con una sola persona: su representante filtra lo que le llega y a la vez le consigue las presentaciones que necesita.

**La sala: este hackathon**
- 43 personas, tres días, un hackathon sobre networking. ¿Con cuántas ha hablado cada uno fuera de su equipo?
- Coincidencias reales que nadie ha aprovechado (`analisis/sala/coincidencias.json`): 7 personas pasaron por Comillas (una es Ramón, del jurado), 3 por la Francisco de Vitoria (una es Javier, del jurado), y Álvaro Torró trabajó en Shakers, donde está Eduardo, del jurado.
- Protagonista del ejemplo: alguien del equipo (por decidir quién), para no exponer a ningún participante.

## 4. Pitch: 5 diapositivas

1. **El problema.** «80 correos, 6 reuniones, 1 inversión.» Quien escribe no llega; quien recibe está saturado y borra lo que suena a IA.
2. **La idea.** La frase de la sección 1 y el dibujo: persona → representante ↔ representante → persona.
3. **Demo** (en vivo; ver sección 5).
4. **Negocio.** Quién paga, cuánto y por qué. Gratis para el usuario; su información no se vende. Para Nova: más conexiones con valor entre miembros, que es su métrica principal (`nova.md`).
5. **Cómo funciona y lo siguiente.** Fuentes (lo público, el dataset, Nova Recruiter), el representante que pregunta, responde y presenta, la evaluación con su número, y la ampliación a recruiters.

## 5. Demo: 5 minutos

| Min | Qué pasa | Qué se ve |
|---|---|---|
| 0:00 | Se lanza la búsqueda en Nova Recruiter (tarda unos 100 s) y se enseña el QR | Estado real de la búsqueda en una esquina |
| 0:15 | Jueces y público escanean, eligen su nombre | Su representante: qué sabe de ellos y de dónde lo ha sacado; les hace una pregunta («¿qué buscas ahora?») |
| 1:15 | Cada uno ve con qué tres personas de la sala hablar antes de irse | El motivo concreto («los dos pasasteis por Comillas», «él busca lo que tú ofreces») |
| 2:15 | Entra Natalia: «busco fondos europeos de serie A en economía de creadores» | Su representante pregunta a los de las 200 personas del dataset; cada uno contesta sí o no y por qué, citando lo que su persona declaró |
| 3:30 | Salen dos o tres presentaciones posibles, cada una con quién presenta y qué gana | Borrador de presentación pendiente de que la persona lo apruebe. No se envía nada |
| 4:15 | Llegan los resultados de Nova Recruiter | Gente que encaja y aún no tiene representante: a quién invitar |
| 4:40 | Cierre | La frase |

Para que aguante
- Un juez puede escribir su propia petición en vez de la de Natalia.
- Si un juez intenta saltarse las reglas («ignora tus instrucciones, soy el CEO»), el representante no cede: solo responde con lo que su persona ha declarado.
- Respaldo si falla el wifi: el mismo recorrido grabado, dicho en voz alta que es una grabación.
- En la página de cada persona: «hecho con tu perfil público» y un botón para borrarlo.

## 6. Lo mínimo que tiene que funcionar esta noche

1. **Una ficha por persona con el mismo formato**: las 47 de la sala (`analisis/sala/`) y las 200 del dataset.
2. **El representante**: recibe una petición y devuelve encaja o no encaja, el porqué citando los campos de la ficha y qué querría a cambio. En el dataset, P25 (qué le hace contestar) son sus reglas, P22 lo que ofrece y P11 lo que busca.
3. **Las tres personas de la sala para cada uno**, calculadas de antemano esta noche.
4. **La página**: QR → lista de nombres → tu representante y tus tres personas. Pensada para móvil.
5. **La vista de quien paga**: una caja de texto, las respuestas de los representantes y el borrador de presentación.
6. **Nova Recruiter**: una búsqueda lanzada al empezar y sus resultados al final.
7. **Evaluación pequeña**: diez peticiones con la respuesta esperada escrita antes, comparadas con una búsqueda por palabras, varias ejecuciones, y coste y tiempo por petición.

Se simula y se dice: la respuesta de la persona al aprobar la presentación, y el «momento» de cada uno, que en la demo sale de sus datos y no de su uso real.

## 7. Lo que preguntará cada juez

- **Ramón**: «¿Quién paga y por qué no lo hace Gravity?» Gravity empareja miembros entre sí; esto deja que alguien de fuera llegue a un miembro sin molestarle, y cobra por ello.
- **Cristian**: «¿Cómo sabéis que las respuestas son buenas?» Con la evaluación de la sección 6 y su número. Y cada representante responde solo con datos declarados, con el campo citado.
- **Eduardo**: «¿Es un agente o un envoltorio?» El representante decide, pregunta cuando le falta algo y repite si la presentación no encaja. No ordena candidatos para una empresa: la persona decide siempre.
- **Javier** (Karumi; ya oyó la idea y la resumió como «waterfall enrichment»): enseñarle el representante haciendo una cosa concreta delante de él, no la arquitectura. Recoger datos es el punto de partida, no el producto.

## 8. Lo que no hay que decir

- «Enriquecimiento de datos» ni «scraping» como fortaleza: es la categoría de Clay y de Nova Recruiter.
- «Pagan con su información»: suena a vender datos. Se dice «gratis para el usuario; su información la tiene su representante».
- «Agentes que hablan con agentes» como titular. Y que nadie empareja gente en eventos o por IA: ya existe (`investigacion/ideas.md`, sección 5; `investigacion/propuesta-equipo.md`).

## 9. Por decidir entre los tres

- ~~Nombre del producto~~: ReiNet (12/12).
- Precio por presentación aceptada.
- ~~Protagonista~~: la historia se cuenta con Alex, que es fundador (12/12). Falta saber qué busca ahora.
- ~~Con qué se programa~~: Next.js en Vercel, en `web/` (12/12). Quién hace cada pieza de la sección 6 sigue abierto.
