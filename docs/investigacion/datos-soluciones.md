# Soluciones, mensajes e IA: lectura de las respuestas abiertas (200 personas)

**Base:** `kit/json/respuestas.json`, 200 filas, leídas enteras (extracto en `analisis/salidas/soluciones/extracto-soluciones.txt`).

**Método**
- **P17 y P25 codificadas a mano**, leyendo cada respuesta.
  - P17: un tipo principal por persona y, si hace falta, uno secundario.
  - P25: varias etiquetas por persona.
  - La codificación está en `analisis/scripts/soluciones/codes.txt` y los cruces con las preguntas cerradas, en `analisis/salidas/soluciones/tablas-soluciones.txt` y `analisis/salidas/soluciones/tablas-p13-segmentos.txt`.
- **P20b, P21b, P13 y P22b se contaron con patrones de texto** y después se revisaron leyendo. Esas cifras son **aproximadas (±3-4)** y van marcadas con «≈».

**Recordatorio del kit:** las respuestas están simuladas sobre trayectorias reales. Todo lo que sigue es una hipótesis que hay que contrastar con personas de verdad.

---

## 1. La herramienta ideal (P17): 9 tipos

Cada persona cuenta una sola vez, por su tipo principal. Los números suman 200.

| # | Tipo | Qué hace, en una línea | Principal | +secundario |
|---|------|------------------------|-----------|-------------|
| E | **Radar de oportunidades ocultas** | Avisa de quién necesita lo que yo hago *antes* de que se publique (clientes, proyectos, plazas) y dice quién decide | **47** | +12 |
| W | **Ruta cálida hacia quien decide** | Tengo un objetivo (empresa, fondo, importador, cliente): quién es la persona y quién de mi red me la presenta | **41** | +13 |
| P | **Pares cerca, en dosis pequeña** | Cafés 1:1 o círculos de 4 a 8 personas parecidas, cerca de casa, y que lo organice la herramienta | **29** | +6 |
| B | **Gente que ya hizo mi cambio** | Mentor o contacto elegido por trayectoria vivida, no por puesto | **28** | +7 |
| K | **Socios y redes de derivación** | Socios, sucesores y profesionales complementarios con los que mandarse clientes | **13** | 0 |
| F | **Memoria de la red** | Recordar con quién hablé, cuándo volver a escribir, quién ha cambiado de empresa | **10** | +4 |
| J | **Talento que no está buscando** | Para quien contrata: candidatos pasivos y quién de mi entorno los conoce | **9** | +2 |
| I | **20 minutos con alguien de dentro** | Una charla con alguien de la empresa a la que aplico, antes de la entrevista | **8** | +2 |
| N | **Copiloto del primer paso** | A quién escribir, una excusa para hacerlo y ayuda con el mensaje (para quien se bloquea) | **8** | +21 |
| – | Vacía o «no sé» | — | 7 | — |

### Personas de cada tipo (por su tipo principal)

- **E (47):** R002, R012, R013, R024, R025, R028, R043, R047, R053, R055, R059, R061, R063, R065, R076, R077, R079, R084, R085, R086, R087, R088, R090, R091, R092, R094, R098, R099, R100, R101, R116, R124, R125, R140, R143, R146, R147, R154, R159, R161, R173, R177, R180, R184, R192, R193, R200
- **W (41):** R007, R010, R016, R017, R018, R026, R027, R036, R056, R058, R060, R064, R083, R095, R102, R104, R105, R112, R117, R118, R119, R120, R122, R126, R129, R135, R138, R139, R155, R158, R160, R163, R164, R165, R174, R176, R179, R182, R191, R195, R198
- **P (29):** R001, R005, R014, R015, R023, R035, R039, R040, R054, R072, R073, R074, R106, R108, R109, R111, R123, R131, R133, R134, R137, R142, R152, R156, R168, R181, R183, R185, R187
- **B (28):** R003, R008, R011, R019, R020, R031, R032, R033, R034, R038, R051, R052, R070, R071, R081, R103, R115, R128, R130, R136, R141, R145, R148, R149, R157, R189, R197, R199
- **K (13):** R041, R044, R045, R048, R050, R066, R067, R068, R093, R096, R121, R144, R194
- **F (10):** R030, R037, R042, R078, R110, R132, R169, R170, R171, R175
- **J (9):** R057, R062, R069, R075, R107, R151, R167, R172, R186
- **I (8):** R004, R006, R021, R029, R082, R097, R114, R190
- **N (8):** R009, R046, R089, R150, R153, R162, R188, R196. Como tipo secundario, N aparece en otras 21 personas: muchas piden «y ayúdame a escribirle».
- **Vacía (7):** R022, R049, R080, R113, R127, R166, R178

### Citas (3 por tipo)

**E · Radar de oportunidades ocultas**
- R002: «Algo que me avise cuando una constructora o un estudio de mi zona busca colaboradores, aunque no lo publiquen.»
- R087: «qué empresas de la zona han cambiado hace poco de responsable de marketing, porque es justo cuando se replantean la imagen.»
- R077: «qué documentales han conseguido ayudas públicas, porque esos van a necesitar producción en unos meses, y de quién los lleva.»

**W · Ruta cálida hacia quien decide**
- R036: «qué persona de mi red puede presentarme a quién, y que la intro fuera fácil de pedir. Las intros cálidas son lo único que funciona.»
- R018: «Una especie de CRM de inversores que me dijera quién ha invertido en algo parecido y quién de mi red me puede presentar.»
- R104: «qué importadores trabajan con bodegas parecidas a la nuestra y quién de mi entorno los conoce, para no ir en frío.»

**P · Pares cerca, en dosis pequeña**
- R014: «Que me propusiera un café o una comida con alguien de mi perfil cerca de casa y que cuadre las agendas por mí.»
- R015: «Grupos pequeños y estables, de 5 o 6 personas parecidas, que se vean una vez al mes. Y que alguien lo organice por mí.»
- R005: «de una en una, no en un evento de 200 personas.»

**B · Gente que ya hizo mi cambio**
- R032: «gente que hizo un cambio parecido al mío, por trayectoria y no por puesto. LinkedIn no te deja buscar así.»
- R011: «gente que hace dos o tres años estaba donde estoy yo y que acepte una llamada.»
- R019: «según lo que ha vivido, no solo según el puesto.»

**K · Socios y redes de derivación**
- R048: «montar una red de derivación con otros profesionales de Zaragoza y llevar la cuenta de quién manda clientes a quién.»
- R066: «Un directorio local de profesionales sanitarios que derivan… Y que fuera recíproco.»
- R068: «Tipo match, pero de clínicas.»

**F · Memoria de la red**
- R030: «que después de un evento me recordara con quién hablé y de qué, y me sugiriera cuándo y cómo volver a escribirle.»
- R175: «Que me recuerde con quién tengo que mantener el contacto aunque no tenga proyecto.»
- R132: «que me resumiera cada semana quién de mi red ha cambiado de empresa.»

**J · Talento que no está buscando**
- R069: «fisios con experiencia que estén pensando en cambiar, aunque no estén buscando activamente.»
- R167: «qué desarrolladores de la zona conoce alguien de mi empresa, para pedir que nos presenten en vez de escribir en frío.»
- R107: «que alguien de confianza me pueda recomendar.»

**I · 20 minutos con alguien de dentro**
- R029: «me consiga 20 minutos con esa persona. Con eso me vale.»
- R006: «alguien de dentro… que haya hecho entrevistas allí, para un simulacro con feedback sincero.»
- R004: «una charla de media hora antes de la entrevista.»

**N · Copiloto del primer paso**
- R150: «con una excusa clara para hablar, que no tuviera que ser yo la que da el primer paso en frío.»
- R046: «me ayudara a romper el hielo, aunque fuera por escrito.»
- R188: «me ayudara con el mensaje para no sonar desesperado.»

### Lo que piden y que NO es «otro LinkedIn» ni «un buscador de personas»

Son cinco rasgos que atraviesan los tipos. Se contaron con patrones, así que las cifras son aproximadas:

- **Que actúe por mí** (≈23): organizar, cuadrar agendas, hacer la primera presentación. Ejemplos: R014, R015, R168, R187 («sin que yo tenga que organizarlo»), R157 («que haga la primera presentación»).
- **Señales de momento, antes de que se publique** (22, revisado a mano): R002, R024, R043, R047, R076, R077, R083, R087, R090, R092, R098, R101, R102, R140, R143, R146, R161, R169, R173, R180, R196, R200. El disparador es un cambio: alguien se va, un proyecto consigue financiación, una empresa crece o renueva su marca.
- **Discreción** (12): R023, R031, R045, R052, R057, R071, R083, R112, R129, R139, R145, R155. Gente que busca trabajo sin que se entere su empresa, o que tiene conflictos de interés (R071, R145: funcionarias). R031 pagaría más de 30 €: «Algo confidencial… Pagaría por eso».
- **Dosis pequeña** (≈20): «una o dos personas por semana» (R072), «dos o tres personas al mes» (R185), «aunque sean dos personas» (R001).
- **Nada de feed ni de redes** (≈10):
  - R053: «No otro feed».
  - R100: «sin redes sociales».
  - R067: «que no sea otra plataforma de citas que me quite el 30 %».
  - R128 lo resume: «Algo tipo LinkedIn pero que te sugiriera gente de tu zona que ya hizo el cambio que tú quieres hacer, y que haya dicho que le apetece ayudar a juniors».

HIPÓTESIS: el producto que piden no es un directorio. Es un **agente que elige pocas personas, decide el momento y pide la presentación por ti**.

---

## 2. Quién paga (P18 × P17)

**Total de P18:**
- No pagarían: 100 de 200.
- Hasta 10 €/mes: 40.
- Entre 10 y 30 €: 35.
- Más de 30 €: 6.
- Solo si paga la empresa: 19.

En resumen, **81 pagarían de su bolsillo**, y 41 de ellos 10 € o más.

### Por tipo de herramienta (tipo principal)

| Tipo | n | No | ≤10 € | 10-30 € | >30 € | Empresa | Pagan de su bolsillo | ≥10 € |
|---|---|---|---|---|---|---|---|---|
| W Ruta cálida | 41 | 11 | 9 | 13 | 4 | 4 | **26 (63 %)** | **17** |
| E Radar | 47 | 27 | 10 | 7 | 1 | 2 | 18 | 8 |
| P Pares cerca | 29 | 13 | 6 | 5 | 0 | 5 | 11 | 5 |
| B Ya hizo mi cambio | 28 | 18 | 5 | 1 | 1 | 3 | 7 | 2 |
| K Socios/derivación | 13 | 7 | 3 | 3 | 0 | 0 | 6 | 3 |
| F Memoria | 10 | 7 | 2 | 1 | 0 | 0 | 3 | 1 |
| J Talento | 9 | 2 | 3 | 1 | 0 | 3 | 4 | 1 |
| I Alguien de dentro | 8 | 2 | 2 | 3 | 0 | 1 | 5 | 3 |
| N Copiloto | 8 | 8 | 0 | 0 | 0 | 0 | **0** | 0 |
| Vacía | 7 | 5 | 0 | 1 | 0 | 1 | 1 | 1 |

Si se cuenta W también como tipo secundario (54 personas), pagarían 32 y 19 de ellos 10 € o más. La empresa pagaría en otros 6 casos.

### Perfil de cada tipo (P1, seniority y área)

- **W:**
  - P1: 17 empleados que buscan cambio, 8 fundadores y 7 autónomos.
  - Seniority: 13 senior y 6 C-level.
  - Área: industria y energía (7) y hostelería (6).
- **E:** 17 autónomos y 19 empleados que buscan cambio, con 23 senior. Pesa mucho cultura, medios y diseño (17 de 47): freelances que buscan encargos.
- **P:** 21 de 29 son empleados por cuenta ajena que **no** buscan cambio. Buscan pares y aprender, no trabajo, y son 14 senior.
- **B:** 14 empleados que buscan cambio y 3 funcionarios. Mucha industria (7).
- **K:** 9 de 13 son autónomos (salud, asesoría, derecho).
- **J:** 8 empleados que contratan.
- **I:** 6 buscan cambio y 4 son junior.
- **N:** 6 de 8 son junior. **Nadie paga.**

### Por situación y seniority

| Grupo | n | Pagan de su bolsillo | ≥10 € | «Solo si paga mi empresa» |
|---|---|---|---|---|
| Fundador/a o socio/a | 14 | **12** | **9** (3 más de 30 €) | 0 |
| Autónomo/freelance | 41 | 21 | 12 | 0 |
| Empleado que busca cambio | 69 | 30 | 14 | 3 |
| Empleado que no busca | 60 | 17 | 6 | **16** |
| Buscando empleo | 7 | **0** | 0 | 0 |
| Funcionario/a | 7 | 1 | 0 | 0 |
| C-level | 10 | 7 | 7 | 2 |
| Senior | 79 | 30 | 22 | 8 |
| Junior | 32 | 10 | 1 | 1 |

### La combinación con más disposición a pagar

**Ruta cálida o radar (W/E) para fundadores y autónomos que buscan inversores o clientes.**
- Son 35 personas. Pagarían 24, y **17 de ellos 10 € o más** (5 más de 30 €).
- Las 6 personas que pagarían más de 30 € son R016, R017, R031, R118, R143 y R158. Las seis piden ruta cálida, radar de clientes o una búsqueda confidencial. Ninguna pide mentoría ni ayuda con mensajes.

**Quien más lo necesita no paga:**
- Desempleados: 0 de 7.
- Juniors: 1 de 32 pagaría 10 € o más.
- Copiloto (N): 0 de 8.

### Dónde tiene sentido B2B y quién compra

Las 19 personas de «solo si paga mi empresa» son R008, R015, R022, R023, R029, R047, R056, R057, R075, R081, R106, R107, R133, R138, R146, R155, R157, R163 y R183. Son sobre todo managers (7) y senior (8) de gran empresa (8) o pyme (6).

HIPÓTESIS: ahí hay tres compradores con sentido.

1. **Talent acquisition o el responsable que contrata.**
   - De las 32 personas que contratan ahora o en 6 meses (P23), 18 pagarían de su bolsillo (12 de ellas 10 € o más) y 6 más lo cargarían a la empresa.
   - Los 8 recruiters del kit (R062, R151, R156, R157, R167, R170, R186, R198) piden lo mismo: «quién de mi red conoce al candidato» (R151, R167, R198). Hoy pagarían poco (5 de 8, casi todos hasta 10 €).
   - El comprador natural es **el presupuesto de reclutamiento**, que hoy se va en headhunters. R022: «headhunters carísimos».
2. **Desarrollo de negocio o exportación en pymes industriales.**
   - R146: «qué empresas… están creciendo y quién de mis contactos conoce a alguien dentro».
   - R163: «distribuidores… con referencias de alguien que haya trabajado con ellos».
   - Compraría el director comercial.
3. **RR. HH. o formación (L&D), para mentoring y círculos de pares de su plantilla.**
   - R008 y R015 ya pasaron por programas internos de mentoring que salieron mal porque el emparejamiento no encajaba.
   - R023 (CTO) pide un «círculo pequeño y estable de 6-8 CTOs… con confidencialidad de verdad».
   - Compraría RR. HH.

**Dónde NO tiene sentido B2B:** la búsqueda discreta de trabajo. R029, R056, R138 y R155 marcan «solo si lo paga mi empresa» para herramientas que sirven para irse de esa empresa. HIPÓTESIS: en la práctica son un «No».

---

## 3. Qué hace que alguien conteste a un desconocido (P25)

### Taxonomía (varias etiquetas por persona; 200 respuestas codificadas)

| Motivo | n de 200 | Citas |
|---|---|---|
| **Conexión trazable**: persona en común, contexto compartido (evento, curso, Discord) | **47** | R016: «A mutual connection, almost always.» · R040: «Casi nunca contesto a desconocidos. Si viene de parte de alguien de la asociación, entonces sí.» · R158: «If they tell me how we're connected» |
| **Petición concreta y acotada** | **48** | R153: «“¿Tienes diez minutos para contarme cómo es X?” me vale; “me encantaría conectar” no me dice nada.» · R139: «que me pida algo que quepa en quince minutos» · R183: «si alguien me pregunta algo concreto de CS le respondo enseguida» |
| **Identidad o trayectoria compartida** (de fuera, mujer del sector, mismo camino, misma escuela, idioma) | **44** | R051: «Si es un médico que viene de fuera, le contesto siempre.» · R015: «Que me escriba otra mujer del sector.» · R026: «la escuela o haber vivido fuera» |
| **Es de mi oficio o habla de mi campo** | **44** | R131: «Si es de caminos, contesto aunque no lo conozca de nada; entre nosotros es casi una norma no escrita.» · R010: «Que sea del mundo del fútbol, aunque sea de Regional.» |
| **Corto, con el qué en la primera línea** (quién eres y por qué yo) | **32** | R081: «dos líneas, qué quieren y por qué yo» · R028: «diga qué quiere en la primera línea» · R132: «si tengo que hacer scroll lo dejo para luego, y luego es nunca» |
| **Demuestra haberme leído**: cita algo concreto, sin halago genérico | **31** | R007: «Que se note que han leído mi perfil y por qué me escriben a mí.» · R157: «que el mensaje solo me lo podían mandar a mí» · R199: «una pieza mía concreta, no del “portfolio tan bonito”» |
| **Misma ciudad o zona** | **29** | R014: «Que sea de Zaragoza. Así de simple.» · R075: «Bioinformáticos de Valencia: el mismo día. Si además mencionan a alguien en común, en una hora.» |
| **Trae una oportunidad o aporta algo** (encargo, cliente, candidato, información útil) | **28** | R044: «Si es un posible cliente, contesto en el día.» · R071: «que me cuente algo en vez de pedirme algo» · R165: «algo útil de un mercado, aunque sea un consejo» |
| **No es una venta encubierta** | **27** | R012: «Un café en Málaga, sí; una “llamada de descubrimiento”, no.» · R083: «las ventas disfrazadas de interés por mi perfil, nunca» |
| **Alguien que empieza y pide consejo** (devolver el favor) | **24** | R148: «Una ingeniera joven pidiendo consejo tiene respuesta segura» · R003: «Si es alguien que está empezando le respondo fijo» |
| Contesta a todo | 16 | R021: «Tal como estoy no me puedo permitir no contestar a nadie.» |
| Sueldo o tarifa explícitos (ofertas) | 7 | R006: «Que pongan la banda salarial.» · R173: «Que diga tarifa y cliente final» |
| Prefiere teléfono o en persona | 5 | R049, R085, R093, R170, R194 |
| Discreción | 3 | R031, R112, R129 |

**Quién está en cada motivo:**
- **Conexión trazable (47):** R016, R017, R023, R030, R031, R036, R040, R042, R045, R052, R056, R057, R060, R062, R063, R064, R075, R077, R078, R080, R083, R098, R103, R104, R108, R110, R118, R120, R122, R127, R135, R136, R143, R154, R158, R163, R166, R169, R172, R173, R174, R175, R176, R179, R182, R185, R197
- **Corto (32):** R001, R008, R011, R017, R027, R028, R029, R036, R048, R062, R072, R076, R081, R092, R094, R102, R106, R114, R118, R122, R132, R139, R144, R149, R157, R160, R164, R171, R177, R182, R195, R200
- **Me ha leído (31):** R007, R023, R026, R030, R047, R057, R058, R065, R073, R079, R081, R082, R091, R096, R097, R113, R115, R122, R135, R139, R149, R154, R156, R157, R169, R171, R179, R180, R181, R199, R200
- **Oportunidad o aporta (28):** R002, R018, R022, R024, R044, R067, R069, R071, R078, R082, R084, R085, R087, R094, R095, R098, R099, R104, R118, R143, R144, R160, R161, R162, R165, R172, R179, R189
- Las listas de los demás motivos están en `analisis/salidas/soluciones/tablas-soluciones.txt`.

### Cruce con P24 (mensajes que recibe al mes) y con la seniority

| Motivo | Reciben más de 20 al mes (34) | Reciben 6-20 (59) | Reciben 5 o menos (107) | Mánager o más (33) |
|---|---|---|---|---|
| Conexión trazable | **16 (47 %)** | 12 | 19 (18 %) | **16** (C-level: 8 de 10) |
| Petición concreta | 11 | 14 | 23 | 7 |
| Identidad compartida | 4 | 14 | **26** | 5 |
| Mi oficio | 5 | 11 | **28** | 6 |
| Corto | 7 | **17** | 8 | 9 |
| Me ha leído | 6 | 9 | 16 | 8 |
| Contesta a todo | 3 | 1 | 12 | 2 |

**Lectura (HIPÓTESIS):** hay dos mercados de atención.

- **Los saturados.** Son 34 personas, casi todos C-level, directores, managers y recruiters. La seniority manda: 9 de 10 C-level y los 4 directores reciben más de 20 mensajes al mes. **Los 34 dicen que les llegan mensajes de IA «a menudo» o «casi todos»**, y la mitad solo se abre por una persona en común.
- **Los infrautilizados.** Son 107 personas que reciben 5 o menos, sobre todo senior individuales e intermedios. Contestan por **afinidad** (oficio, identidad, ciudad) y por **concreción**.

Los juniors contestan por identidad (11 de 32), por ser alguien que empieza (8) o a todo (7). Solo 1 de 32 pide que venga por alguien en común.

### Reglas del buen primer mensaje (comprobables por un evaluador)

Están ordenadas por respaldo. «n» es el número de personas de 200 que piden explícitamente esa condición en P25. Lo que dice P21b (qué delata a un mensaje que suena a IA o a plantilla) se añade como respaldo negativo.

1. **Dice en la primera línea cómo estáis conectados.** Nombra a la persona en común o el contexto compartido (empresa, escuela, evento, asociación). **n = 47**, que suben a 16 de 34 entre quienes reciben más de 20 y a 8 de 10 entre los C-level.
   - Se comprueba si nombra a una persona o un contexto que exista en `relaciones` o en `historial_laboral`.
   - Lo confirman quienes escriben: R075, «Escribir directamente va mejor si menciono a alguien en común».
2. **Pide una sola cosa, concreta y acotada**: una pregunta específica, 10-20 minutos, o qué, cuándo y cuánto. **n = 48**.
   - Se comprueba que haya una petición con alcance (pregunta concreta, duración, fecha).
   - Se penaliza «me encantaría conectar» o «un café para conocernos» sin objetivo (R008, R090, R153, R183).
3. **Cita algo específico del trabajo del receptor** (proyecto, artículo, pieza, charla, repositorio), no un elogio genérico. **n = 31**, y además ≈52 citan el halago genérico como señal de plantilla o IA.
   - Se comprueba que haya una referencia concreta que exista en el perfil del receptor.
   - Se penaliza «impresionante trayectoria», «me encanta tu contenido» y similares.
   - Lo confirman quienes escriben: R167 («mensajes cortos mencionando algo de su GitHub y subió bastante») y R186 («nombro algo de su perfil»).
4. **Es corto**: unas 3 líneas o menos de 80 palabras, con quién eres y qué quieres en la primera frase. **n = 32**, con la mayor proporción entre quienes reciben 6-20 al mes (17 de 59).
   - Se comprueba con longitud, número de párrafos y si la primera frase contiene la petición.
   - Varios dan el umbral («dos líneas», «tres líneas max»): R081, R048, R114, R177, R182.
5. **Hace explícito lo que tenéis en común** (origen, trayectoria, escuela, colectivo, idioma). **n = 44**, y pesa sobre todo en quienes reciben 5 o menos (26 de 107).
   - Se comprueba si el atributo común aparece y coincide con datos de los dos.
6. **Habla en el idioma del oficio del receptor.** **n = 44**.
   - Se comprueba que el campo del mensaje y el del receptor coincidan.
   - Se penaliza el desajuste: una oferta que no encaja con su perfil es señal de plantilla para ≈22 personas en P21b.
7. **No esconde una venta**: ni demo, ni curso, ni «llamada de descubrimiento», ni «colaboremos» genérico. **n = 27**, y en ≈74 respuestas de P21b el mensaje que suena a IA acaba siendo una venta.
   - Se comprueba buscando vocabulario de venta e invitación a una demo.
8. **Si estáis en la misma ciudad o zona, lo dice.** **n = 29**.
9. **Ofrece algo o trae una oportunidad real** (encargo, cliente, candidato, información útil) **antes de pedir**. **n = 28**.
   - Se suman R179 («no me pide trabajo en el primer mensaje») y R011 («preguntando, no pidiendo trabajo»).
10. **Si es una oferta, pone sueldo o tarifa, cliente y fecha en el primer mensaje.** **n = 7** receptores, y lo confirma R157 desde el lado de quien escribe: «los candidatos que más me contestan son los que reciben un mensaje corto y con el rango de sueldo desde el principio».
11. *(Para juniors)* **Si estás empezando, dilo y pide consejo, no trabajo.** **n = 24** se lo dedican a alguien que empieza.

**Señales de descarte automático** (P21b, conteo aproximado; el detalle está en §4):
- Nombre o empresa mal puestos: ≈21.
- Oferta que no encaja con el perfil: ≈22.
- Fórmulas de apertura («espero que estés bien», «reto apasionante», «tu perfil encaja perfectamente»): ≈17.
- Halago genérico: ≈52.
- Plantilla o calco: ≈59.
- Emojis, tres párrafos o perfección vacía: ≈15.

**Para un evaluador personalizado:** el kit trae la P25 de **cada** receptor. HIPÓTESIS: el evaluador puede puntuar un borrador contra las reglas generales *y* contra la P25 literal de la persona a la que va dirigido.

---

## 4. IA (P20, P20b, P21, P21b)

### Cifras

**Uso de IA para buscar trabajo o escribir a gente (P20):**
- No: 35.
- La ha probado: 53.
- De vez en cuando: 76.
- Casi siempre: 36.

Así que **112 de 200 la usan habitualmente** y 165 la han probado al menos.

El uso cae con la edad:

| Edad | Usan habitualmente |
|---|---|
| 18-24 | 8 de 9 |
| 25-34 | 58 de 71 |
| 35-44 | 33 de 62 |
| 45-54 | 12 de 44 |
| 55+ | 1 de 14 |

**Mensajes que parecen escritos por IA (P21):**
- No que yo sepa: 29.
- Alguna vez: 80.
- A menudo: 74.
- Casi todos: 17.

**91 de 200 los reciben a menudo o casi siempre.** Va con el volumen: 34 de 34 entre quienes reciben más de 20 al mes, 43 de 59 entre quienes reciben 6-20 y 14 de 107 entre quienes reciben 5 o menos.

### Para qué la usan (P20b, ≈, una persona puede estar en varias)

- CV y cartas: ≈50.
- Corregir o traducir el idioma: ≈42 (muchos extranjeros, por ejemplo R007, R027, R059, R084 y R156).
- Posts y contenido: ≈20.
- Investigar empresas, fondos o mercados: ≈17.
- Practicar entrevistas: ≈15.

### Por qué no la usan, o por qué reescriben (≈61 de 200)

- «No sueno yo». R002: «Salió una cosa muy pomposa que no era yo».
- Vergüenza de que se note. R015: «me daba vergüenza mandar eso con mi nombre».
- Se inventa datos (≈8: R012, R029, R047, R050, R051, R060, R133, R163). R060: «Le pedí una lista de empresas… y la mitad no existían».
- Les está quitando trabajo (≈14). R098: «es la misma IA que me está bajando las tarifas».

**33 dicen explícitamente que los mensajes a personas los escriben ellos o los reescriben**, y 23 de esos 33 usan la IA habitualmente para otras cosas.

### En qué notan que un mensaje es de IA (P21b, ≈)

| Señal | ≈ personas |
|---|---|
| Plantilla o calco: «el mismo mensaje con otro logo» (R004) | 59 |
| Halago genérico: «impresionante trayectoria» (R002, R031, R052, R083, R154, R181…) | 52 |
| Oferta que no encaja con el perfil: «Senior Fullstack cuando llevo años en seguridad» (R187) | 22 |
| Nombre o empresa mal puestos, incluso «Hola, [nombre]» sin rellenar (R199) | 21 |
| Fórmula de apertura: «espero que estés bien» | 17 |
| Forma: emojis, tres párrafos, «frases perfectes i buides» (R091) | 15 |
| Hay una venta detrás (curso, demo, software, leads) | 74 |

HIPÓTESIS: no detectan «IA», detectan **mensajes genéricos**. La IA solo los ha abaratado.

### Qué hacen con ellos

- **≈79 de 200 los ignoran, borran, archivan o dejan en visto.**
  - R016: «Straight to archive».
  - R143: «los borro a montones».
- **≈25 contestan si el fondo encaja**, escriba quien escriba.
  - R006: «me da bastante igual quién lo haya escrito».
  - R038: «el envoltorio me da igual».
  - Son sobre todo recruiters y quien contrata con candidatos: R057, R107, R151, R156, R157, R167, R198.
- **Penalizan al remitente:**
  - R146: «en este sector, si suenas a robot, te queman».
  - R071: «cualquier mensaje demasiado amable me pone en guardia».
  - R172: «Prefiero un mensaje mal escrito pero suyo».

### La tensión, en números

- **62 de 200** usan la IA habitualmente *y* reciben mensajes de IA a menudo o casi siempre.
- **51 de 200** usan la IA habitualmente *y* dicen que ignoran o borran los mensajes que suenan a IA (66 si se cuentan los que solo la han probado).
- Quienes escriben en frío lo han medido en sus propias tasas de respuesta:
  - R151 (headhunter): «probé con IA y la tasa de respuesta se fue al suelo».
  - R167 (sourcer): «probé y se notaba, contestaron menos».
  - R075 (contrata): «los reescribo porque si no suenan a headhunter. Que es justo de lo que me quejo, ya lo sé».
  - R008: «Lo leí y pensé que si me llegara a mí no contestaría».
  - R021: «todos los juniors hacemos lo mismo y al final sonamos todos igual».
- R182: «The messages come out fine, people still don't reply much, so I guess the grammar was never the problem».
- R122: «la intro caliente no te la hace ninguna IA».

**Tensión explotable (HIPÓTESIS):** la IA ha bajado a cero el coste de escribir y ha llenado los buzones de mensajes genéricos. El valor ya no está en redactar, sino en lo que la IA genérica no tiene:
- una conexión real;
- un dato específico y verificable del receptor;
- el momento justo.

Un producto que use la IA para **encontrar esos tres datos** y para **impedir** el mensaje genérico va a favor de lo que la gente dice, no en contra.

---

## 5. La oferta (P22, P22b, P23): mucha ayuda disponible y poco usada

### Qué ofrecen (P22)

| Ayuda | Personas |
|---|---|
| Mentoría en mi campo | 200 (todos) |
| Presentar a gente de mi red | 109 |
| Revisar CV o portfolio | 60 |
| Preparar entrevistas | 53 |
| Dar trabajo o encargos | 35 |
| Invertir o asesorar startups | 13 |

176 ofrecen dos tipos de ayuda o más.

### Temas de mentoría (P22b, ≈, varios temas por persona)

- **≈140 de 200 son transiciones vividas, no técnicas:**
  - cambio de carrera, ≈58 (por ejemplo «pasar de X a Y»: R004, R008, R015, R033, R038, R057);
  - emprender o hacerse autónomo, ≈53 (R017, R044, R069, R094, R143, R176);
  - primer empleo, prácticas u oposición, ≈46 (R011, R070, R088, R189, R190);
  - migrar, homologar o trabajar fuera y volver, ≈40 (R026, R051, R059, R116, R129, R137, R167).
- ≈43 son puro oficio técnico (R006 algoritmos, R127 inyección de aluminio, R140 ensayos en vuelo, R163 elegir distribuidores).
- ≈17 tratan de ser mujer o minoría en un entorno masculino, o de conciliar (R133, R144, R148, R150, R164).

### Oferta sin usar

- **107 de 200 reciben 5 mensajes al mes o menos** (13 ninguno), y **71 de esos 107 valoran su red con 1 o 2**. Tienen ayuda que dar y nadie se la pide.
- De los 109 que se ofrecen a presentar a gente, **53 reciben 5 o menos**.
- De los 53 que se ofrecen a preparar entrevistas, **13 reciben 5 o menos**: R026, R035, R056, R060, R070, R072, R088, R115, R119, R141, R179, R190 y R197.
- De los 60 que revisan CV, 31 reciben 5 o menos.
- De los 35 que dan trabajo o encargos, 7 reciben 5 o menos: R045, R064, R076, R077, R078, R102 y R113. **Tienen trabajo que dar y casi nadie les escribe.**
- Contratan ahora o en 6 meses (P23): 32 personas. Otras 38 «no deciden, pero influyen».

**La demanda equivalente:**
- 62 quieren un mentor (P10).
- 41 quieren preparar entrevistas con alguien de dentro (P10).
- 28+7 piden «gente que ya hizo mi cambio» (P17 B).

**El desajuste es de ruta, no de cantidad:**
- los saturados, que son ejecutivos, reciben más de 20 mensajes;
- los senior individuales, que son la mayoría de la oferta, están ociosos (42 de 79 senior reciben 5 o menos).

R011 pide justo eso: «gente que hace dos o tres años estaba donde estoy yo».

---

## 6. Lo ya probado (P13): los competidores reales

Conteo ≈ con patrones revisados; solo 5 dejaron P13 vacía.

| Lo probado | ≈ n | Por qué falló, en sus palabras |
|---|---|---|
| Eventos, meetups, jornadas, desayunos | 53 | Grandes, de venta o de los de siempre. R012: «mucho ruido, muchas tarjetas, cero clientes». R005: «Me quedé en una esquina con la cerveza y me fui a la hora». R018: demo days, «mucho aplauso, cero inversión» |
| **Mensajes en frío** (LinkedIn, correo, Instagram) | 47 | De las 25 personas que dan cifras, salen **≈69 respuestas de ≈568 envíos (≈12 %)**: R003 3/30, R017 6 reuniones/80, R151 4/60, R167 5/50, R182 2/40, R195 3/30, R184 0/12… |
| Cursos, másteres, certificaciones | 34 | R083: curso de marca personal, «me pareció humo». R065: «un canvas muy bonito y cero contactos» |
| Candidaturas o CV masivos | 32 | R011 (en P12): «unas 150 candidaturas. Las entrevistas que salieron fue porque alguien me conocía» |
| Instagram y redes | 23 | Da visibilidad o clientes de particulares (R067: «400 seguidores, 1 paciente») |
| Publicar en LinkedIn | 19 | Algo de visibilidad. R152: «subieron las visitas al perfil pero conexiones útiles casi ninguna» |
| Ferias y congresos | 19 | Funcionan, pero son caras (R104, R165, R098) |
| Asociaciones y colegios | 14 | «Los de siempre». R039: «casi todos hombres de 55 que ya se conocían» |
| Plataformas de pago y agencias | 11 | **LinkedIn Premium solo lo menciona 1**: R039, «un mes y no le saqué partido». R104, agencia de exportación: «Tres reuniones y ninguna venta». R158, club de negocios para expatriados: «zero sales». R161: plataforma de freelancers, «compites por precio» |
| «Open to work» | 9 | **Atrae spam**. R024: «consultoras… con presencialidad». R078: academias. R173: intermediarios sin tarifa. R052: agencias para irse a Noruega |
| Programas de mentoring | 8 | Emparejamiento malo. R149: «un señor muy majo, pero que no entendía de qué le hablaba». R077: «mentora… de animación». R015: «tres sesiones y se quedó en nada». R006: «un mentor de pago… que no había entrevistado nunca a nadie» |
| Aceleradoras | 5 | «Bien para la red, mal para la agenda» (R018) |

**Lo que sí funcionó** (≈26 lo mencionan): **una presentación de un excompañero, otro fundador o un cliente**, y **los formatos pequeños**.
- R017: de 80 correos en frío salió 1 inversión; «Lo que funcionó de verdad fueron las presentaciones de otros fundadores».
- R196: escribió a 15 contactos *propios* y le contestaron **9**, frente al ≈12 % de los mensajes en frío.
- R020: a 40 personas con su misma trayectoria, «Contestaron bastantes».
- R075: una quedada de 15 personas, «lo más útil del año».
- R177: un grupo de cinco fundadoras.
- R016: «Small dinners work much better».

HIPÓTESIS: el competidor real no es LinkedIn. Es **el amigo que te presenta** y **la cena pequeña**: funcionan, pero no escalan y no las tiene quien llega de fuera, quien cambia de sector o quien está en una isla.

---

## 7. Tres conceptos de producto (salen de los datos)

### Concepto 1: «Puente», la ruta cálida hacia quien decide

**Problema**
- El mensaje en frío obtiene ≈12 % de respuesta (≈69 de ≈568 envíos en 25 personas con cifras).
- La mitad de los saturados solo contesta si viene por alguien en común (16 de 34).
- 41 de 200 lo piden como herramienta principal y 54 si se suma el tipo secundario.

**Usuario**
- Fundadores que buscan inversores: R016, R017, R018, R095, R102, R120, R122, R176, R195.
- Autónomos y pymes que buscan clientes, importadores o distribuidores: R104, R118, R158, R160, R163, R164.
- Empleados que buscan cambio con una empresa objetivo: R007, R026, R036, R129, R155.

**Qué hace**
1. Tú das el objetivo: una empresa, un tipo de fondo o un perfil de cliente.
2. Puente busca el camino más corto y fuerte de tu red hasta él. Usa:
   - relaciones con cercanía y confianza para pedir ayuda;
   - excompañeros con fechas solapadas;
   - quien dijo en P22 que se ofrece a presentar (109 de 200).
3. Redacta para el intermediario una petición de presentación de 3 líneas, fácil de reenviar. R036: «que la intro fuera fácil de pedir».

**Quién paga y cuánto (P18)**
- Entre las 54 que lo piden, pagarían 32: **19 pagarían 10 € o más** y 5 más de 30 €. La empresa pagaría en otros 6 casos.
- Entre fundadores y autónomos de W/E (35), pagarían 24, y **17 de ellos 10 € o más**.
- B2B: recruiters y responsables que contratan («quién de mi red conoce al candidato»: R151, R167, R198) y desarrollo de negocio en pymes (R146, R163).

**Por qué ahora:** la IA genérica ha llenado los buzones (91 de 200 reciben mensajes de IA a menudo) y ha hundido el valor del mensaje en frío. La presentación es lo único que la IA no fabrica (R122). Lo que la IA sí puede hacer ahora es **cruzar** historiales, relaciones y objetivos, y redactar la petición al intermediario.

**Demo en directo (3 min)**
- Se elige R026, que quiere entrar en energía y ha escrito a 15 personas con 4 respuestas.
- Se cruzan sus empresas objetivo (P26) con `relaciones` (cercanía «Fuerte» o «Media» y confianza «Sí») y con `historial_laboral` (solapamientos).
- Sale la cadena «tú → X (excompañera, confianza Sí) → Y (dentro de la empresa)».
- Se genera el texto para X y se comprueba contra la P25 de Y.
- Segunda pasada con R017 o R018: fondos y quién de la red los conoce.

**5 personas con P19 = Sí para entrevistar:** R016, R018, R026, R104, R122. Reservas: R036, R095, R176, R198.

### Concepto 2: «¿Te contestaría?», el evaluador de primeros mensajes según el receptor

**Problema**
- 91 de 200 reciben mensajes que suenan a IA a menudo o casi siempre, y ≈79 los descartan.
- A la vez, 112 usan la IA, y los que escriben en frío ven cómo cae su tasa de respuesta (R151, R167).
- Las causas de descarte se pueden comprobar: halago genérico (≈52), plantilla (≈59), nombre mal (≈21), desajuste con el perfil (≈22), venta (≈74).

**Usuario**
- Quien escribe en frío por necesidad: ≈47 lo mencionan en P13.
- Quien se bloquea: 29 con N como tipo principal o secundario.
- **Quien escribe en volumen para contratar**: 8 recruiters y 32 personas que contratan.

**Qué hace**
1. Puntúa un borrador contra las 10 reglas de §3.
2. Lo puntúa también contra **la P25 literal del receptor**.
3. Marca las señales de descarte.
4. Devuelve qué falta: «no dices cómo estáis conectados», «no pides nada concreto», «“impresionante trayectoria” es la frase que 52 personas asocian a una plantilla».
5. **No escribe por ti.** Te obliga a aportar el dato específico. Así responde a R182 («the grammar was never the problem»).

**Quién paga y cuánto (P18)**
- **La persona sola, poco**: N son 0 pagadores de 8, y la mayoría de juniors no paga.
- El pagador es **B2B**:
  - equipos de talent acquisition y quien contrata: 18 de 32 pagarían, 12 de ellos 10 € o más, y 6 lo cargarían a la empresa;
  - recruiters: 5 de 8 pagarían, aunque casi todos hasta 10 €;
  - ventas y desarrollo de negocio (R146: «si suenas a robot, te queman»).
- HIPÓTESIS: una licencia por puesto para equipos de selección. Para la persona, gratis.

**Por qué ahora:** la tensión es nueva y medible. 51 de 200 usan la IA *y* descartan lo que suena a IA. Los recruiters ya han visto caer sus tasas de respuesta.

**Demo en directo (3 min)**
1. Se pega un mensaje típico («Me ha impresionado tu trayectoria…, ¿tienes 30 min para una llamada?») dirigido a R023, un CTO que contrata y recibe más de 50 al mes.
2. Sale una puntuación baja, con sus señales y la P25 de R023 («Que me lo presente alguien de confianza… salvo que sea alguien de ML que se ha currado el mensaje»).
3. Se reescribe con una persona en común sacada de `relaciones` y una pregunta concreta de ML, y la puntuación sube.
4. Extra: ese mismo mensaje se pasa contra las 200 P25 para enseñar a cuántas personas les funcionaría.

**5 personas con P19 = Sí:** R151, R167, R198 (recruiters que escriben en volumen), R162 y R188 (juniors que se bloquean). Reserva: R156.

### Concepto 3: «Ya lo hizo», 20 minutos con quien ya hizo tu cambio

**Problema**
- 62 quieren un mentor y 41 quieren hablar con alguien de dentro antes de la entrevista (P10).
- 35 piden «gente que ya hizo mi cambio» y 10 «alguien de dentro» (P17 B e I, contando tipos secundarios).
- Los programas de mentoring fallan porque emparejan mal (R008, R015, R077, R149, R157). LinkedIn no deja buscar por trayectoria (R032).
- Del otro lado, ≈140 de 200 se ofrecen a mentorizar justo en transiciones vividas, y **107 reciben 5 mensajes al mes o menos**.

**Usuario**
- Quien cambia de carrera o de sector, sobre todo empleados que buscan cambio (37 en W/I/B).
- Extranjeros que homologan.
- Juniors.
- Del lado de la oferta, senior individuales ociosos (42 de 79 senior reciben 5 o menos).

**Qué hace**
1. Empareja por **transición**, no por puesto. Lee el historial («farmacia → biología computacional», «tienda → central», «visitadora → MSL») y la P22b, en texto libre.
2. Propone **una persona y una petición acotada de 20 minutos**, redactada según la P25 del mentor.
3. Prioriza a quien está «2-3 años por delante» (R011) y tiene poco volumen de mensajes, en lugar del ejecutivo saturado.

**Quién paga y cuánto (P18)**
- Poco a nivel individual: de las 44 personas en B o I, pagarían 14 y 6 de ellas 10 € o más. Entre las 41 de «preparar entrevista con alguien de dentro», 22 pagarían, sobre todo hasta 10 €.
- Excepción: el tipo I («alguien de dentro»), 5 de 8 pagarían y 3 entre 10 y 30 €.
- B2B, HIPÓTESIS: RR. HH. o formación (L&D) que ya pagan programas internos de mentoring que fallan (R008, R015, R157 están entre las 19 de «solo si paga mi empresa»), y escuelas, bootcamps o asociaciones profesionales (no está en los datos).

**Por qué ahora:** emparejar por trayectoria exige leer historiales y texto libre, que es justo lo que un LLM hace bien. Antes había que hacerlo a mano y no escalaba.

**Demo en directo (3 min)**
1. Se toma a R051, médico de familia que quiere pasar a la industria farmacéutica y escribió 15 mensajes con 2 respuestas.
2. El sistema lee los historiales y la P22b, y propone a R057 («Pasar de visitadora médica a MSL») y a R056 (MSL viniendo de biotecnología).
3. Enseña sus P25:
   - R056: «que pregunte algo concreto, tipo cómo es un día de MSL, no un “ayúdame a entrar en farma”»;
   - R057: «si es gente joven que quiere entrar de MSL y se ha molestado en saber qué hacemos».
4. Genera la petición de 20 minutos que cumple esas condiciones.
5. Segunda pasada con R058 (farmacia → biología computacional).

**5 personas con P19 = Sí:** R004, R033, R051, R128, R141. Reservas: R029, R058, R097.

**Nota de síntesis (HIPÓTESIS):** los conceptos 1 y 2 encajan como un solo producto: Puente encuentra el camino, y el evaluador garantiza que la petición al intermediario y al destinatario cumple las reglas de §3. El concepto 3 es el mismo motor aplicado a la oferta de mentoría ociosa. Si hay que elegir uno para el MVP, **el 1, por disposición a pagar (17 de 35 pagarían 10 € o más en su segmento) y por uso directo de `relaciones`, `historial_laboral` y P26**.
