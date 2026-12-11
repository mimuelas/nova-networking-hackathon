# Análisis de problemas: encuesta de networking (200 personas)

**Fuente:** `kit/json/respuestas.json` del kit. Leídas las 200 filas completas (P2, P4, P7-P13 + perfil), extracto en `analisis/salidas/problemas/extracto-problemas.txt`.
**Método:** cada persona asignada a mano a uno o varios problemas tras leer su fila (no por palabras clave). Recuentos, perfiles, P14/P15 y P18 calculados con `analisis/scripts/problemas/analyze.py` sobre esa asignación (salida: `analisis/salidas/problemas/recuentos-problemas.txt`). Las secciones 3 y 4 añaden un recuento auxiliar **por palabras clave** (`analisis/scripts/problemas/keyword_counts.py`, salida `analisis/salidas/problemas/aux-problemas.txt`), marcado como aproximado.
**Aviso del propio kit:** las respuestas son simuladas sobre trayectorias reales; todo esto son hipótesis que hay que contrastar con personas reales, no validación.

Base de comparación (200): satisfacción con la red P14 = 2,50 · comodidad P15 = 2,96 · viven en Madrid o Barcelona 76 de 200 · pagarían (P18 «Sí», cualquier tramo) 81 de 200; «solo si paga mi empresa» 19; «No» 100.

---

## 1. Taxonomía de problemas (9)

Una persona puede estar en varios: 16 personas en 1 problema, 74 en 2, 83 en 3 y 27 en 4.

| # | Problema | N de 200 | P14 | P15 | Pagaría (individuo) | P19 = Sí |
|---|---|---|---|---|---|---|
| P8 | Eventos y comunidades: no sirven (8a) o no puedo ir (8b) | 94 (8a: 54 · 8b: 48) | 2,61 | 3,07 | 42 de 94 | 38 |
| P9 | Negocio: clientes, socios, inversión, talento | 77 | 2,64 | 3,29 | 39 de 77 | 30 |
| P6 | Al vacío: mensajes sin respuesta y contactos que no avanzan | 66 | 2,36 | 3,20 | 34 de 66 | 35 |
| P3 | Perfil que no se traduce al cambiar de rumbo | 65 | 2,46 | 2,71 | 21 de 65 | 23 |
| P7 | Apuro de pedir y de venderse | 56 | 2,29 | **2,30** | 19 de 56 | 21 |
| P2 | Red en el sitio equivocado | 53 | **2,26** | 3,11 | **30 de 53** | 27 |
| P1 | Mercado oculto | 38 | 2,29 | 2,74 | 12 de 38 | 14 |
| P5 | Nadie a quien preguntar (orientación de dentro) | 38 | 2,39 | 2,74 | 14 de 38 | 19 |
| P4 | Edadismo 45+ | 34 | 2,56 | 2,76 | 10 de 34 | 12 |

### P1. Mercado oculto (38 de 200)
**Definición:** las oportunidades (puestos, proyectos, plazas) no se publican; se reparten por «quién te presenta» y quien está fuera del círculo ni se entera.
**Ids:** R001 R003 R010 R011 R024 R036 R037 R043 R055 R056 R057 R058 R059 R060 R076 R077 R078 R080 R085 R088 R090 R091 R092 R101 R105 R109 R116 R117 R120 R147 R159 R167 R179 R180 R184 R188 R191 R192
**Citas:**
- R001: «En arquitectura no hay bolsa de empleo como tal, todo va por contactos, y mis contactos están en otro país.»
- R036: «el VC es un mundo muy cerrado y todo va por 'quién te presenta'. Si no te presentan, no existes.»
- R088: «las convocatorias de las fundaciones salen con diez días de plazo y ya tienen nombre.»
- (R192, P8): «Aquí no hay comunidades, hay cuadrillas. Si no eres de la cuadrilla, no te enteras de nada.»

**Qué han probado (P13) y por qué no funcionó:** CV y portfolio en frío (R003: 30 estudios, 3 respuestas; R076: «Mandar CV y reel a productoras de series: cero»; R105: CV en mano en tres bodegas, «Ni una llamada»), alertas y portales (R088: «En dos años, tres ofertas en Sevilla»), «open to work» que atrae ETT y cursos (R101). Lo que sí funcionó: estar físicamente en el sitio informal (R076: «quedarme a la copa de después»; R060: feria con el CV impreso, «Mejor que 30 candidaturas online») o una recomendación (R090).

### P2. Red en el sitio equivocado (53 de 200)
**Definición:** su red existe, pero está en otro país, otra ciudad o se ha congelado (migración, retorno, mudanza, años en remoto o en la administración); localmente empiezan de cero.
**Ids:** R001 R005 R007 R009 R012 R013 R014 R026 R027 R036 R039 R043 R047 R048 R051 R059 R060 R071 R074 R075 R080 R081 R084 R086 R087 R102 R105 R106 R109 R111 R116 R117 R120 R129 R131 R132 R137 R140 R142 R152 R154 R156 R158 R168 R174 R177 R180 R181 R182 R183 R184 R185 R187
**Subsegmentos (asignación manual):** personas extranjeras afincadas en España 29 · retornados (del extranjero o tras años fuera) 14 · mudanza dentro de España 7 · aislamiento por remoto u otra causa 3. De los 53, 10 trabajan en remoto para una empresa de fuera (R001 R014 R039 R074 R156 R168 R182 R183 R184 R187).
**Citas:**
- R013: «Empezar de cero pasados los 40 en otro país. Allá tenía una red de 15 años; acá nadie sabe quién soy.»
- R156: «yo cada día encuentro personas para otras empresas, hago sourcing, escribo a candidatos... pero para mí misma en Valencia no conozco casi nadie.»
- R026: «me fui tres años y al volver mi red de Madrid estaba congelada.»

**Qué han probado:** clases de idioma e intercambios (R181: «fun, not useful for work»), clubs de expats de pago (R158: «zero sales so far»), LinkedIn Premium (R039: «no le saqué partido»), grupos de su comunidad de origen, que son de «papeles y pisos» (R007) o acaban en burbuja (R183: «acabo siempre con franceses»). Funcionó: un evento pequeño (R007: «unas 20 personas»), pádel (R106), un café con alguien de dentro tras mensaje (R183).

### P3. Perfil que no se traduce al cambiar de rumbo (65 de 200)
**Definición:** quieren cambiar de sector o de rol y su experiencia no se lee fuera: les falta la «etiqueta» (título, sector, «experiencia corporativa»), les encasillan o su red es monocultivo del sector que quieren dejar.
**Ids:** R004 R007 R013 R020 R025 R028 R032 R033 R034 R035 R037 R038 R047 R051 R052 R054 R058 R059 R060 R063 R070 R071 R077 R083 R086 R089 R097 R099 R101 R105 R110 R111 R112 R114 R115 R117 R124 R125 R126 R129 R130 R133 R134 R135 R136 R137 R138 R140 R141 R142 R144 R145 R149 R150 R151 R153 R154 R155 R159 R164 R165 R169 R193 R197 R199
**Citas:**
- R114: «En uno llegué a la final y me dijeron que me faltaba experiencia corporativa. Nadie me explicó qué significa eso exactamente.»
- R033: «Mi red es un 90% auditores. Muy útil para hablar de NIIF, no tanto para cambiar de vida.»
- R142: «Para la gente de las plantas grandes yo era el de la contrata, no un ingeniero.»

**Qué han probado:** cursos y másteres para «tener el papel» (R038 modelización financiera, R126 fotovoltaica, R141 GMP, R115 marketing digital), headhunters que solo ofrecen lo mismo (R028, R033, R129, R135), candidaturas que mueren en el filtro (R130, R197: «Solo me llaman para tienda»). Funcionó: hablar con alguien que ya hizo ese salto (R141: «hablar con mi ex compañera de farma, que me ha ayudado muchísimo»; R020 escribió a 40 personas que venían de la ciencia: «Contestaron bastantes»).

### P4. Edadismo 45+ (34 de 200)
**Definición:** a partir de 45-50 se sienten invisibles en procesos y eventos, y los canales nuevos (LinkedIn, Instagram, vídeo) les resultan ajenos.
**Ids:** R002 R012 R016 R019 R034 R047 R049 R052 R057 R063 R074 R078 R079 R083 R093 R100 R101 R105 R108 R113 R119 R125 R127 R130 R141 R148 R153 R166 R170 R171 R179 R194 R199 R200
**Citas:**
- R200: «El edadismo, que nadie reconoce pero existe. Mandas mensajes, te dejan en visto y a los tres meses ves que han contratado a un junior.»
- R052: «a partir de cierta edad no te ven como alguien a quien contratar, te ven como alguien a quien invitar a dar una charla.»
- R153: «Voy a un afterwork y soy el abuelo.»

**Qué han probado:** un perfil de LinkedIn hecho por un hijo o una hija (R042, R063, R093, R108, R127), «open to work» que solo atrae cursos o agencias (R034, R052, R078), curso de marca personal (R083: «me pareció humo»). Funcionó: comidas uno a uno con antiguos compañeros (R083) y publicar trabajo concreto (R171, R200: «tres contactos serios en dos meses»).

### P5. Nadie a quien preguntar (38 de 200)
**Definición:** no tienen a alguien con experiencia relevante que les diga la verdad (qué buscan dentro, qué hacen mal, cómo se crece); la mentoría disponible es genérica, de pago o mal emparejada.
**Ids:** R004 R006 R008 R009 R015 R023 R026 R027 R029 R031 R040 R046 R051 R054 R055 R065 R077 R081 R082 R092 R095 R097 R103 R108 R110 R114 R126 R128 R134 R136 R149 R157 R162 R165 R166 R187 R189 R190
**Citas:**
- R006: «Pides ayuda y te dicen 'pásame el CV y te refiero' y ya. No es eso, yo quiero entender qué hago mal.»
- R008: «la mentoría se ha convertido en un negocio. Todo el mundo te ofrece sesiones de pago y los que de verdad saben no tienen tiempo.»
- R051: «No sé si piden inglés perfecto, un máster, experiencia en ensayos... y cada uno me dice una cosa.»

**Qué han probado:** programas de mentoría con emparejamiento por disponibilidad, no por trayectoria; los 7 casos fallan por lo mismo (R015 «un mánager de otro país… se quedó en nada», R077 «una mentora majísima pero de animación», R149 «un señor muy majo, pero que no entendía de qué le hablaba», R157 «alguien de banca muy majo pero de otro mundo», R008 y R004 «gente de EE. UU.», R006 «un mentor de pago muy majo que no había entrevistado nunca a nadie»). R029: un proceso «salió mal porque no sabía nada de la empresa por dentro».

### P6. Al vacío: mensajes sin respuesta y contactos que no avanzan (66 de 200)
**Definición:** escriben (mensajes, CV, decks) y no contesta nadie, o hay café y «hablamos» y luego nada. Afecta a los dos lados: también a quien contrata o vende.
**Ids:** R002 R003 R007 R010 R011 R016 R017 R018 R021 R025 R026 R030 R032 R036 R038 R051 R053 R055 R058 R062 R073 R075 R076 R081 R084 R086 R087 R089 R093 R095 R097 R099 R104 R114 R118 R121 R122 R125 R126 R130 R132 R137 R139 R151 R152 R154 R155 R156 R158 R160 R161 R165 R167 R170 R176 R178 R182 R184 R186 R188 R189 R190 R193 R195 R198 R200
**Tasas de respuesta en frío que reportan (P13):** R011 1 de 10 · R026 4 de 15 · R038 2 de 10 · R051 2 de 15 · R058 4 de 20 · R081 2 de 15 · R132 1 de 5 · R137 3 de 10-12 · R151 4 de 60 · R161 5 de 40 · R167 5 de 50 · R182 2 de ~40 · R186 3 de 40 · R195 3 de 30 · R095 3 de 25 · R017 6 reuniones de 80 correos. Contraste: R196 escribió a 15 **contactos propios**: «contestaron 9 y salieron dos procesos».
**Citas:**
- R058: «Los mensajes en frío. Escribo, me lo curro, y silencio.»
- R167 (recruiter): «escribo a 50 desarrolladores y me contestan cinco. Como todo el mundo les manda lo mismo hecho con IA, cuesta un montón que te lean.»
- R176: «Llevo dos años oyendo 'qué bonito lo que hacéis' y ni un euro.»

**Qué han probado:** plantillas («fatal», R167 y R186), comentar en LinkedIn a diario (R152: «subieron las visitas… conexiones útiles casi ninguna»). Funciona: mencionar algo concreto o a alguien en común (R075: «Escribir directamente va mejor si menciono a alguien en común»; R167: «mensajes cortos mencionando algo de su GitHub»).

### P7. Apuro de pedir y de venderse (56 de 200)
**Definición:** vergüenza a escribir a desconocidos, sensación de molestar o de mendigar, rechazo ético a «venderse»; es el grupo con menor comodidad (P15 = 2,30 frente a 2,96 de media).
**Ids:** R004 R005 R009 R021 R025 R026 R027 R031 R034 R038 R041 R042 R046 R052 R054 R055 R056 R059 R062 R066 R079 R082 R085 R087 R088 R089 R090 R091 R100 R103 R110 R126 R127 R128 R133 R135 R141 R146 R150 R154 R156 R160 R161 R162 R166 R169 R178 R179 R180 R185 R187 R188 R191 R196 R197 R198
**Citas:**
- R150: «Me paso días redactando un mensaje y al final no lo mando.»
- R091 (en catalán): «Porto vint anys corregint els textos dels altres i no sé escriure un missatge per dir 'contracta'm'.»
- R066: «hacer networking para conseguir pacientes me parece un poco feo, éticamente. No quiero ser un vendedor. Pero si no lo hago, no como.»

**Qué han probado:** en muchos casos nada, o abandonan en la puerta (R150: «llegué a la puerta y me di la vuelta»; R009 y R005, meetup sola sin hablar con nadie; R196 tardó una semana en poner «open to work»). R056 consiguió su puesto pidiendo un referido «y casi no lo hago por vergüenza».

### P8. Eventos y comunidades: no sirven o no puedo ir (94 de 200)
**8a. No sirven (54):** R004 R005 R012 R015 R016 R017 R019 R020 R021 R023 R025 R027 R030 R032 R035 R039 R040 R041 R045 R048 R052 R053 R058 R064 R068 R071 R073 R083 R094 R096 R097 R098 R104 R106 R107 R118 R123 R124 R129 R131 R133 R134 R135 R143 R145 R148 R153 R155 R158 R169 R173 R181 R183 R187
**8b. No puedo ir: horario, turnos, cuidados, distancia (48):** R001 R014 R018 R028 R029 R037 R044 R052 R053 R054 R061 R065 R072 R077 R094 R098 R100 R103 R107 R108 R109 R114 R115 R121 R123 R124 R127 R128 R132 R136 R138 R139 R141 R144 R147 R148 R152 R159 R164 R168 R175 R182 R185 R189 R192 R193 R194 R195
**Citas:**
- R012: «mucho ruido, muchas tarjetas, cero clientes.»
- R106: «Mucho proveedor de software disfrazado de comunidad. Vas a una mesa redonda y acaba siendo una demo.»
- R121: «Eran a las 9 de la mañana y yo había cerrado a la 1. Fui dos veces y lo dejé.»
- R147: «Que estando embarcado no existes.»

**Qué han probado:** eventos grandes, demo days y ferias («mucho aplauso, cero inversión», R018), apuntarse a todo y no ir (R014, R037: «Me he apuntado a mil cosas más a las que luego no voy»). Funciona lo pequeño y repetido (detalle en la sección 3).

### P9. Negocio: clientes, socios, inversión y talento (77 de 200)
**Definición:** el reto es comercial, no de carrera: autónomos que necesitan cartera, fundadores que buscan ronda o socio, gente que contrata. Todos dependen del boca a boca y no saben escalarlo.
**Ids:** R002 R012 R013 R016 R017 R018 R022 R039 R041 R042 R044 R045 R048 R049 R050 R057 R062 R064 R065 R066 R067 R068 R069 R075 R079 R082 R084 R085 R086 R087 R091 R093 R094 R095 R096 R098 R099 R100 R102 R104 R107 R113 R118 R119 R120 R121 R122 R125 R143 R144 R146 R151 R157 R158 R160 R161 R162 R163 R164 R165 R167 R170 R171 R172 R173 R174 R175 R176 R177 R178 R182 R186 R194 R195 R198 R199 R200
**Desglose por objetivo P10 dentro de los 77:** conseguir clientes 51 · proveedores o partners 27 · cofundador o socio 20 · contratar talento 16 · levantar inversión 12. Recoge a 39 de los 41 autónomos/freelance (P1).
**Citas:**
- R158 (en inglés): «My edge is that I know how Canadians and Americans think about buying abroad, but they don't know I exist.»
- R173: «todos mis proyectos han llegado siempre por gente que conozco, y esa gente se está jubilando o ya no está en las consultoras.»
- R017 (P13): «Para la semilla mandé unos 80 correos en frío a fondos: 6 reuniones, 1 inversión. Lo que funcionó de verdad fueron las presentaciones de otros fundadores.»

**Qué han probado:** web y ficha de Google (R044: «solo preguntan precio»; R049: «Nada»), Instagram (R067: «400 seguidores, 1 paciente»; R094: trae clientes «pero me come la vida»), plataformas que cobran comisión o hacen competir por precio (R066, R161, R194), agencias de exportación (R104), correos en frío a empresas (R099, R118, R198), clubs de pago (R118, R158). Funciona la **derivación cruzada entre profesionales que atienden al mismo cliente**: R066 «Presentarme en persona a médicos de la zona es lo que mejor me ha ido, con diferencia»; R048 una asesoría fiscal le deriva clientes de laboral; R099 una abogada de extranjería la llama directamente; R044 un gestor que se jubila le pasa clientes.

---

## 2. Quién tiene cada problema

| Problema | Perfil dominante (recuentos dentro del grupo) | Grandes ciudades* |
|---|---|---|
| P1 Mercado oculto (38) | Cultura y medios 10, hostelería y turismo 5; intermedios 17; «empleado y buscando cambio» 23; 25-34 años 17 | 13 de 38 |
| P2 Red en sitio equivocado (53) | Tecnología 9, finanzas 7; **senior 23**; ocupados (21 + 16 buscando cambio); 25-44 años 42 | 20 de 53 |
| P3 Perfil que no se traduce (65) | **Industria y energía 14**, finanzas 8, cultura 8; intermedios 28, seniors 22; «buscando cambio» 38 | 24 de 65 |
| P4 Edadismo (34) | Cultura 7; seniors 25; **autónomos 13** y buscando cambio 12; 45-54 años 22, 55+ 11 | 13 de 34 |
| P5 Nadie a quien preguntar (38) | Repartido; **juniors 12** y seniors 12; buscando cambio 21 | 17 de 38 |
| P6 Al vacío (66) | Cultura 12, **marketing y RR. HH. 10**; juniors 20; buscando cambio 23, autónomos 15, fundadores 8 | 27 de 66 |
| P7 Apuro (56) | Cultura 10; todas las edades (25-34: 20, 45-54: 15); buscando cambio 24, autónomos 12 | 23 de 56 |
| P8 Eventos (94) | Tecnología 16, industria 12; seniors 39; 8b: industria 9, hostelería 7, 35-44 años 20 | 39 de 94 |
| P9 Negocio (77) | Cultura 17, marketing y RR. HH. 9; **autónomos 39**, fundadores 14; seniors 34, C-level 9 | 23 de 77 |

\* Madrid o Barcelona; base 76 de 200.

### Segmentos nítidos

- **Recién llegados y retornados** (P2): 29 extranjeros afincados + 14 retornados + 7 mudanzas internas. Son el grupo con peor red (P14 = 2,26) y el que más pagaría (30 de 53, frente a 81 de 200 en la base). Los grupos de su comunidad de origen sirven para «papeles» (R001, R007, R039, R051, R102, R144, R152, R156), no para trabajo.
- **Quien cambia de sector** (P3): 65. Muy marcado en industria (automoción o petroquímica hacia renovables o farma: R126, R127, R128, R141, R142), sanidad hacia industria (R051, R052, R053, R054), academia hacia empresa (R058, R059, R060, R065) y tienda hacia oficina central o B2B (R114, R115, R197).
- **Quien busca en secreto** (12): R029 R031 R045 R050 R071 R072 R083 R112 R129 R139 R155 R179. R112: «No puedo poner lo de abierto a trabajar porque lo ven mis jefes.» R071 (funcionaria): «no puedo ir pidiendo trabajo a quien depende de mis informes.» Ciudades o sectores pequeños: R129 «en Zaragoza en renovables nos conocemos todos»; R139 en Sevilla, «si mueves ficha se entera todo el mundo».
- **Sectores sin ofertas públicas** (P1): audiovisual (R076, R077, R078, R080), cultura y patrimonio (R088, R090, R188), deporte (R010, R116, R117), VC y PE (R036, R037), editorial (R091, R092), farma (R056, R057), arquitectura (R001, R003, R184), vino (R105), tercer sector (R179, R180). **Solo 13 de los 38 viven en Madrid o Barcelona**: en ciudades medianas y pequeñas el filtro es la «cuadrilla» o el «¿y tú de quién eres?» (R167, R192, R102, R086).
- **Autónomos que buscan clientes** (P9): 39 de 41 autónomos. Subsegmento muy claro: **profesionales que viven de la derivación** (psicología R066 y R067, fisioterapia R068 y R069, laboral y gestoría R044 R048 R049, intérpretes y traductores R098 R099 R100, asesoría financiera R041 R042, eventos R118 R119, inmobiliaria R158 R160).
- **Vuelta al mercado tras cuidados o maternidad** (5): R110 (5 años fuera: «nadie te pregunta por qué, simplemente no te llaman»), R123, R139, R164, R175 («cuando estás fuera seis meses desapareces del radar»).
- **Despido o cierre reciente** (7): R011 R016 R170 R173 R196 R197 R198. R197: «No le he contado a casi nadie que estoy en paro».
- **Mujeres en entornos masculinos** (14): R015 R037 R071 R097 R107 R117 R123 R133 R136 R144 R148 R149 R150 R164. R164: «Al principio me confundían con la de marketing o con la intérprete.»
- **Turnos y horarios atípicos** (dentro de 8b): sanidad (R052, R053, R054), hostelería (R103, R121), retail (R114, R115, R159), industria a turnos (R127, R136), marina (R147), obra (R132, R144).
- **Lejos de donde pasan las cosas**: islas (R108, R109, R187, R186), rural (R193, R194, R195), ciudades pequeñas (R065 Salamanca, R098 y R100 Granada, R141 Tarragona, R191 León, R192 Teruel).

---

## 3. Qué falla en comunidades y eventos (P7, P8) y qué conexiones sí funcionaron (P4)

### Fallos de las comunidades (P8; recuento aproximado por palabras clave, 10 respuestas vacías)
| Fallo | ~N | Ejemplo |
|---|---|---|
| Vendedores y proveedores colados | 38 | R040: «Mucho proveedor colándose en los eventos (software, consultoras, bancos...)» |
| Siempre los mismos / corrillos / endogamia | 33 | R004: «la otra mitad gente que ya se conoce. Cuesta meterse en los corrillos.» |
| Desajuste demográfico (edad, género, nivel) | 31 | R021: «en los meetups los seniors no se acercan a hablar con nosotros.» |
| Tablón de ofertas, ruido, grupos muertos | 27 | R078: «Los grupos están muertos o solo se usan para felicitar cumpleaños.» |
| Online global, nadie local | 18 | R014: «ni haces amigos ni contactos.» |
| Competencia y recelo entre miembros | 18 | R098: «como todas buscamos los mismos clientes, hay cierto recelo a compartir contactos.» |
| Charla sin conversación | 14 | R087: «acaban y cada uno a su casa, no sales con un contacto.» |
| Pares igual de perdidos | 12 | R092: «nos ayudamos pero no nos contratamos.» |
| Grupos de migrantes solo para trámites | 8 | R051: «se habla casi solo de trámites y de guardias» |

**Patrón de fondo (HIPÓTESIS):** las comunidades se forman por **identidad** (mismo colegio profesional, misma nacionalidad, mismo bootcamp), y lo que la gente necesita es un **puente** hacia otro grupo (otro sector, otra ciudad, el cliente). Por eso R144 dice del grupo de mujeres en construcción que «casi ninguna es empresaria, somos técnicas», y R059 del suyo que «estamos todos en la misma situación, nadie tiene contactos en empresa».

### Cómo surgieron las conexiones que sí funcionaron (P4 + P13)
Lectura cualitativa de las 200 filas (19 dicen no haber conectado con nadie nuevo):

1. **Un motivo concreto que no es «hacer networking»**: un trabajo compartido, una duda o una avería. R029: «ella me escribió después para preguntarme una cosa y nos tomamos un café»; R150: «Surgió en una avería de un horno»; R054 conoció a quien la formaba en el software nuevo y «Le pedí el LinkedIn ahí mismo»; R123: una técnica «vino a hacer una prueba en una de nuestras fincas». R187 lo pide así: «Prefiero que me presenten con un motivo concreto.»
2. **Presentación de un tercero de confianza** (~31 por palabras clave): R163 conoció a un distribuidor porque «me lo presentó un colega de otra empresa vasca que ya trabaja con él»; R017, R018 y R122 levantaron dinero solo con presentaciones de otros fundadores; R152: «Lo que mejor me funcionó fue pedirle a mi jefe que me presentara a gente.»
3. **Lazos dormidos que se reactivan**: excompañeros, promoción, antiguos jefes (es el mecanismo más frecuente en P4). R196 (9 de 15 contactos contestaron), R083 («Las comidas uno a uno con antiguas compañeras funcionan»), R060 («le escribí por WhatsApp después de años sin hablar y me pasó dos nombres»).
4. **El momento informal de después**: R076 «quedarme a la copa de después»; R081 «ir a presentaciones de informes y quedarme al café»; R084 «hablar con los directores después de la proyección».
5. **Grupos pequeños y recurrentes**: R007 (evento de ~20 personas), R075 (quedada de 15, «lo más útil del año»), R177 (grupo de cinco fundadoras al mes), R016 («Small dinners work much better»), R066 (intervisión mensual). Contraejemplo: R187 montó un meetup local, «vinieron 15 personas la primera vez y 4 la segunda».
6. **Vida cotidiana** (~24): vecinos, puerta del colegio, parque, pádel, bodas (R039, R074, R175, R106, R143). Surgen por casualidad y nadie las provoca. R074: «Nos conocemos de la puerta del colegio desde hace años y recién ahora hablamos de trabajo.»
7. **Contenido propio que atrae** (~9): R117 (Instagram), R200 (posts con IA), R081 («había leído cosas mías»).

**Implicación para producto (HIPÓTESIS):** lo que funciona combina **contexto compartido + motivo concreto + aval de un tercero**. Un producto que fabrique ese trío (por ejemplo: «X y tú coincidisteis en la empresa E en 2019; Y hizo el salto que buscas; X conoce a Y») replica los mecanismos 1 a 3. La pestaña `Relaciones` del kit (de qué se conocen, cercanía, «confianza_para_pedir_ayuda») permite calcular justo eso.

---

## 4. A quién quieren conocer (P11)

Ninguna descripción es vaga: la longitud media es de 164 caracteres, ninguna baja de 60 y unas 124 de 200 nombran una ciudad o región concreta. Casi todas combinan **rol + sector + lugar + motivo** (R126: «Ingenieros o ingenieras que hayan pasado de automoción a renovables en Galicia y me cuenten qué valoran de verdad en una entrevista»).

| Tipo de persona buscada (aprox. por palabras clave) | ~N |
|---|---|
| Decisores o gente de dentro de empresas o sectores objetivo | 108 |
| **Alguien que ya hizo el mismo salto o camino** («que haya pasado de X a Y», «como yo») | 73 |
| Clientes o profesionales que deriven | 37 |
| Pares para compartir o quedar, sin interés transaccional | 20 |
| Socio/a o cofundador/a | 19 |
| Inversores o publishers | 12 |
| Candidatos o talento | 11 |
| Mentor/a nombrada explícitamente | 9 (en P10, «Encontrar mentor/a» lo marcan 62) |

**Lo que destaca:** el perfil más pedido no es «alguien influyente» sino **alguien con la misma trayectoria unos años por delante**, a menudo con un rasgo identitario añadido: misma edad («Médicas de mi generación», R052), mismo género («Mujer si puede ser», R136), mismo origen («otra persona extranjera que haya empezado de cero aquí», R027) o la misma ciudad. Muchos piden además honestidad explícita: «sin anestesia» (R004), «con franqueza si mi edad es un problema» (R052), «la conciliación de verdad, no la del folleto» (R139).

---

## 5. Ranking: los 3 problemas con mejor base para un producto de hackathon

Criterio: frecuencia × intensidad (P14/P15 y tono de las citas) × segmento nítido × alguien pagaría.

### 1. Recién llegados y retornados: «mi red está en otro sitio» (P2, 53 de 200)
- **Por qué:** la peor red de todos los grupos (P14 = 2,26), el segmento más nítido (llegada a una ciudad, se ve en `cambios_recientes` y en `ciudad`) y **el que más pagaría: 30 de 53**, frente a 81 de 200 en la base. Su necesidad es concreta y se calcula con los datos: «quién en mi ciudad hace algo parecido a lo mío». R001, P17: «Que me dijera quién en mi ciudad hace algo parecido a lo mío y me presentara».
- **Quién paga (HIPÓTESIS):** el individuo (perfil senior y con empleo, 37 de 53 ocupados); también empresas que reubican o contratan en remoto (R075 contrata en una ciudad nueva) y servicios de relocation.
- **Entrevistas (P19 = Sí):** **R001** (arquitecta latinoamericana en Sevilla, remoto para EE. UU.), **R007** (PM senior extranjera en Barcelona, mensajes sin respuesta), **R137** (técnico eólico argentino en Pamplona, homologando), **R156** (recruiter ucraniana en Valencia: encuentra gente para otros, no para sí), **R184** (arquitecta que vuelve de Londres a Oviedo). Suplentes: R026, R074, R177, R181.

### 2. Autónomos que viven de la derivación: «mis clientes no saben que existo» (P9, 77; núcleo de 51 que buscan clientes)
- **Por qué:** 39 de los 41 autónomos tienen este problema, que les quita ingresos (R173 lleva meses sin proyecto; R091 ha perdido volumen por la IA). Pagarían 39 de 77, la segunda tasa más alta. Además, saben exactamente a quién necesitan: profesionales que atienden al mismo cliente final (psicólogo ↔ médicos de familia, laboralista ↔ asesoría fiscal, intérprete ↔ abogados de extranjería). El mecanismo que les funciona, la derivación cruzada, es **emparejable con datos** (sector + ciudad + P22 «Dar trabajo o encargos» / «Presentar a gente de mi red»).
- **Quién paga:** el propio autónomo, porque es inversión comercial, no gasto personal (HIPÓTESIS); también colegios profesionales o asociaciones que hoy cobran cuota y «te da[n] un sello y poco más» (R118).
- **Entrevistas (P19 = Sí):** **R044** (gestor en Murcia, busca laboralista para derivarse clientes), **R041** (asesora financiera en Sevilla, quiere «recomendarnos entre nosotros sin que sea un intercambio forzado»), **R012** (UX y accesibilidad en Málaga, busca agencias con clientes obligados por la normativa europea), **R118** (wedding planner en Barcelona, quiere entrar en eventos de empresa), **R173** (consultor SAP: su red de siempre se jubila). Suplentes: R094, R084, R198, R068.

### 3. Cambio de rumbo sin puente: «nadie traduce mi perfil y no conozco a quien ya lo hizo» (P3 + P5, núcleo P3 = 65)
- **Por qué:** es el problema más frecuente de carrera (65), se cruza con P5 (38), P6 y P1, y coincide con el tipo de persona más pedido en P11 (~73 «alguien que ya hizo el mismo salto»). El dato lo permite: `historial_laboral` dice quién pasó de un sector a otro y `relaciones`, quién puede presentarlo.
- **Riesgo:** individualmente pagarían poco (21 de 65). **Quién paga (HIPÓTESIS):** empresas en reestructuración como outplacement (R034, R057, R126, R141 y R169 hablan de ERE, ERTE o recortes), másteres y bootcamps cuya promesa es el cambio de sector, o el lado que contrata (R057, medical manager: «muchos perfiles buenos no llegan porque no conocen a nadie dentro»).
- **Entrevistas (P19 = Sí):** **R051** (médico de familia hacia industria o salud digital), **R126** (ingeniera de automoción en Vigo hacia renovables), **R058** (postdoc hacia biotech en Barcelona), **R114** (store manager hacia oficina central), **R141** (ingeniera de petroquímica de 48 años hacia farma en Tarragona). Suplentes: R033, R097, R110, R135, R071.

**Restricciones de diseño que cruzan los tres (HIPÓTESIS):**
- El 28 % tiene apuro de pedir (P7, 56 de 200, P15 = 2,30): el producto debe evitar que el usuario tenga que escribir «en frío» y darle un motivo concreto.
- Hay 12 personas que buscan en secreto: nada de «open to work» público.
- La saturación de mensajes hechos con IA castiga al que escribe genérico, y esto también lo sufren los recruiters.
- Para 48 personas el problema es poder ir: el formato no puede ser «un evento a las 19:00».

---

## 6. Sorpresas y contraintuiciones

1. **Los que más sufren no son los que pagarían.** Mercado oculto (12 de 38), edadismo (10 de 34) y apuro (19 de 56) pagarían por debajo de la base (81 de 200), mientras que recién llegados (30 de 53) y negocio (39 de 77) pagan más. La intensidad emocional no predice la disposición a pagar.
2. **Los recruiters tienen el mismo problema que los candidatos.** 7 personas que contratan (R062, R075, R151, R167, R170, R186, R198) se quejan de que nadie les contesta, por la saturación de mensajes hechos con IA. R170: «me quejaba de que los headhunters no contestaban, y ahora soy yo el que no da abasto». R156 y R157 (talent acquisition) tienen una red «enorme pero son todo candidatos». Saber hacer networking no basta.
3. **El mercado oculto es más de ciudad pequeña que de capital.** 25 de los 38 casos están fuera de Madrid y Barcelona; el filtro es la «cuadrilla» (Teruel, Euskadi, Donostia) o el «¿de quién eres?» (Murcia, Valencia).
4. **El problema no siempre es conocer a alguien, sino que la conversación no avance.** «Hablamos» y luego nada: R030 («Lo malo es el seguimiento»), R084, R121, R122, R155, R156, R176.
5. **La oferta de mentoría existe y quiere dar.** R148: «me habría encantado tener una mentora. Ahora me gustaría serlo yo»; R057 contrataría a gente buena «que no tenga a nadie que la recomiende». Los programas fallan por **cómo emparejan** (7 casos de mentor mal asignado), no por falta de mentores.
6. **Cuantos más mensajes en frío, menos respuesta; el contacto tibio multiplica.** El frío da entre 1 de 10 y 1 de 15 (R151: 4 de 60); los contactos propios, 9 de 15 (R196). Quien menciona algo en común sube la tasa (R075, R167).
7. **Estar cómodo haciendo networking no garantiza resultados.** Los fundadores e inversores tienen comodidad alta (P15 de 4 a 5 en R016, R017, R018, R122) y aun así se atascan: el cuello de botella es el acceso (la presentación tibia), no la timidez.
8. **Los grupos de inmigrantes atrapan en lo administrativo.** Al menos 8 los describen como de «papeles y pisos». Y la burbuja de expatriados (R182: «After 8 years here my network is still 90% foreigners») es un problema en sí, no una solución.
9. **El aislamiento del remoto bien pagado es real.** R014: «La soledad, aunque suene raro»; R187: «lo social, cero». Son seniors con buen sueldo, es decir, con capacidad de pago (HIPÓTESIS).

---

*Archivos de trabajo:* `analisis/salidas/problemas/extracto-problemas.txt` (extracto de las 200 filas), `analisis/salidas/problemas/recuentos-problemas.txt` (recuentos y perfiles por problema), `analisis/salidas/problemas/aux-problemas.txt` (recuentos por palabras clave), `analisis/scripts/problemas/` (los tres scripts).
