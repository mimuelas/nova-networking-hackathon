# Guion: producto, pitch y demo (borrador)

12/12/2026, 17:08; rehecho el 13/12 de madrugada alrededor del caso de Alex (repaso con Miguel). Material interno. La versión en inglés que se dice en el escenario es `reinet/docs/PITCH_EN.md`; dos versiones del deck para que el equipo elija: `docs/pitch/deck-alex-cto.pdf` (el agente como historia) y `docs/pitch/deck-b.pdf` (el waterfall enrichment como titular, en inglés en `reinet/docs/PITCH_EN_B.md`).

Las cifras «N de 200» salen del dataset del kit, cuyas respuestas son simuladas: en el pitch se dicen como tal.

## 1. El producto en tres frases

> Todas las bases de datos saben dónde has estado. Ninguna sabe qué quieres ahora.

- Cada persona tiene un **agente** encima de las redes que ya usa, que sabe qué busca ahora y qué ofrece. Quien aún no está en ReiNet tiene un **agente provisional** con sus datos públicos, marcado como tal.
- Quien quiere llegar a alguien **no escribe a desconocidos: su agente pregunta a los agentes de los demás**, en paralelo, y se queda con los pocos que encajan y cuyo agente dice sí.
- Solo con **doble sí** (la otra persona acepta) sale el botón a su canal preferido. ReiNet nunca envía nada solo.

## 2. El caso: Alex busca CTO

- Alex es fundador y necesita un CTO que encaje y quiera entrar. Hoy: buscar en LinkedIn, escribir a desconocidos y esperar. La persona que encaja puede estar en esta sala y ninguno de los dos lo sabe. Y al otro lado, buzones llenos de mensajes hechos con IA que nadie contesta.
- Le pide a su agente: «Un CTO con experiencia en producto e IA que quiera equity, en Madrid».
- Su agente busca en **la app** (todos los que están en ReiNet, incluidos los que escanean el QR durante el pitch) y **fuera** (listas de Nova y la web pública). Pregunta a sus agentes en paralelo, descarta con motivo y deja unos pocos finalistas.
- Que los finalistas sean de la sala o de fuera depende solo de quién encaje: no se promete que salga alguien de la sala.
- Alex desliza y hace match; si la otra persona acepta, doble sí y botón a su canal (LinkedIn, correo, WhatsApp, teléfono).
- En el deck solo se nombra a Alex y al equipo; los nombres reales de la sala salen en directo en la app, cuando cada uno la usa.

## 3. Quién paga y por qué

- **Paga quien busca y saca dinero de la conexión**: fundadores y autónomos que contratan, venden o buscan socio. **Gratis para quien es buscado**: su agente filtra lo que le llega.
- 29 € por conexión aceptada (doble sí); paquetes de 5 por 119 € y 25 por 490 € (`modelo-negocio.md`). Paga quien gana y solo cuando gana.
- Dato del kit, simulado y dicho así: pagarían 12 de 14 fundadores y 21 de 41 autónomos (`datos-soluciones.md`, sección 2).
- Métrica de calidad: **% de dobles síes que acepta la otra persona**. Nunca «los mejores candidatos»: «encajan y su agente dice sí».
- Por qué ahora: los mensajes en frío hechos con IA saturan los buzones, y los agentes ya pueden hablar con agentes (MCP).

## 4. Pitch, versión A: 5 diapositivas (`docs/pitch/deck-alex-cto.pdf`)

1. **Problema**: «Alex needs a CTO.»
2. **Usuarios**: dos lados, un agente cada uno; quién paga y quién no.
3. **Producto, con el QR**: la petición de Alex, búsqueda en la app y fuera, embudo (ejemplo: «24 agents asked · 19 out · 5 finalists»), doble sí y botón al canal. Agentes provisionales, marcados.
4. **Negocio**: 29 € por conexión aceptada, la métrica de calidad, por qué ahora.
5. **Siguientes pasos, con el QR otra vez**: Nova como fuente de fuera, avisos en tu herramienta (Telegram hoy), medir la aceptación real empezando por esta sala. Frase de cierre.

## 4 bis. Pitch, versión B: el waterfall enrichment como titular (`docs/pitch/deck-b.pdf`)

Pedida por Miguel el 13/12 para que el equipo elija. El mismo caso de Alex y el mismo negocio; cambia lo que se pone delante.

1. **Problema**: «LinkedIn le dice a Alex dónde ha estado la gente», no quién quiere entrar ahora. Las herramientas de enriquecimiento dicen cómo llegar a alguien; nadie dice a quién y por qué ahora.
2. **Usuarios**: fundadores sin equipo (pagan); quien es buscado ve lo que se ha leído de él, con su fuente, lo corrige y decide quién pasa.
3. **Producto, con el QR**: «Waterfall enrichment, en directo, para cualquiera»: eliges tu perfil (nunca se coge a un homónimo), cascada de LinkedIn y publicaciones y menciones en la web, segunda lectura en segundo plano; **6,5-8,5 s y unos 0,02 $ por persona**, medido (`estado-actual.md`, 13/12 01:05); encima, el agente de Alex pregunta a los agentes de quienes encajan y doble sí.
4. **Negocio**: leer un perfil cuesta céntimos y se cobra 29 € cuando dicen que sí.
5. **Siguientes pasos, con el QR**: Nova como fuente de fuera, consentimiento o API oficial a escala (los términos de LinkedIn no permiten la lectura automática) y medir la aceptación.

A favor: es lo que Javier ya entendió («waterfall enrichment») y enseña la profundidad técnica (MVP, 50 %). En contra: compite de frente con Clay, Apollo y Nova Recruiter, y la §8 desaconseja venderlo como fortaleza; por eso la versión A lo deja como motor (nota de la diapositiva 3, frase en el minuto 0:45).

## 4 ter. Versiones por ejemplo (todas como historia; lo técnico, en la demo)

Pedidas por Miguel el 13/12: el mismo deck con un ejemplo distinto, para elegir según el jurado. Se generan con `python -I docs/pitch/build_decks.py` (textos en ese script; marca en `deck.css`).

- **Dolor, en todas** (diapositiva 1): en la encuesta del kit, 91 de 200 reciben a menudo mensajes hechos con IA y unos 79 de 200 los ignoran o borran (`investigacion/datos-soluciones.md`; respuestas simuladas, dicho en la nota).
- **Cierre, en todas** (diapositiva 5): «Don't write to strangers. Ask their agent.» y la cifra que medimos desde hoy, el % de dobles síes que acepta la otra persona. Aún no hay un porcentaje real: no se dice ninguno.

| Versión | Archivo | Ejemplo | Quién paga |
|---|---|---|---|
| Alex busca CTO | `docs/pitch/deck-alex-cto.pdf` | Fundador; los que encajan pueden estar en la sala | Fundadores y autónomos (12 de 14 y 21 de 41 en el kit) |
| Karumi busca un Forward Deployed Engineer | `docs/pitch/deck-karumi-fde.pdf` | Karumi (YC F25, la empresa de Javier, del jurado) busca un ingeniero que trabaje con clientes; fuera, la lista de Nova «ReiNet · Forward Deployed Engineers Spain» (búsqueda 4453, lista 1115, hecha por `hackathon · nova y dos modos` el 13/12): 500 perfiles en España, 204 con «Forward Deployed» en el puesto, 221 en Madrid; anonimizados en el entorno de pruebas, por eso el deck no nombra a nadie. Embudo medido en producción: 30 agentes y 5 finalistas en unos 30 s | Startups que contratan (18 de 32 de los que contratan, en el kit) |
| Marta busca su primer cliente grande | `docs/pitch/deck-freelance-cliente.pdf` | Diseñadora freelance (ejemplo inventado, dicho así); fuera, la web pública y anuncios de contratación | Autónomos y fundadores |

Ojo con Karumi: Javier está en el jurado. Va a mirar si lo que decimos de Karumi es verdad; solo lo público (YC F25, agentes de IA para demos de venta) y nada de su proceso de contratación real.

## 5. Demo: 5 minutos en total, en directo

| Min | Qué pasa |
|---|---|
| 0:00 | Diapositivas 1 y 2 |
| 0:45 | Diapositiva 3 con el QR: la sala escanea y se busca por su nombre; cada uno ve lo que su agente ha entendido de él, con la fuente de cada dato |
| 1:30 | Alex escribe su petición en la app, en directo |
| 2:15 | El embudo con el recuento real: agentes consultados, descartados, finalistas |
| 3:15 | Tarjeta de finalista: por qué, qué le interesaría. Match → doble sí → botón a su canal |
| 4:00 | Diapositivas 4 y 5, frase de cierre |

Para que aguante
- Precargar al jurado antes de subir: cada escaneo del QR lee un perfil nuevo con el plan gratuito de los scrapers (riesgo de ~230 fichas nuevas, `repaso` del 13/12). Probar la carga antes.
- Respaldo: el vídeo de 1 minuto, diciendo en voz alta que es una grabación.

## 6. Nova, sin prometer de más

Según `hackathon · nova y dos modos` (13/12, provisional): la API pública de Nova no busca perfiles; da listas, candidatos y ofertas. El agente de búsqueda de Nova llena listas (CTO, fundadores…) y la ronda de ReiNet las lee en directo por la API; Google queda de respaldo. En el entorno de pruebas los perfiles llegan anonimizados. **No decir**: «Nova busca en directo entre 800 M de perfiles desde ReiNet», perfiles completos de Nova ni contacto a través de Nova. Si no llega a producción antes de las 15:30, quitar «Nova lists» de la diapositiva 3 y dejarlo solo en «siguientes pasos».

## 7. Lo que preguntará cada juez

- **Ramón**: «¿Quién paga y por qué no lo hace Gravity?» Gravity empareja miembros entre sí; esto deja que alguien de fuera llegue a un miembro sin molestarle, y cobra solo cuando ese miembro dice sí.
- **Cristian**: «¿Cómo sabéis que los emparejamientos son buenos?» Con el % de dobles síes aceptados. El encaje lo calcula el código (determinista, con tests); Claude solo redacta y responde como agente.
- **Eduardo**: «¿Es un agente o un envoltorio?» El agente busca, pregunta a otros agentes en paralelo, descarta con motivo y deja finalistas; la persona decide siempre.
- **Javier** (Karumi; resumió la idea como «waterfall enrichment»): enseñarle el agente haciendo una cosa concreta delante de él, no la arquitectura.

## 8. Lo que no hay que decir

- «Los mejores candidatos»: se dice «encajan y su agente dice sí».
- «Enriquecimiento de datos» ni «scraping» como fortaleza: es la categoría de Clay y de Nova Recruiter.
- «Pagan con su información»: suena a vender datos. Se dice «gratis para quien es buscado».
- Que los agentes de los demás son la persona: hasta que entra en ReiNet, su agente es provisional y responde con su perfil público.
