# Nova Hackathon · brief del equipo: qué es, cómo se gana y qué construimos

Documento de trabajo para el brainstorming del viernes 11 de diciembre por la noche. Cada cifra dice de dónde sale. Los detalles están en la misma carpeta:
- `00_HECHOS_DEL_RETO.md`: reglas, entrega, calendario y qué hace la API de Nova.
- `analisis_dataset.md` y `cifras_clave.json`: el dataset a fondo.
- `jurado_y_organizadores.md`: quién nos puntúa, con la URL de cada dato.
- `repos_ganador_talky.md`: qué hizo el equipo que ganó en Talky.

## 1. El reto en cinco líneas

1. **Qué piden:** una solución con IA que ayude a la gente a conectar profesionalmente. Se entrega el domingo 13 a las 15:30.
2. **Qué entregamos:** repo con README, un deck de 5 slides en PDF, un vídeo de 1 minuto y el apartado opcional «cómo lo construimos con Claude Code» (lo rellenamos).
3. **Cómo puntúa** (cada criterio de 1 a 5):
   - **50 % MVP:** funciona en vivo, tiene profundidad técnica, usa bien Claude y hace un **uso real del dataset y de la API de Nova**.
   - **25 % negocio:** problema y usuario claros, quién paga y por qué, por qué ahora.
   - **25 % pitch:** historia clara, demo en vivo (el vídeo no cuenta) y dentro de tiempo.
4. **Formato:** 5 minutos de demo y 3 de preguntas. Premios: 1.000 €, 500 € y un año de Nova.
5. **Somos unos 50:** 11 equipos y 42 personas inscritas en BuilderBase el viernes por la noche.

**Bloqueos que hay que quitar esta noche:**
- No estamos en ningún equipo en BuilderBase, y sin un equipo de 2 a 4 no se puede entregar.
- Nadie tiene todavía cuenta en Nova Recruiter (staging, tarjeta de test de Stripe). Sin ella perdemos parte del 50 %.

## 2. Quién nos puntúa y qué premia

| Jurado | Quién es | Qué valora (sale de lo que publica) |
|---|---|---|
| **Ramón Rodrigáñez** | CEO y cofundador de Nova. Ex BCG. Lleva el negocio B2B | Mérito, «the right people in the right place at the right time», negocio real. En octubre dio una clase exprés de negociación para agentes |
| **Cristian García** | CPO de Nova. Creó el curso gratuito «Become an AI Recruiter» con Claude Code, skills y el MCP de Nova; dicen que lo pidieron 1.792 recruiters en un día | Sistemas que se usan el lunes, un flujo corto bien hecho, ver el MCP de Nova usado con sus herramientas por su nombre |
| **Javier Sánchez Vadillo** | Founding AI Engineer en Karumi (YC F25), agentes que hacen demos en directo. Antes evaluaba salidas de LLM en Mercor | Demo sobre producto real con datos de muestra, guardas, latencia baja y respuestas técnicas sin humo |
| **Eduardo García-Garzón** | Head of AI en Shakers y embajador de Claude Community Madrid (identidad FIRM: el PDF solo da el nombre). Doctor en psicometría; montó un ranker de talento explicable y auditable | Por qué se empareja a cada persona, que el humano decida al final y validación independiente: un LLM juzgando a otro LLM no le basta |

**Lo que ya se premió en esta misma casa.** En el hackathon de Claude de octubre en Nova House, el equipo que ganó el torneo en el marcador quedó segundo. El primer puesto fue para «Cerebro», por demo y relato: la IA propone, el código decide, guardas en código, un dashboard para que el humano supervise y replay de cada partida.

**Siete reglas para este jurado:**
1. Demo en vivo que no falle, con plan B y lo pesado precalculado para que no haya esperas.
2. La IA propone, el código decide y el humano aprueba. Que se vea en pantalla: reglas en código y un botón de aprobar.
3. El dataset y el MCP de Nova usados a la vista, nombrando las herramientas (`search_create`, `search_results`).
4. Medir el valor de las conexiones y no el volumen: el North Star de Nova es el número y el valor de las conexiones por miembro.
5. Explicar cada emparejamiento con motivos legibles.
6. «Quién paga» con el modelo de Nova: el miembro paga una vez; lo recurrente son las empresas (Nova Recruiter por créditos).
7. Datos de ejemplo y una línea de RGPD y ley europea de IA (emparejar personas para empleo es de alto riesgo).

**Dudas abiertas sobre el jurado:**
- Nova anunció que la charla de Karumi la daba Toni López (CTO). Hay que comprobar en sala quién la da.
- La divisa de la ronda de Nova cambia según la fuente: no la usamos.

## 3. Lo que dicen los datos (verificado contra el JSON)

Las respuestas son simuladas a partir de trayectorias reales. Sirven para encontrar el problema y montar la demo; en el pitch se presentan como hipótesis.

| Hallazgo | Cifra | Fuente |
|---|---|---|
| La gente está descontenta con su red | 100 de 200 dan un 1 o un 2 sobre 5; nadie da un 5 | P14 |
| El canal que más se usa es el que menos sirve | LinkedIn lo usan 169 de 200 y solo 20 lo eligen como el más útil. A los antiguos compañeros los usan 125 y los eligen 63 | P5, P6 |
| Hacer networking cuesta tiempo | 3.084 horas en un trimestre para 620 conexiones útiles: unas 5 h por conexión | P3, P16 |
| La red no llega a donde quieren entrar | De 443 deseos persona-empresa, solo 100 tienen un camino de 1.º o 2.º grado. 112 de 191 personas no tienen ninguno | P26 + historial + relaciones |
| Los lazos son flojos | De 415 relaciones, 291 son débiles y solo 64 tienen un «Sí» a pedir un favor | relaciones |
| Hay lazos que nadie ha apuntado | 57 pares de excompañeros salen del historial y no constan como relación. Con ellos, los deseos alcanzables pasan de 100 a 113 | historial |
| El mensaje en frío ya no funciona | 91 de 200 reciben mensajes con pinta de IA «a menudo» o «casi todos». Los que dan cifras de sus mensajes en frío hablan de 2 de 15 o 4 de 60 respuestas | P21, P13 |
| Lo que hace contestar | Mensaje corto y concreto (66), mismo oficio o lugar (40), que te lo presente alguien (33), que no venda (29) | P25 |
| Lo que piden | Que les presenten a alguien concreto (hasta 85), saber quién está dentro de su empresa objetivo y a quién escribir (50), ayuda con el primer mensaje (37) | P17 |
| Hay oferta de ayuda | Las 200 se ofrecen a mentorizar y 109 a presentar a gente de su red | P22 |
| Quién paga | 81 de 200 pagarían algo, casi todos 30 €/mes o menos. Pagan más quienes están activos o saturados que quienes están desesperados: los 7 parados no pagan ninguno | P18 |
| Lo que más pagaría | Quien recibe más de 20 mensajes al mes: 19 de 34 pagan y 8 más si paga su empresa. Freelance: 21 de 41. Fundadores: 12 de 14 | P18 × P24, P1 |

En una frase: **las oportunidades llegan por contactos, la red de la gente no alcanza a donde quiere ir y el mensaje en frío está quemado por la IA**. Lo que piden es que alguien de confianza les abra la puerta y les diga qué escribir.

La demo ya existe en los datos: R026 quiere entrar en Enercia y R029 trabajó allí. Se conocieron en un evento, el lazo es medio, R029 tiene un «Sí» a pedirle un favor y hablaron hace entre 1 y 6 meses. En cambio, R007 (senior product manager) apunta a Pagaro, Rutalia y Forsana y nadie de las 200 ha trabajado en ninguna: ese es el caso en el que hay que salir fuera, a Nova.

## 4. Brainstorming: diez ideas puntuadas

Puntuación orientativa de 1 a 5 según los tres criterios del jurado, más el riesgo de no llegar al domingo.

| # | Idea | Área del reto | MVP (50 %) | Negocio (25 %) | Pitch (25 %) | Riesgo |
|---|---|---|---|---|---|---|
| 1 | **Intros cálidas con agentes.** Cada persona tiene un agente con su red y sus reglas. Para entrar en una empresa, el código busca el camino de confianza, el agente del contacto puente decide si presenta y la intro se escribe a la medida del destinatario. Si no hay camino, sale a Nova a buscar fuera | 4, 1, 6 | 5 | 4 | 5 | Medio |
| 2 | **Intro cálida dentro de Nova Recruiter.** Cuando un recruiter encuentra a un candidato, el sistema busca quién de la red puede presentarlo y pide la intro en vez del mensaje en frío | 4, 7 | 4 | 5 (es el negocio de Nova) | 3 | Medio |
| 3 | **Copiloto de Gravity.** Gravity es el emparejamiento 1 a 1 semanal de Nova. El copiloto explica por qué os conecta, qué os podéis pedir y el primer mensaje, y luego pregunta si sirvió: mide su North Star | 1, 3 | 3 (sin acceso a Gravity, se simula con el dataset) | 5 | 4 | Bajo |
| 4 | **Bandeja con criterio.** Para quien recibe más de 20 mensajes al mes: filtra lo que entra con sus propias reglas (P25) y le dice al que escribe si le van a contestar | 1, 4 | 3 | 4 | 4 | Bajo |
| 5 | **Mesas de seis.** Eventos pequeños con IA: elige a quién sentar con quién, prepara a cada uno y hace el seguimiento. Nova hace unos 80 eventos al trimestre | 2, 3 | 3 | 3 | 4 | Bajo |
| 6 | **El salto.** Mentoría con alguien que ya hizo tu mismo cambio (de automoción a renovables, de la academia a la empresa), en sesiones de 20 minutos | 5 | 3 | 2 (16 de 62 pagarían) | 4 | Bajo |
| 7 | **Red de derivación para autónomos.** Quién manda encargos a quién; 43 de 55 que buscan clientes tienen a alguien que da encargos a 2 saltos o menos | 3 | 3 | 4 | 3 | Bajo |
| 8 | **Radar de movimientos.** Avisa cuando alguien sale de tu empresa objetivo (se abre plaza) o de oportunidades que aún no son públicas | 7 | 2 (el dataset da poco) | 3 | 3 | Alto |
| 9 | **Búsqueda discreta.** Preguntar por un camino sin que se entere tu empresa, con doble consentimiento | 6, 7 | 2 suelta | 3 | 4 | Bajo |
| 10 | **Empleo blue collar por WhatsApp y voz.** Becarios y oficios que no viven en LinkedIn | 7 | 2 (poco apoyo en datos) | 3 | 4 | Alto |

**Recomendación: la 1 como producto, la 2 como la puerta de negocio con Nova y la 9 como condición de diseño.** La 3 va en «siguientes pasos». Lo que dé tiempo de la 4 entra como función.
- Es lo que más respaldan los datos: P17, P25, P26, el grafo y el historial apuntan al mismo sitio.
- Toca las cinco tablas y la API de Nova, y deja ver a Claude razonando con herramientas. Eso es el 50 %.
- Cumple las siete reglas del jurado: el código decide el camino, los agentes proponen, el humano aprueba y cada paso lleva su motivo.
- La negociación entre agentes conecta con lo que publican Ramón (negociación para agentes) y Eduardo (agentes que negocian con agentes).
- Tiene comprador claro y encaja con el negocio de Nova: la misma tecnología sirve a la persona que quiere entrar y al recruiter que quiere que le contesten.
- La demo cuenta una historia con nombre propio: R026 entra en Enercia y R007 no tiene camino hasta que entra Nova.

## 5. El producto propuesto

**Nombre de trabajo:** «Padrino». Sale de una respuesta del dataset, R184: «en España sin padrino no entras». Lema posible: «el enchufe, pero por mérito», que además juega con el Talent Score por mérito de Nova. Alternativas: «Puente», «Intro». Lo decide el equipo.

**Usuario principal:** profesional empleado que quiere cambiar de empresa o de sector (69 de 200 son «empleado y buscando cambio»; 80 de 200 quieren cambiar de trabajo).
**Pagador:** dos puertas.
- B2C: una cuota baja, porque 75 de los 81 que pagarían se quedan en 30 €/mes o menos.
- B2B: Nova y los equipos de recruiting. Una intro cálida contesta más que una secuencia en frío, y Nova cobra por candidato contactado. También outplacement y escuelas de negocio: 19 de 200 solo pagarían si paga su empresa.

**Flujo de la demo:**
1. **Objetivo.** «Soy R026 y quiero entrar en Enercia.» El agente lee su fila, su historial y sus empresas objetivo.
2. **Camino.** El motor (código determinista, no el LLM) calcula los caminos de 1.º y 2.º grado y los ordena por confianza («Sí» > «Quizá»), cercanía y contacto reciente. Suma los 57 lazos de excompañeros que solo aparecen en el historial. Cada paso lleva su evidencia: «R029 trabajó en Enercia; os conocisteis en un evento; lazo medio; "Sí"».
3. **Negociación entre agentes.** El agente de R026 le pide la intro al agente de R029. Ese agente responde con las reglas de R029: si ofrece «presentar a gente» (P22), su confianza con R026 y su disponibilidad. El agente propone y R029 aprueba con un botón: doble consentimiento y modo discreto por defecto.
4. **Mensaje a la medida.** La intro reenviable se escribe con las reglas de respuesta (P25) de quien la va a leer: corto, con el motivo concreto, sin vender. Al lado, la versión plantilla para comparar.
5. **Sin camino, a Nova.** R007 no llega a nadie. El agente llama al MCP de Nova Recruiter (`search_create`, `search_results`) para encontrar fuera a quien hizo el salto que busca o a quien decide en ese tipo de empresa, ordenados por Talent Score. Después busca qué comparte con cada uno (empresa anterior, ciudad, sector) para abrir con algo verdadero.

**Ojo con el paso 5:** las empresas del dataset son inventadas y los 800 millones de perfiles de Nova son reales. La búsqueda en Nova tiene que ir por rol, sector, tipo de empresa (la columna `descripcion` de empresas) y ciudad, no por nombre de empresa. Hay que confirmar qué campos devuelve `search_results` en la primera hora.

**Cómo medimos (lo que pide Eduardo: validación que no dependa solo de otro LLM):**
- **Alcance, medido en código:** deseos persona-empresa con camino. Hoy son 100 de 443; con los lazos ocultos, 113; con Nova, lo que salga en vivo.
- **Calidad de la intro, comprobada en código** contra las reglas P25 de cada destinatario: longitud, motivo concreto, contexto compartido citado y sin palabras de venta.
- **Revisión humana:** 20 intros revisadas a mano por el equipo.
- **Ensayo de respuesta, como apoyo:** Claude hace de la persona destinataria con su fila (el método de `prompt_entrevista.txt`) y dice si contestaría. Se presenta como señal secundaria, nunca como prueba.

**Arquitectura mínima:**
- **Datos y grafo:** carga de los 5 JSON, grafo con pesos de confianza y lazos inferidos del historial, caminos ordenados. Python con networkx o TypeScript, lo que domine quien lo coja.
- **Herramientas para Claude:** un MCP propio de solo lectura sobre el dataset (`get_person`, `find_paths`, `company_insiders`, `response_rules`, `hidden_ties`), más el MCP de Nova. Regla del equipo ganador de Talky que copiamos: **cada cifra y cada hecho los da una herramienta**; el modelo no inventa.
- **Agentes:** Claude con uso de herramientas. Un agente por persona en la negociación y otro que redacta. El modelo grande para razonar y uno pequeño para las simulaciones masivas, que son las que gastan. Los IDs exactos de modelo se comprueban con la skill `claude-api` antes de escribir código.
- **Interfaz:** tres pantallas. 1) Objetivo y perfil. 2) Mapa del camino con la evidencia. 3) Negociación, intro y botón de aprobar. Pocas pantallas y bien pulidas: el ganador de Talky tenía 16 y no hace falta.
- **Latencia:** los caminos se precalculan al cargar; Claude responde en streaming.

**Riesgo técnico número 1:** usar el MCP de Nova desde nuestro backend. Pide OAuth («sign in» y «Allow»). Plan:
- (a) Probar en la primera hora si el backend puede reutilizar la sesión con el Agent SDK o el conector MCP de la API.
- (b) Si no sale, la parte de Nova se enseña en Claude con los dos conectores puestos (el nuestro y el suyo). Sigue siendo uso real de su API, y es justo lo que Cristian enseña en su curso.

## 6. Negocio, en lo que cabe en una slide

- **Problema:** el acceso a las oportunidades va por contactos y el canal abierto está saturado. 169 de 200 usan LinkedIn y 20 lo valoran; 91 de 200 reciben mensajes de IA a menudo o más.
- **Usuario:** profesional que quiere cambiar y no tiene camino (112 de 191 sin ninguno en su red).
- **Quién paga y por qué:**
  - Las personas, una cuota baja.
  - Las empresas que contratan, a través de plataformas como Nova Recruiter, porque una intro cálida consigue respuestas que el mensaje en frío ya no consigue. Le da a Nova un motivo para gastar créditos.
  - Las de outplacement, que pagan por recolocar.
- **Por qué ahora:** la IA ha abaratado el mensaje en frío hasta romperlo (R151 lo probó con 60 mensajes y le contestaron 4). La confianza entre personas pasa a ser lo escaso. Con MCP, esto se enchufa a Claude y a Nova sin construir otra red social.
- **Siguientes pasos:** piloto con miembros de Nova, «camino cálido» dentro de Nova Recruiter, copiloto de Gravity y validar con entrevistas reales las cifras que hoy son simuladas.

Sin cifras de mercado inventadas. Si alguien quiere TAM, que salga de una fuente que podamos citar.

## 7. Pitch de 5 minutos

| Minuto | Qué pasa |
|---|---|
| 0:00 a 0:40 | Cita de R184 («sin padrino no entras») y dos cifras: 112 de 191 sin camino, 91 de 200 hartos de mensajes de IA |
| 0:40 a 3:30 | **Demo en vivo:** R026 → camino a Enercia con su evidencia → los agentes negocian → intro a la medida → R029 aprueba. Luego R007 sin camino → Nova encuentra fuera → mensaje con un punto en común real |
| 3:30 a 4:15 | Las métricas: alcance de 100 a 113 (y lo que sume Nova), intros que cumplen las reglas de su destinatario y la revisión a mano |
| 4:15 a 5:00 | Quién paga (las dos puertas), por qué ahora, siguientes pasos con Nova y una línea de RGPD y ley europea de IA |

El vídeo de 1 minuto se graba el domingo a las 13:00 con la demo ya congelada.

## 8. Roadmap hasta el domingo a las 15:30

| Cuándo | Qué | Hecho cuando |
|---|---|---|
| **Vie, hasta las 23:00** | Equipo creado en BuilderBase. Brainstorming de 30 min con este documento y decisión de idea y nombre. Cuenta de Nova y spike del MCP. Repo con `CLAUDE.md`, `CONTRACT.md` (interfaces entre módulos) y `STATUS.md` | Idea cerrada; sabemos qué devuelve Nova y cómo llamarlo |
| **Sáb, 9:00 a 12:00** | Motor del grafo y lazos ocultos. MCP propio con 5 herramientas. Primer agente que responde «¿cómo entro en X?» con evidencia | R026 → Enercia sale en consola |
| **Sáb, 12:00** | Charla de Karumi: va uno a escuchar y apuntar lo que valora el jurado | Notas en `STATUS.md` |
| **Sáb, 12:00 a 18:00** | Negociación entre agentes, redactor con reglas P25 y comprobador en código. Integración con Nova. Interfaz de 3 pantallas. Entrevistas simuladas a 5 personas (R026, R007, R173, R151, R198) | Flujo completo de punta a punta |
| **Sáb, 15:30** | Charla de Cristian (Nova): lo mismo, alguien escucha | Notas |
| **Sáb, 18:00 a 22:00** | Métricas (alcance, reglas P25, 20 intros revisadas a mano). Guion de demo v1 con dos ensayos cronometrados. Borrador del deck | Primer ensayo en menos de 5 min |
| **Dom, 9:00 a 12:00** | Pulido, README con pasos de arranque, «cómo lo construimos con Claude Code», deck final. **Congelamos funciones a las 12:00** | Nada nuevo a partir de aquí |
| **Dom, 12:00** | Charla de Eduardo (Claude Community) | Notas |
| **Dom, 12:00 a 15:00** | Tres ensayos cronometrados, vídeo de 1 minuto, repo público y revisado (sin claves), entrega | **Entregado a las 15:00**, con 30 min de margen |

**Reparto para cuatro personas** (se ajusta a quien haya):
1. Datos y grafo: carga, caminos, lazos ocultos y métricas.
2. Agentes y MCP: herramientas, negociación, redactor y conexión con Nova.
3. Interfaz y demo: las tres pantallas, el guion y el vídeo.
4. Negocio y pitch: entrevistas simuladas, deck, cifras con su fuente, ensayos y las tres charlas.

## 9. Lecciones que traemos (Talky y nuestro Close the Books)

- **Ganó un producto entero que se ve.** El equipo de Talky tenía explicación por fila (regla, evidencia y apartado de política), un guion de demo con plan B y un README con las cifras delante. Aquí lo equivalente es enseñar la evidencia de cada paso del camino.
- **Nada de cifras del modelo:** cada número sale de una herramienta o del dato (su ADR 0008).
- **Contrato primero.** `CONTRACT.md` con las interfaces entre módulos y datos falsos permite que cuatro personas trabajen a la vez sin pisarse. Su `STATUS.md` se actualizaba cada hora.
- **Subir código pronto y en PR pequeñas.** En Close the Books perdimos tiempo porque el código estaba en una PR y se miraba otra. Una rama por módulo y PR a `main` cada pocas horas.
- **Cuota y créditos.** La suscripción de Claude se agotó en el último hackathon. El producto tira de los créditos de API del evento (BuilderBase › Resources; el anuncio de Nova hablaba de 100 € por persona). Claude Code se usa para construir y nunca con sesiones largas sin vigilar: en Talky les costó dos reinicios y trabajo perdido.
- **Seguridad, que es nuestra ventaja.** Antes de hacer público el repo, escaneo de secretos (gitleaks) y el `.env` fuera. MCP propio de solo lectura. Consentimiento y modo discreto en el diseño, que es lo que piden Javier y Eduardo.

## 10. Dudas que hay que resolver esta noche

1. ¿Quién está en el equipo y qué sabe hacer cada uno? El reparto de la sección 8 depende de eso.
2. ¿Idea 1 tal cual o con más peso de la 2 (recruiters)? La 2 encaja más con Nova; la 1 cuenta mejor historia.
3. ¿Qué devuelve exactamente el MCP de Nova y se puede llamar desde el backend? Hay que responderlo antes de dormir.
4. ¿Web propia o producto dentro de Claude (los dos MCP en Claude Desktop)? La web luce más en demo; dentro de Claude es más rápido de construir y usa Claude de forma más visible.
