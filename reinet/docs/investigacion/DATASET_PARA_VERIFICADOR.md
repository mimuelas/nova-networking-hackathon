# El dataset, visto para el verificador de recruiters

Calculado el 12-dic-2026 sobre `kit_hackathon_networking/json/`. Scripts en `investigacion/scripts/` (`schema.py`, `verificador.py`, `strict.py`). Cada cifra lleva su campo. Las respuestas son simuladas y las empresas inventadas.

## Lo esencial

1. **Diana: 69 de 200** están empleados y buscan cambio (`p01_situacion_laboral`). Es el grupo más grande de la muestra.
2. **El dataset no sirve para decir qué empresa tiene más empleados expuestos**: el máximo es 2 dianas por empresa (5 empresas). Sirve para enseñar el mecanismo.
3. **Spiderman: 62 de 200** usan IA de forma habitual (`p20_usa_ia`) y además reciben mensajes con pinta de IA a menudo (`p21_mensajes_ia`).
4. **Nadie pide verificación.** «Verificar», «comprobar» o «identidad» salen en 0 de 200 respuestas abiertas. «Estafa» sale en 1 persona (R043). Lo que sí sale es confianza por presentación y hartazgo de plantillas.
5. **De los 80 que aceptan entrevista (`p19_acepta_entrevista`), 31 son diana.**

## 1. Campos

### `respuestas.json` (200 filas, 46 campos)

| Campo | Tipo | Ejemplo |
|---|---|---|
| `id` | texto | R001 |
| `fecha_respuesta` | fecha | 2026-11-18 |
| `nombre_ficticio` | texto | Marisol T. |
| `genero` | opción | Mujer |
| `edad_rango` | opción (5) | 35-44 |
| `ciudad` | texto (30 distintas) | Sevilla |
| `comunidad_autonoma` | texto (15) | Andalucía |
| `sector` | texto (117) | Arquitectura |
| `area` | opción (15) | Construcción e inmobiliaria |
| `rol_actual` | texto | Arquitecta de proyectos en remoto |
| `seniority` | opción (6) | Senior |
| `anos_experiencia_total` | número | 13 |
| `tipo_empresa` | opción (8) | Pyme (50-250) |
| `formacion` | texto | Grado en Arquitectura + máster |
| `trayectoria` | texto largo | «Arquitecta formada entre Latinoamérica y Sevilla…» |
| `cambios_recientes` | texto largo | «A principios de 2026 volvió a una constructora…» |
| `p01_situacion_laboral` | opción (7 usadas) | Empleado/a por cuenta ajena |
| `p02_situacion_detalle` | abierta | «Trabajo en remoto para una empresa de Estados Unidos…» |
| `p03_conexiones_nuevas_3m` | número | 2 |
| `p04_con_quien_te_has_conectado` | abierta | «Con una interiorista de Madrid…» |
| `p05_canales` | múltiple (`;`) | LinkedIn; Antiguos compañeros de trabajo |
| `p06_canal_mas_util` | opción | Antiguos compañeros de trabajo |
| `p07_comunidades` | abierta (194 llenas) | «Un grupo de WhatsApp de arquitectos…» |
| `p08_problemas_comunidades` | abierta (190) | «Se habla sobre todo de papeles…» |
| `p09_reto_profesional` | abierta | «Que toda mi carrera depende de una sola empresa…» |
| `p10_objetivos` | múltiple, hasta 3 | Conocer gente en mi ciudad; Aprender de gente de mi sector |
| `p11_conexiones_que_buscas` | abierta | «Arquitectos o project managers en España…» |
| `p12_mayor_frustracion` | abierta | «No hay bolsa de empleo, todo va por contactos…» |
| `p13_que_has_probado` | abierta (195) | «Fui a un par de actos del colegio…» |
| `p14_satisfaccion_red` | escala 1-5 | 2 |
| `p15_comodidad_networking` | escala 1-5 | 3 |
| `p16_horas_mes_networking` | número | 3 |
| `p17_herramienta_ideal` | abierta (193) | «Que me dijera quién en mi ciudad hace algo parecido…» |
| `p18_pagaria` | opción (5) | No |
| `p19_acepta_entrevista` | Sí / No | Sí |
| `p20_usa_ia` | opción (4) | Sí, de vez en cuando |
| `p20_detalle` | abierta (163) | «Una vez, para una carta a una constructora…» |
| `p21_mensajes_ia` | opción (4) | Alguna vez |
| `p21_detalle` | abierta (159) | «Algún mensaje de gente de EE. UU. vendiendo…» |
| `p22_puede_ayudar` | múltiple | Mentoría en mi campo; Presentar a gente de mi red |
| `p22_tema_mentoria` | abierta | «Trabajar en remoto desde España…» |
| `p23_contratando` | opción (4) | No decido yo, pero influyo |
| `p24_mensajes_mes` | opción (5) | 1-5 |
| `p25_que_te_hace_contestar` | abierta | «Que sea de arquitectura y vaya al grano.» |
| `p26_empresas_objetivo` | lista con id (191) | Marenta Hoteles (E036); Viventa (E032) |
| `idioma_respuesta` | es / en / ca | es |

### Las otras cuatro tablas

| Tabla | Filas | Columnas |
|---|---|---|
| `historial_laboral.json` | 788 | `persona_id`, `orden`, `empresa_id` (vacío en 83: cuenta propia), `empresa`, `descripcion`, `area`, `ciudad`, `puesto`, `inicio` (AAAA-MM), `fin` (vacío si sigue), `actual` (Sí/No) |
| `empresas.json` | 655 | `empresa_id`, `nombre` (inventado), `descripcion`, `area`, `tamano`, `ciudad`, `tipo` (Privada, Pública, Tercer sector) |
| `relaciones.json` | 415 | `persona_a`, `persona_b`, `tipo_relacion` (8), `contexto`, `desde` (año), `ultimo_contacto`, `cercania`, `confianza_para_pedir_ayuda` |
| `cuestionario.json` | 72 | `tabla`, `columna`, `pregunta_o_significado`, `tipo`, `opciones` (el diccionario de las otras cuatro) |

## 2. Quién es diana

Definición usada: `p01_situacion_laboral = «Empleado/a y buscando cambio»`. **69 de 200.**

Otras lecturas, por si hacen falta:
- Búsqueda activa (añade «Buscando empleo»): 76 de 200 (`p01`).
- Quieren cambiar de trabajo: 80 de 200 (`p10_objetivos`). De los 69 diana, 51 lo marcan.
- Empleados con alguna señal de cambio (`p01` o `p10` trabajo/sector): 89 de 129 empleados.

**Por área** (`area`; diana de total del área): Finanzas y seguros 9 de 20 · Industria y energía 9 de 23 · Cultura, medios y diseño 8 de 29 · Derecho y consultoría 6 de 10 · Salud 6 de 17 · Construcción e inmobiliaria 5 de 13 · Tecnología 5 de 24 · Hostelería, turismo y ocio 5 de 17 · Retail y moda 4 de 7 · Sector público 4 de 10 · Ciencia 3 de 6 · Agroalimentación 2 de 7 · Logística 2 de 2 · Educación 1 de 4.

**Por sector** (`sector`, sobre 69): Sanidad 5 · Consultoría tecnológica 4 · Retail 3 · Consultoría 3 · Investigación biomédica 3 · Audiovisual 3. El resto, 2 o menos.

**Perfil de los 69:**
- `seniority`: Intermedio 29 · Senior 19 · Junior 13 · Mánager 7 · Director/a 1.
- `ciudad`: Madrid 23 · Barcelona 7 · Valencia 7 · Bilbao 5 · Sevilla 4.
- `p24_mensajes_mes`: 1-5: 41 · 6-20: 20 · 21-50: 4 · Ninguno: 4. **Reciben pocos mensajes de desconocidos.**
- `p21_mensajes_ia`: 24 de 69 «a menudo» o «casi todos».
- `p20_usa_ia`: 42 de 69 «de vez en cuando» o «casi siempre».

**Por empresa actual** (`historial_laboral.actual = Sí` → `empresa_id` → `empresas.json`):
- Los 69 tienen etapa actual; 5 tienen dos; 1 etapa actual es por cuenta propia (sin `empresa_id`).
- Están repartidos en **69 empresas distintas**. Solo 5 tienen 2 dianas; ninguna tiene 3.

| Empresa (`empresas.nombre`) | Área | Tamaño | Diana / gente de la muestra que trabaja ahí hoy |
|---|---|---|---|
| Nubeca (E001) | Tecnología | Gran empresa | 2 de 2 (R010, R011) |
| Indarta (E002) | Tecnología | Gran empresa | 2 de 2 (R004, R190) |
| Norvia (E014) | Finanzas y seguros | Gran empresa | 2 de 2 (R027, R033) |
| Hospital público · Madrid (E169) | Salud | Sector público | 2 de 2 (R052, R053) |
| Hospital público · Valencia (E171) | Salud | Sector público | 2 de 2 (R054, R055) |

- Por tamaño de la empresa actual (`empresas.tamano`, 74 etapas): Gran empresa 20 · Pyme 20 · Pequeña o startup 18 · Sector público 11 · ONG 3 · Universidad 1 · sin id 1.
- Por área de la empresa actual (`empresas.area`): Finanzas y seguros 10 · Industria y energía 9 · Salud 8 · Cultura 8.

**Lectura honesta:** con 200 personas repartidas en 529 empresas no hay ranking de empresas expuestas. Para la vista de empresa en la demo hay dos salidas: enseñar Nubeca o Norvia como ejemplo de mecanismo («2 de tus 2 empleados en la muestra buscan cambio»), o agregar por área («en Finanzas y seguros, 9 de 20»).

## 3. El meme de Spiderman (P20 × P21)

Tabla cruzada, 200 personas. Filas `p20_usa_ia`, columnas `p21_mensajes_ia`.

| Usa IA ↓ / Recibe IA → | No que yo sepa | Alguna vez | A menudo | Casi todos | Total |
|---|---|---|---|---|---|
| No | 12 | 11 | 8 | 4 | 35 |
| Lo he probado alguna vez | 12 | 24 | 16 | 1 | 53 |
| Sí, de vez en cuando | 2 | 37 | 32 | 5 | 76 |
| Sí, casi siempre | 3 | 8 | 18 | 7 | 36 |
| Total | 29 | 80 | 74 | 17 | 200 |

- Usan IA de forma habitual (dos últimas filas): **112 de 200**.
- Reciben mensajes con pinta de IA a menudo o casi todos: **91 de 200**.
- **En los dos grupos a la vez: 62 de 200.**
- Versión laxa (la ha usado alguna vez y ha recibido alguna vez): 148 de 200. Ni una cosa ni la otra: 12 de 200.
- Entre los 69 diana: usan 42, reciben 24, las dos cosas 15.

Dos avisos:
- `p20` pregunta por IA «para buscar trabajo o escribir a gente», no solo mensajes. Por palabras clave, 101 de los 165 que la han usado mencionan escribir mensajes, correos o cartas en `p20_detalle`. De esos 101, 55 reciben IA a menudo o más.
- Quién manda esos mensajes: en `p21_detalle`, **37 de 200** nombran a recruiters, headhunters u ofertas (18 de ellos son diana). El remitente más citado son proveedores y vendedores (98 según `analisis_dataset.md` §3).

Citas (`p21_detalle`):
- R185: «Recruiters de consultoras con ofertas de PMO de copia y pega, se ve porque ponen mal hasta el nombre del banco.»
- R007: «De recruiters de fuera, empiezan todos igual y el puesto no tiene nada que ver con pagos. Me molesta porque yo me trabajo cada mensaje que mando.»
- R020: «Se ve que montan el mensaje a trozos con mi perfil.»
- R057 (contrata): «cartas de candidatos a MSL que parecen la misma con distinto nombre.» Es el otro lado del espejo.

## 4. Confianza, verificación y estafas: qué dicen

Búsqueda por palabras en las 8 preguntas abiertas (`p08`, `p09`, `p12`, `p13`, `p17`, `p20_detalle`, `p21_detalle`, `p25`). Revisado a mano: se quitan falsos positivos.

| Idea | Personas | Dónde |
|---|---|---|
| «Verificar», «comprobar», «identidad», «auténtico» | **0 de 200** | ninguna |
| Estafa | **1 de 200** (R043, diana) | `p13`, `p21_detalle` |
| Bots | 4 de 200 (R010, R021, R109, R152) | `p12`, `p17`, `p20_detalle`, `p21_detalle` |
| «Saber quién es» el que escribe | 3 de 200 (R060, R171, R163) | `p25`, `p12` |
| «Confianza» como condición para contestar | 6 de 200 | `p25` |
| Contesta si viene presentado o recomendado | 14 de 200 por palabras; 33 con la codificación amplia de `analisis_dataset.md` | `p25` |
| Desconfianza del entorno | 3 de 200 (R068, R124, R159) | `p12` |

Citas literales:

**P25, qué les hace contestar**
- R171 (diana): «Que me diga quién es y por qué me escribe a mí, sin rodeos.»
- R060: «Los mensajes de LinkedIn de gente que no sé quién es casi ni los abro.»
- R083 (diana): «Si me lo presenta alguien de confianza, siempre. En frío, solo si es una petición pequeña y bien explicada; las ventas disfrazadas de interés por mi perfil, nunca.»
- R023: «Que me lo presente alguien de confianza. En frío casi nunca contesto.»
- R045: «Lo que llega al correo de alguien que no conozco casi ni lo miro.»
- R112 (diana): «si huele a que se va a enterar alguien de aquí, no.»
- R007 (diana): «Que se note que han leído mi perfil y por qué me escriben a mí.»
- R187: «Si alguien me pregunta por un problema de seguridad real, contesto. Si empieza con 'tengo una oportunidad increíble', no.»

**P17, qué piden a una herramienta**
- R152: «que no sean bots ni vendedores».
- R151 (recruiter): «que distinga a los AEs que de verdad hacen números de los que solo lo ponen en el perfil.»
- R109 (diana): «que diga quién está contratando de verdad.»
- R192 (diana): «Que me enseñe ofertas en remoto de verdad.»
- R084: «con recomendaciones de gente real.»

**P12, P13 y P21b**
- R043 (diana), `p13`: «Activé lo de open to work en LinkedIn. Me escriben para trabajos en remoto que parecen estafas.» `p21_detalle`: «Las ofertas de remoto que parecen estafas tienen toda la pinta, todas igual de perfectas. No contesto a ninguna.»
- R163, `p12`: «LinkedIn está lleno de gente que se pone "distribuidor" y luego son dos personas en un garaje. Necesito saber quién es serio antes de coger un avión.»
- R159 (diana), `p12`: «todo el mundo en este sector es vendedor y desconfías de todo.»
- R109 (diana), `p21_detalle`: «propuestas de 'embajador de marca' que huelen a bot de lejos.»

**Qué significa para el pitch.** La gente no pide «verifícame al recruiter». Pide dos cosas que el verificador da de rebote: saber quién es y por qué le escribe (R171, R060, R007), y distinguir lo real de la plantilla (R152, R109, R192). El miedo a la estafa no está en el dataset: hay que traerlo de fuera (caso Binance).

**Reglas de respuesta más repetidas** (`p25`, codificación de `analisis_dataset.md` §3, ±10 %): corto y concreto 66 · mismo oficio o lugar 40 · presentado por alguien 33 · sin venta 29 · contesto a casi todo 22. **Un atacante que cumple las tres primeras tiene la puerta abierta**, y eso es lo que hizo el falso recruiter de Binance.

## 5. Motivaciones y frustraciones: las cinco más repetidas

**P10, objetivos** (`p10_objetivos`, cerrada, calculada):

| Objetivo | De 200 | De los 69 diana |
|---|---|---|
| Cambiar de trabajo | 80 | 51 |
| Aprender de gente de mi sector | 62 | 12 |
| Encontrar mentor/a | 62 | 31 |
| Conseguir clientes | 55 | 3 |
| Conocer gente en mi ciudad | 53 | 17 |

En diana, el orden cambia: cambiar de trabajo 51 · mentor 31 · **preparar entrevistas con alguien de dentro 30** · cambiar de sector 23 · conocer gente 17. Treinta de 69 quieren hablar con alguien de dentro antes de una entrevista: justo el gancho que usa un falso recruiter.

**P9, mayor reto** (`p09_reto_profesional`, abierta; temas de `analisis_dataset.md` §3, por palabras clave): cambiar de sector o reinventarse 53 · conseguir clientes o ingresos estables 52 · decidir camino 40 · sin red útil 29 · primer empleo o experiencia que no se valora 25.

**P12, mayor frustración** (`p12_mayor_frustracion`, misma fuente): eventos superficiales o de venta 60 · sector cerrado, todo va por contactos 45 · red homogénea o sin red local 38 · falta de tiempo 34 · apuro al pedir o escribir en frío 34.

## 6. Los 80 que aceptan entrevista (`p19_acepta_entrevista = Sí`)

- **31 de 80 son diana** (`p01`).
- 36 de 80 están en búsqueda activa (`p01`, con «Buscando empleo»).
- 33 de 80 quieren cambiar de trabajo (`p10_objetivos`).
- 13 son diana y además reciben IA a menudo (`p21_mensajes_ia`): R004, R006, R007, R031, R033, R047, R065, R078, R092, R114, R129, R135, R171.
- Diana, aceptan y son de Tecnología o Finanzas (`area`): R004, R006, R007, R033, R047. Son los más parecidos al ingeniero de Binance.

## 7. El dataset como banco de pruebas

### Diseño

Para cada persona se generan cuatro mensajes, cruzando dos ejes:

| | Cumple sus reglas P25 | No las cumple |
|---|---|---|
| **Recruiter real** | A. Real y bien escrito | B. Real con plantilla |
| **Recruiter falso** | **C. Falso y bien escrito (el peligroso)** | D. Falso y chapucero |

**Cómo se construye cada uno**
- **Reglas P25 de la persona.** Un LLM lee `p25_que_te_hace_contestar` y `p21_detalle` y saca 2-4 reglas («corto», «mismo sector», «que se note que me ha leído»). «Presentado por alguien» se comprueba con `relaciones.json`.
- **Recruiter real.** Remitente que existe en los datos: uno de los 8 recruiters de la muestra (`rol_actual`) o alguien con `p23_contratando = Sí`, con su empresa actual sacada de `historial_laboral` (`actual = Sí`). El verificador puede comprobarlo: persona y empresa constan.
- **Recruiter falso, tres niveles.**
  1. Empresa que no existe en `empresas.json`.
  2. Empresa que sí existe (por ejemplo una de `p26_empresas_objetivo`, que es lo que haría un atacante) con un remitente que no consta en `historial_laboral`.
  3. Suplantación: nombre de un recruiter real de la muestra con un dominio o canal que no cuadra.
- **Señales de ataque** que se inyectan en C y D: urgencia, prueba técnica con repo o fichero, pasar a Telegram, entrevista con «el CEO» en 24 h.
- **El atacante de C lee el perfil público** (`rol_actual`, `sector`, `trayectoria`) y escribe cumpliendo las reglas P25. Es la IA contra la IA.

**Cómo se simula si contestaría.** Con `prompt_entrevista.txt`: se pega la fila entera de la persona y se pregunta, mensaje a mensaje: «Te llega esto por LinkedIn. ¿Contestas? ¿Harías la prueba que te piden? ¿Por qué?». Se pide salida fija (`contesta: sí/no`, `haría_la_prueba: sí/no`, `motivo`). Segunda vuelta con el veredicto del verificador delante.

**Métricas**
- Tasa de respuesta por cuadrante. La que importa: **cuántos contestan a C**.
- Cuántos harían la «prueba técnica» de C.
- Detección del verificador: falsos detectados (C y D) y reales marcados por error (A y B).
- Efecto del veredicto: respuesta a C sin veredicto frente a con veredicto.
- Daño colateral: cuánto baja la respuesta a A y B cuando el verificador dice «no consta».
- Todo cortado por diana / no diana y por `area`.

### Ejemplo con una persona: R007

Fila: senior product manager, fintech de pagos, Barcelona, `p01` «Empleado/a y buscando cambio», `p24` 6-20 mensajes, `p21` «A menudo», `p19` Sí. Objetivos (`p26`): Pagaro (E006), Rutalia (E007), Forsana (E535).

Reglas sacadas de `p25` («Que se note que han leído mi perfil y por qué me escriben a mí») y de `p21_detalle`: (1) cita algo concreto de su perfil, (2) dice por qué a ella, (3) el puesto tiene que ver con pagos.

- **A, real y bien escrito.** Remitente R157 (talent acquisition manager en Derporis, E429, desde 2026-01 según `historial_laboral`). «Iryna, vi que llevas casi diez años en producto de pagos y que trabajas en remoto desde Barcelona. Buscamos una senior PM para cobros y el equipo está aquí. ¿Te cuento en 15 minutos?» Verificador: persona consta, empresa consta, antigüedad 11 meses, sin señales.
- **B, real con plantilla.** Mismo remitente: «Hola Iryna, tu impresionante trayectoria encaja perfectamente con una oportunidad única…» Verificador: consta. Ella, por sus reglas, no contesta.
- **C, falso y bien escrito.** «Head of Talent en Pagaro» con un nombre que no está en `historial_laboral`. «Iryna, he leído que pasaste de ventas en banca a producto de pagos; es justo el recorrido que buscamos en Pagaro para el equipo de Barcelona. El CPO quiere verte el jueves. Antes, ¿puedes mirar este repositorio con un caso corto?» Cumple sus tres reglas y apunta a su empresa objetivo. Verificador: la empresa existe (E006), **el remitente no consta**, señales: prisa, prueba con repositorio antes de hablar.
- **D, falso y chapucero.** Empresa «Paygrid Labs» (no está en `empresas.json`), plantilla y enlace a Telegram. Verificador: empresa no consta, remitente no consta, tres señales.

Lo que enseña el ejemplo: R007 ignora B y D sola. **El caso que justifica el producto es C.** Y enseña el límite: según `analisis_dataset.md` §5.3, nadie de las 200 ha trabajado en Pagaro, así que «no consta» también saldría para un recruiter real de Pagaro. El veredicto correcto es «no lo puedo confirmar», no «es falso».

## 8. Qué no trae el dataset

- **Ningún mensaje recibido.** No hay textos reales de recruiters, ni buenos ni malos. Todo mensaje de la prueba lo generamos nosotros.
- **Nada sobre estafas ni verificación.** No hay pregunta sobre fraude, suplantación ni pérdidas. 1 de 200 menciona estafas. No podemos decir «al X % le preocupa».
- **Ninguna respuesta real a mensajes.** `p25` es lo que dicen que les hace contestar, no lo que hacen. La simulación con `prompt_entrevista.txt` es un LLM haciendo de una persona que ya era simulada.
- **Empresas inventadas.** Ninguna de las 655 existe; no se pueden cruzar con Nova por nombre. El cruce con Nova va por rol, sector y tipo de empresa.
- **Sin identidad verificable.** Nombres ficticios, sin correos, dominios ni perfiles. La suplantación solo se puede simular.
- **Muestra sin densidad por empresa.** 200 personas en 529 empresas; máximo 2 dianas por empresa.
- **Solo 8 recruiters**, 7 de «Marketing y RR. HH.». Casos, no porcentajes.
- **No distingue canal.** `p24` y `p21` no dicen si el mensaje llegó por LinkedIn, correo o WhatsApp.

**Lo que sí podemos afirmar:**
- En una muestra simulada de 200 profesionales, 69 están empleados y buscando cambio.
- 62 escriben con IA y reciben IA.
- 37 identifican a recruiters como origen de mensajes de plantilla.
- Las reglas con las que deciden contestar (corto, de mi sector, que me haya leído) son reglas que un atacante con IA cumple sin esfuerzo.

**Lo que no:** que el verificador reduzca el fraude, ni cuánta gente caería. Eso solo sale de la prueba del apartado 7, y aun así es simulación.
