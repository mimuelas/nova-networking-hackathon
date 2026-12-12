# El modelo de negocio de ReiNet (propuesta)

12/12/2026, 21:20. El modelo que Claude considera mejor, contado de corrido, para que el equipo lo corrija. Al final, los otros modelos que se podrían haber montado. Material interno.

- El análisis completo, con las comparaciones y las fuentes de cada cifra, está en `negocio.md`. Aquí solo va lo necesario para entender la propuesta.
- Encaja con el diseño de la app de `arquitectura.html`: cada persona habla solo con su agente, y los agentes hablan entre sí.
- Todos los precios son HIPÓTESIS: no se han probado con nadie. Las cifras «N de 200» salen del dataset del kit, cuyas respuestas son simuladas.

## En una frase

**Tener agente es gratis. Paga quien saca dinero de la conexión, y solo cuando la otra persona dice que sí.**

## Cómo funciona, con tres personas

**Natalia busca inversores (paga)**
1. Le dice a su agente: «busco fondos europeos de serie A». Preguntar no cuesta nada.
2. Su agente habla con los agentes de los inversores. Cada uno contesta sí o no, con el motivo, según lo que su persona busca ahora.
3. Tres dicen que encaja. A cada inversor le llega la propuesta por su agente, con lo que gana él. Dos la aprueban.
4. Natalia paga dos créditos: 58 €. Por el que dijo que no, nada.
5. Antes mandó 80 correos en frío para conseguir 6 reuniones (`guion.md`, sección 3).

**Una recruiter busca una ingeniera (paga)**
1. Describe el puesto a su agente. Este habla con los agentes de la gente que encaja.
2. Le llegan de golpe las personas a las que les interesa ahora, cada una con el porqué.
3. Paga un crédito por cada persona que acepta hablar con ella.
4. La diferencia con lo que ya conoce: en Nova Recruiter un crédito es un candidato contactado (`nova.md`, planes). Aquí es un candidato que ha dicho que sí.

**Un ingeniero busca cambiar de trabajo (no paga)**
1. Su agente habla con los de quienes contratan y con los de gente que ya trabaja donde él quiere ir.
2. Si alguien le elige, se cuadra la llamada. Si no, su agente le cuenta por qué y dónde encaja más.
3. No paga nunca. Paga quien contrata.

## Quién paga y quién no

La regla es una sola: **paga el lado que saca dinero de la conexión.**

| Quién | Qué busca | Paga |
|---|---|---|
| Fundadores | Inversores, clientes, socios | Sí, por conexión aceptada |
| Autónomos y freelances | Clientes | Sí, por conexión aceptada |
| Quien contrata y recruiters | Candidatos a los que les interese ahora | Sí, por conexión aceptada |
| Quien busca trabajo | Una oferta, alguien de dentro | No |
| Quien busca consejo o gente de su oficio | Un mentor, pares | No |
| Quien solo recibe | Que le filtren lo que le llega | No |

Por qué la regla es esa
- Coincide con quién pagaría según el dataset: 12 de 14 fundadores, 21 de 41 autónomos y 18 de 32 de los que contratan. En paro, 0 de 7; juniors, 1 de 32 pagaría 10 € o más (`datos-soluciones.md`, sección 2).
- Sirve para todos los tipos de usuario sin tener que explicar un precio para cada uno.
- Cobrar a quien busca trabajo, además de no funcionar, puede no ser legal en España para quien intermedia en empleo. HIPÓTESIS: hay que comprobarlo.

## Qué se cobra y cuánto

- **La unidad es el crédito**: una conexión que las dos personas han aceptado.
- **Precio**: 29 € el crédito. Paquetes: 5 por 119 € y 25 por 490 €, para quien busca a menudo (recruiters, comerciales).
- **Gratis siempre**: tener agente, que te filtre lo que te llega, preguntar a los agentes de otros y recibir un no.
- **Si la otra persona acepta y luego no contesta en 14 días**, el crédito se devuelve.
- **Quien recibe no cobra dinero.** Lo que gana va escrito en la propuesta. Si cobrara, su atención estaría en venta.
- **Las peticiones que no son de negocio** (buscar trabajo, consejo, pares) son gratis, con un tope al mes para que no se dispare el coste.

De dónde sale el 29
- Una agencia cobra entre 150 y 400 $ por conseguir una reunión en frío (cifra de vendedores, sin confirmar en su página; `negocio.md`, fuente F2).
- La mayoría de quienes pagarían en el dataset dicen entre 10 y 30 € al mes.
- 29 € es la décima parte de lo primero y está dentro de lo segundo.

## Por qué este modelo

1. **Paga quien gana y solo cuando gana.** Es lo contrario de lo que les quema hoy: pagar por mandar mensajes que nadie contesta.
2. **El dinero no compra un sí.** El agente de quien recibe contesta lo mismo pague quien pague. Por eso no es un buzón de pago ni publicidad.
3. **Vale para todos los tipos de usuario** con una sola regla y una sola unidad.
4. **Se entiende en una frase**, que es lo que cabe en la diapositiva de negocio.
5. **Nova ya vende así.** Sus dos jueces conocen los créditos de Nova Recruiter; solo cambia qué cuenta como crédito.
6. **Deja ver si funciona.** Cada crédito gastado es una conexión que las dos partes han querido, y se puede contar.

## Las cuentas

Lo que cuesta
- Una petición en el prototipo: entre 0,21 y 0,23 $ con Claude Opus 5.5, a precio de lista y sin descontar la caché. Medido el 12/12 (`negocio.md`, sección 8).
- Con tres peticiones por conexión aceptada (HIPÓTESIS), el modelo cuesta menos de 1 € por crédito.

Lo que queda de un crédito de 29 €
- Menos de 1 € de modelo.
- 5,80 € para la comunidad que trajo a esa persona, si la hay (sección siguiente).
- Quedan unos 22 €, antes de la comisión de la pasarela de pago y de impuestos.

Un año (HIPÓTESIS, para ver el tamaño y no para prometerlo)
- 10.000 personas con agente; 500 de ellas buscan algo de negocio y consiguen 6 conexiones cada una.
- 3.000 créditos a 29 €: 87.000 €.
- El primer año sirve para comprobar que alguien paga y repite, no para ingresar.

## Cómo se consigue a la gente

Sin gente con agente no hay nada que vender. No se sale a buscarla de una en una: se entra por quien ya la tiene reunida.

1. **Eventos y comunidades son la puerta.** El organizador trae la lista; cada asistente encuentra su agente montado con lo público y lo corrige en dos minutos.
2. **Para la comunidad es gratis y además cobra.** Se lleva el 20 % de cada crédito que alguien gasta en llegar a uno de sus miembros. Así tiene un motivo para traer a su gente, y abre su red sin abrir su directorio.
3. **Después, licencia para quien lo quiere solo puertas adentro.** Un evento o una empresa que solo quiere que su gente se encuentre entre sí, sin peticiones de fuera, no genera créditos: paga una cuota. Orientativo: 3 € por asistente, o desde 6.000 € al año.
4. **Nova Recruiter para lo que falta.** Si nadie con agente encaja, se busca fuera y se sabe a quién invitar.

## Qué gana Nova

- **Su métrica principal**, que desde 2026 es el número y el valor de las conexiones entre miembros (`nova.md`, hitos): cada crédito es una.
- **Dinero sin spam**: el 20 % de lo que alguien paga por llegar a un miembro suyo, sin que nadie le escriba en frío. Cerraron su directorio abierto justo por eso.
- **Recruiter con más respuesta**: los candidatos pasivos contestan a menos del 10 % de los mensajes (`nova.md`). Saber a quién le interesa ahora ahorra créditos y mensajes.

## Qué puede salir mal

| Riesgo | Qué se hace |
|---|---|
| No hay bastante gente con agente | Entrar solo por eventos y comunidades hasta que haya suficiente en un mismo círculo |
| Cobrar por cada sí empuja a que haya síes de más | El sí lo da la persona, no la plataforma; se devuelve el crédito si no contesta; se mide cuántas acaban en conversación |
| Los ingresos van a rachas | Paquetes de créditos y, más adelante, la licencia |
| El caso de recruiters y candidatos ya lo hace Jack & Jill, y ordenar candidatos es alto riesgo en la ley europea de IA (`propuesta-equipo.md`) | El modelo no depende de ese caso; la respuesta va a la persona y decide ella |
| Montar un agente con datos públicos sin permiso | El agente solo se activa cuando la persona entra; botón de borrar. HIPÓTESIS: hay que revisarlo con un abogado |

## Qué hay que comprobar primero

1. Que quien recibe activa su agente: en un evento, que al menos 4 de cada 10 asistentes lo corrijan.
2. Que una conexión aceptada acaba en conversación: al menos 1 de cada 3, frente a 1 de cada 8 en frío en el dataset.
3. Que alguien paga 29 € y repite.
4. Qué tipo de usuario paga antes: fundadores, autónomos o quien contrata.

## Cómo se dice en el pitch

> Tener agente es gratis. Paga quien saca dinero de la conexión, y solo cuando la otra persona dice que sí: 29 € por conexión aceptada. La comunidad que trae a la gente se lleva una parte. En Nova Recruiter un crédito es un candidato contactado; aquí es alguien que ha dicho que sí.

## Otros modelos que se podrían haber montado

Detalle, ejemplos y comparación con números en `negocio.md`, secciones 4 a 7.

**Suscripción de quien busca**
- Qué es: una cuota al mes por preguntar sin límite, con conexiones incluidas. Orientativo: 39 € al mes, o 99 € por puesto en equipos de ventas o de selección.
- A favor: ingreso previsible; es lo que ya pagan por Sales Navigator o por Nova Recruiter.
- Por qué no: se paga aunque no se consiga nada, y muchos lo necesitan a rachas. Puede ser el segundo paso para equipos que gastan muchos créditos.

**Gratis con límite, de pago sin él**
- Qué es: todos tienen tres peticiones al mes gratis; quien quiere más paga unos 12 € al mes.
- A favor: no hay que distinguir tipos de usuario.
- Por qué no: es LinkedIn Premium con otro nombre, acaba cobrando a quien busca trabajo y en el dataset 100 de 200 no pagarían nada.

**Solo licencia a eventos y comunidades**
- Qué es: paga quien organiza y dentro todo es gratis.
- A favor: el cliente trae a la gente y firma por un año.
- Por qué no como único ingreso: venta lenta, y deja fuera a quien más paga, que es quien busca inversores, clientes o candidatos. En la propuesta queda como segunda línea.

**Comisión por resultado**
- Qué es: todo gratis hasta que se cierra una contratación, un cliente o una inversión. Orientativo: 1.500 € por contratación o el 10 % de la primera factura.
- A favor: mucho dinero por operación y nadie paga sin resultado.
- Por qué no: es difícil comprobar que el resultado salió de aquí, se cobra meses después y en empleo ya lo hace Jack & Jill.

**Pago por mensaje**
- Qué es: pagas por escribir a alguien, como en MyPublicInbox.
- A favor: sencillo.
- Por qué no: cobra por molestar, no por encajar. Es lo contrario de lo que promete el agente.

**Que cobre quien recibe**
- Qué es: cada persona pone precio a su atención y la plataforma se queda una parte.
- A favor: da un motivo para activar el agente.
- Por qué no: su atención se pone en venta y la respuesta del agente deja de ser creíble.

**Publicidad o venta de datos**
- Qué es: gratis para todos; se cobra a anunciantes o a quien quiera los perfiles.
- Por qué no: rompe la promesa de que la información de cada persona solo la tiene su agente.

Variantes dentro de la propuesta que siguen abiertas
- La comunidad: en vez de llevarse el 20 %, puede ser solo el canal (ni paga ni cobra) o comprar créditos para sus miembros.
- El precio: un solo número, dos (29 € para clientes y socios, 99 € para inversores) o no decir cifra en el pitch.
