# Análisis cuantitativo y de grafo · Encuesta de networking (200 personas)

Fuente: `kit/json` (respuestas 200, historial 788 etapas, empresas 655, relaciones 415). Solo cuentas y cruces; las respuestas abiertas no se han leído.
Scripts en `analisis/scripts/cuantitativo/` (`python -I <script> kit`). Salida en bruto de cada uno en `analisis/salidas/cuantitativo/02.md`, `03.md`, `04.md` y `05.md`.
Recordatorio del propio kit: las respuestas son **simuladas**; toda cifra es para explorar, no para el pitch sin contrastar.

---

## 1. Quién hay · `02_perfil_demanda_dinero.py`

| Variable | Reparto (de 200) |
|---|---|
| Área (top) | Cultura, medios y diseño 29 · Tecnología 24 · Industria y energía 23 · Finanzas y seguros 20 · Salud 17 · Hostelería 17 · Construcción 13 · Marketing y RR. HH. 11 · Derecho 10 · Sector público 10 · resto 26 |
| Seniority | Senior 79 · Intermedio 56 · Junior 32 · Mánager 19 · C-level 10 · Director/a 4 |
| Edad | 18-24: 9 · 25-34: 71 · 35-44: 62 · 45-54: 44 · 55+: 14 |
| Género | Mujer 101 · Hombre 98 · Prefiero no decirlo 1 |
| Tipo de empresa | Gran empresa 46 · Autónomo 44 · Pyme 42 · Startup <50 36 · Sector público 15 · ONG 7 · Universidad 6 · Sin empresa 4 |
| P1 situación | Empleado y buscando cambio 69 · Empleado 60 · Autónomo 41 · Fundador 14 · Buscando empleo 7 · Funcionario 7 · Estudiando 2 |
| Comunidad (top) | Madrid 48 · Andalucía 40 · Cataluña 30 · C. Valenciana 23 · País Vasco 15 · Aragón 9 · Galicia 9 |
| Ciudad (top) | Madrid 48 · Barcelona 28 · Valencia 22 · Sevilla 16 · Bilbao 12 · Málaga 9 · Granada 8 · Zaragoza 7 |
| Idioma | es 193 · en 5 · ca 2 |
| Años de experiencia | mediana 12 (1 a 44) |

Muestra de profesionales con experiencia (Senior+ = 112 de 200), con mucho autónomo (44) y una bolsa grande de «empleado pero buscando cambio» (69). Muy pocos parados (7) y estudiantes (2): no es una muestra de recién graduados.

## 2. Demanda · `02_perfil_demanda_dinero.py`

**P10 objetivos (hasta 3, de 200):** Cambiar de trabajo 80 · Aprender de gente de mi sector 62 · Encontrar mentor/a 62 · Conseguir clientes 55 · Conocer gente en mi ciudad 53 · Preparar entrevistas con alguien de dentro 41 · Ganar visibilidad 41 · Cambiar de sector 39 · Proveedores o partners 29 · Cofundador/a 21 · Contratar talento 17 · Levantar inversión 12 · Mudarme 3 · Volver al mercado 3. (119 marcan 3 objetivos, 80 marcan 2.)

**Canales:** P5 los usa → LinkedIn 169, Antiguos compañeros 125, Amigos y familia 72, Eventos 57, WhatsApp/Telegram 55, Ferias 51, Colegio profesional 50. P6 el más útil → **Antiguos compañeros 63**, Amigos y familia 22, Ferias 22, **LinkedIn 20**.

Lo usan casi todos (169) pero solo 20 dicen que LinkedIn es lo más útil; el canal que de verdad funciona son los antiguos compañeros (63 de 200). Señal clara a favor de un producto que active la red que ya existe, en lugar de crear contactos nuevos en frío.

| Indicador | Valor (de 200) |
|---|---|
| P3 conexiones útiles en 3 meses | mediana 3, media 3,1; 0-1 conexiones: 52; 0-2: 99; 6 o más: 29 |
| P14 satisfacción con su red (1-5) | media 2,5; 1-2: **100**; 3: 87; 4: 13; 5: **0** |
| P15 comodidad haciendo networking | media 2,96; 1-2: 63; 3: 80; 4-5: 57 |
| P14 ≤ 2 y P15 ≤ 2 a la vez | 44 |
| P16 horas al mes | mediana 4, media 5,1; 0-2 h: 53; 10 h o más: 33 |

**Cruces (media P14 / media P15 / mediana P3):**

| Grupo | N | P14 | P15 | P3 |
|---|---|---|---|---|
| Junior | 32 | 2,22 | 2,81 | 4 |
| Intermedio | 56 | 2,29 | 3,04 | 3 |
| Senior | 79 | 2,54 | **2,70** | **2** |
| Mánager | 19 | 2,84 | 3,37 | 3 |
| C-level | 10 | 3,30 | 4,10 | 5,5 |
| Empleado y buscando cambio | 69 | **2,30** | **2,68** | 2 |
| Empleado | 60 | 2,68 | 3,05 | 2,5 |
| Autónomo | 41 | 2,49 | 3,07 | 3 |
| Fundador/a | 14 | 2,86 | 3,86 | 5,5 |
| Sector público (tipo empresa) | 15 | 2,33 | 2,40 | 1 |
| Universidad / investigación | 6 | 1,83 | 2,33 | 1,5 |
| Mujer / Hombre | 101 / 98 | 2,49 / 2,52 | 2,84 / 3,08 | 2 / 3 |
| 55+ | 14 | 2,86 | 2,86 | 1 |

`cambios_recientes` agrupado por palabras clave (HIPÓTESIS de categorización; una persona puede caer en varias): familia/cuidados 34, mudanza o llegada a España 32, reconversión 30, despido/ERE/cierre 30, cambio de empresa o ascenso 28, autónomo/emprender 25, ninguno relevante 17, sin categoría 54. Quien se ha mudado hace más conexiones (P3 mediana 4) y quien no ha tenido cambios, menos (mediana 2, media 1,7).

El dolor está en el medio: Senior y «empleado buscando cambio» son los más numerosos, los menos cómodos y los que menos conexiones hacen. Los C-level y fundadores están a gusto y conectan más. Nadie da un 5 a su red.

## 3. Dinero (P18) · `02_perfil_demanda_dinero.py`

P18 (de 200): **No 100** · Sí, hasta 10 €/mes 40 · Sí, 10-30 €/mes 35 · Sí, más de 30 €/mes 6 · Solo si lo paga mi empresa 19. Pagarían algo: 81; **10 €/mes o más: 41**.

| Segmento | N | No | ≤10 € | 10-30 € | >30 € | Empresa |
|---|---|---|---|---|---|---|
| Fundador/a (P1) | 14 | 2 | 3 | 6 | 3 | 0 |
| Autónomo (P1) | 41 | 20 | 9 | 10 | 2 | 0 |
| Empleado y buscando cambio | 69 | 36 | 16 | 13 | 1 | 3 |
| Empleado | 60 | 27 | 11 | 6 | 0 | **16** |
| Buscando empleo + Funcionario + Estudiando | 16 | 15 | 1 | 0 | 0 | 0 |
| C-level | 10 | 1 | 0 | 4 | 3 | 2 |
| Junior | 32 | 21 | 9 | 1 | 0 | 1 |
| Objetivo «Levantar inversión» | 12 | 2 | 4 | 4 | 2 | 0 |
| Objetivo «Conseguir clientes» | 55 | 25 | 12 | 14 | 3 | 1 |
| Objetivo «Cambiar de trabajo» | 80 | 45 | 15 | 14 | 1 | 5 |
| Objetivo «Encontrar mentor/a» | 62 | 39 | 9 | 6 | 1 | 7 |
| Objetivo «Contratar talento» | 17 | 4 | 3 | 3 | 1 | 6 |

- Los 41 que pagan 10 € o más: buscando cambio 14, autónomos 12, fundadores 9, empleados 6. Por objetivo: conseguir clientes 17, cambiar de trabajo 15, conocer gente en mi ciudad 14.
- Los 6 que pagan más de 30 €: R016, R017, R143 (C-level fundadores), R031 (senior Derecho que busca cambio con entrevista desde dentro), R118 y R158 (autónomos que buscan clientes).
- **«Solo si lo paga mi empresa» (19):** 16 empleados + 3 buscando cambio; Senior 8, Mánager 7, C-level 2; en gran empresa 9, pyme 6. Objetivos: aprender del sector 11, mentor 7, contratar talento 6. Ids: R008, R015, R022, R023, R029, R047, R056, R057, R075, R081, R106, R107, R133, R138, R146, R155, R157, R163, R183.
- Quien busca mentor es quien menos paga (39 «No» de 62). Quien paga se siente más cómodo (P15 media 4,5 en >30 €, 2,54 en «No») y dedica más horas (mediana 13,5 h frente a 3 h).
- Por área, pagan 10 € o más: Salud 5 de 17, Tecnología 7 de 24, Finanzas 6 de 20; Industria solo 2 de 23 y Educación 0 de 4.

HIPÓTESIS: el dinero B2C está en quien vende (autónomos y fundadores que buscan clientes o inversión, unos 55 de 200) más que en quien busca trabajo. Para «cambiar de trabajo» paga 1 de cada 3 (30 de 80) y casi siempre poco. El canal B2B («lo paga mi empresa», 19 personas, mánagers de gran empresa) apunta a aprendizaje, mentoría y contratación.

## 4. El otro lado del mercado · `02_perfil_demanda_dinero.py`

- **P22 en qué puede ayudar (de 200):** Mentoría en mi campo **200** (todos; no discrimina) · Presentar a gente de mi red 109 · Revisar CV 60 · Preparar entrevistas 53 · Dar trabajo o encargos 35 · Invertir o asesorar 13.
- **P23 contratando:** No 130 · No decido pero influyo 38 · Sí, ahora mismo 20 · Sí, en 6 meses 12. De los 20 que contratan ahora, **8 son los recruiters**. Los otros 12 son sobre todo C-level, Director/a y Mánager: R017, R022, R023, R040, R057, R069, R075, R107, R114, R122, R172, R176.
- **P24 mensajes de desconocidos al mes:** Ninguno 13 · 1-5: 94 · 6-20: 59 · 21-50: 25 · Más de 50: 9.

| Seniority | N | P24 21-50 o >50 | P23 «Sí, ahora» o «en 6 meses» |
|---|---|---|---|
| Junior | 32 | 3 | 5 (3 son recruiters) |
| Intermedio | 56 | 4 | 3 |
| Senior | 79 | 6 | 7 |
| Mánager | 19 | 8 | 5 |
| Director/a | 4 | 4 | 3 |
| C-level | 10 | **9** | **9** |

P24 × P23: de los 20 que contratan ahora, 18 reciben más de 20 mensajes al mes; de los 130 que no contratan, 3.

**Los 8 recruiters** (todos con P23 «Sí, ahora mismo»):

| id | Nombre | Rol | P24 | Grado en el grafo |
|---|---|---|---|---|
| R062 | Nerea R. | Técnica de selección en ETT (Junior) | >50 | 8 |
| R151 | Álvaro M. | Consultor en boutique de headhunting | >50 | 12 |
| R156 | Iryna L. | TA manager, startup de EE. UU. | >50 | 13 |
| R157 | Pablo R. | TA manager, scale-up de software | >50 | 12 |
| R167 | Florencia D. | Talent sourcer, software (Junior) | 21-50 | 7 |
| R170 | Julián V. | Headhunter de directores comerciales | 21-50 | 9 |
| R186 | Agustina S. | Recruiter internacional en remoto (Junior) | 21-50 | 8 |
| R198 | Beatriz V. | Recruiter autónoma para pymes industriales | >50 | **25 (máximo)** |

Quien puede abrir puertas (contrata, es C-level) está saturado de mensajes. El cuello de botella del lado de la oferta es la atención, no la disponibilidad: 109 de 200 dicen que presentarían a gente de su red.

## 5. IA · `02_perfil_demanda_dinero.py`

- P20 usa IA: No 35 · Lo ha probado 53 · De vez en cuando 76 · Casi siempre 36. Por edad hay un corte claro: 0 de 80 menores de 35 dicen «No», frente a 29 de 58 mayores de 44.
- P21 recibe mensajes que parecen IA: No que yo sepa 29 · Alguna vez 80 · A menudo 74 · Casi todos 17.

| P24 mensajes/mes | N | «A menudo» o «Casi todos» |
|---|---|---|
| Ninguno | 13 | 0 |
| 1-5 | 94 | 14 |
| 6-20 | 59 | 43 |
| 21-50 | 25 | 25 |
| Más de 50 | 9 | 9 |

Sí: los que más mensajes reciben notan mucha más IA. Los 34 que reciben más de 20 al mes la notan todos «a menudo» o en «casi todos» los mensajes. HIPÓTESIS: un producto que manda mensajes generados con IA a decisores empeora justo su problema. Lo que aporta valor es el contexto verificable (quién os presenta, en qué coincidisteis), no un texto más pulido.

---

## 6. Grafo · `03_grafo.py`

### 6.1 Estadística de `relaciones` (415 relaciones no dirigidas)

- **Grado:** 15 de 200 personas con grado 0 (aisladas); 70 con grado 1-2; mediana 3, media 4,15; 60 con grado 6 o más. Una componente gigante de 183 personas, más 15 aisladas y una pareja suelta. Los recruiters tienen un grado medio de 11,75 frente a 3,83 del resto; R198 es el gran conector (25), seguida de R082 (18).
- **Tipo:** eventos o comunidades del sector 121 · amigos/conocidos de la ciudad 93 · contacto online sin trato 80 · recruiter-candidato 44 · cliente/proveedor 44 · **excompañeros 20** · compañeros de estudios 11 · compañeros de trabajo ahora 2.
- **Cercanía:** Débil 291 · Media 123 · **Fuerte 1**.
- **Confianza para pedir ayuda:** No 196 · Quizá 155 · Sí 64. **125 de 200 personas no tienen ni una relación con «Sí»**; 152 tienen al menos una con «Sí» o «Quizá».
- **Último contacto:** este mes 44 · 1-6 meses 104 · 6-12 meses 124 · **1-3 años 103 · más de 3 años 40**. La escala no permite cortar en 2 años exactos: **143 de 415 llevan más de 1 año dormidas** y 40 más de 3 años. De esas 143, 40 tienen confianza «Quizá» y ninguna tiene «Sí».

| Tipo | N | Sí | Quizá | No | >1 año sin contacto |
|---|---|---|---|---|---|
| Eventos/comunidades | 121 | 19 | 46 | 56 | 37 |
| Amigos de la ciudad | 93 | 29 | 36 | 28 | 6 |
| Online sin trato | 80 | 0 | 21 | 59 | 55 |
| Recruiter-candidato | 44 | 0 | 21 | 23 | 16 |
| Cliente/proveedor | 44 | 14 | 18 | 12 | 7 |
| Excompañeros | 20 | **0** | 8 | 12 | 12 |

La red declarada es débil: casi todo son lazos débiles y la confianza va pegada a hablar a menudo. En estos datos no existe ninguna relación dormida con «Sí»; la mejor dormida es «Quizá». Paradoja: P6 dice que los antiguos compañeros son el canal más útil (63 de 200), pero solo hay 20 relaciones de excompañeros en el grafo, ninguna con «Sí» y 12 dormidas.

### 6.2 Camino a la empresa objetivo (P26): el número de las «presentaciones cálidas»

«Insider» = alguien de los 200 (distinto de la persona) que trabaja o ha trabajado en esa empresa según el historial.

- 191 de 200 personas dan al menos una empresa objetivo: 443 pares persona-empresa, 253 empresas distintas. Solo 127 de esas 253 empresas tienen algún insider en el dataset.

| Mejor caso entre sus objetivos (de 191) | Personas |
|---|---|
| Insider a 1 salto (contacto directo) | **42** |
| Insider a 2 saltos (y no a 1) | **37** |
| Hay insider en el dataset pero a más de 2 saltos o sin conexión | 77 |
| Ninguna de sus empresas tiene insider en el dataset | 35 |

- De los 77 sin camino: 33 lo tienen a 3 saltos y 15 son aisladas. Muchos tienen grado 0 o 1 (35 de 77).
- **Calidad del mejor camino a 1 salto (42):** confianza con el insider No 21 · Quizá 16 · Sí 5; cercanía Débil 27 · Media 15; el insider sigue en la empresa en 13 casos.
- **Calidad del mejor camino a 2 saltos (37):** confianza del primer tramo (persona → intermediario) Sí 11 · Quizá 16 · No 10. Confianza mínima de los dos tramos: Sí 3 · Quizá 14 · No 20. El insider sigue en la empresa en 10 casos.
- **Caminos cálidos exactos** (todos los tramos «Sí» o «Quizá», a 1 o 2 saltos): **42 de 191** personas (21 de ellas a 1 salto); con «Sí» en todos los tramos, **8**.
- **Camino cálido hacia alguien que trabaja AHORA en la empresa objetivo: solo 14 de 191** (R036, R054, R066, R073, R075, R079, R087, R095, R097, R105, R151, R154, R164, R169).
- Pares persona-empresa (443): 46 a 1 salto, 54 a 2 saltos, 150 con insider inalcanzable, 193 sin insider en el dataset. En 33 pares la propia persona trabaja (13) o trabajó (20) en la empresa que pone como objetivo.
- Las empresas más deseadas casi no tienen insiders: Lumio (E008) la piden 14 personas y tiene 1 insider; Rutalia (E007) 13 y 0; Solenta (E023) 12 y 2; Pagaro (E006) 9 y 0. Marenta Hoteles (E036) es la excepción: la piden 10 y tiene 8.

Dentro de esta red cerrada de 200 personas, un producto de presentaciones cálidas sirve de verdad a unas 42 personas (y a 14 si se exige que el insider siga dentro). HIPÓTESIS: en producción la red sería mucho mayor (contactos de LinkedIn, agenda, historial), así que este número es un mínimo. Pero el patrón «el camino existe y no lo ven» se puede demostrar con datos. El punto débil es la confianza: la mitad de los contactos directos que son insiders son lazos a los que no se atreverían a pedir nada.

### 6.3 Oferta y demanda emparejables (a 2 saltos como máximo en `relaciones`)

| Demanda (P10) | Busca | Match a 1 salto | Solo a 2 | Sin match | Criterio de match |
|---|---|---|---|---|---|
| Encontrar mentor/a | 62 | 45 | 9 | 8 | alguien de su misma área (P22 mentoría lo marcan los 200) |
| Encontrar mentor/a (estricto) | 62 | 33 | 11 | 18 | misma área y seniority superior |
| Preparar entrevistas con alguien de dentro | 41 | 10 | 7 | 24 | insider en su empresa objetivo con P22 «Preparar entrevistas» |
| ídem, insider sin exigir P22 | 41 | 13 | 9 | 19 | insider actual o pasado |
| ídem, insider actual | 41 | 3 | 7 | 31 | insider que sigue dentro |
| ídem, sin exigir empresa | 41 | 20 | 9 | 12 | P22 «Preparar entrevistas» de su misma área |
| Cambiar de trabajo | 80 | 12 | 8 | 60 | P23 «Sí, ahora mismo» de su misma área |
| Cambiar de trabajo | 80 | 19 | 12 | 49 | contrata ahora o en 6 meses, misma área |
| Cambiar de trabajo | 80 | **36** | 23 | 21 | cualquiera de los 8 recruiters |
| Conseguir clientes | 55 | 27 | 16 | 12 | P22 «Dar trabajo o encargos» |

El match de mentoría es fácil en este grafo (54 de 62 tienen un mentor de su área a 2 saltos como máximo), pero es el segmento que menos paga. Entrevistas con alguien de dentro solo se cubre en 17 de 41 casos y en 10 de 41 si el insider tiene que seguir en la empresa. Para cambiar de trabajo, la oferta de la misma área es escasa (quien contrata está en Marketing y RR. HH. y en Salud; quien busca, en Cultura e Industria, 12 y 12). Los recruiters llegan a 59 de 80 a 2 saltos como máximo: son el nodo puente del grafo.

### 6.4 Lazos latentes: antiguos compañeros que no aparecen en `relaciones`

- Pares de personas con la misma empresa_id y fechas solapadas: **86**. Ya están en relaciones 29 (20 como «Excompañeros», 5 como «eventos», 2 como «compañeros ahora», 2 de otros tipos). **No están: 57 (lazos latentes)**, que afectan a 59 de 200 personas.
- Los 57 latentes son todos de **gran empresa (250+) con oficinas en varias ciudades**: Grupo Telar 9, Marenta Hoteles 8, Indarta 5, Cimenta Global 5, Motoria 5, Banco Meridia 4. Coinciden ahora mismo 8; con solape de 2 años o más, 21; de menos de 6 meses, 10.
- Si se añaden al grafo como «Quizá» (HIPÓTESIS), los caminos cálidos pasan de 42 a 52 de 191 y 3 personas ganan un insider a 1 salto. En 7 pares persona-empresa (6 personas) el insider es un excompañero latente.

HIPÓTESIS: el generador solo dio por conocidos a los excompañeros de empresas pequeñas o de la misma sede. En una multinacional, haber coincidido no implica conocerse. Es justo el caso de uso de «redescubrir excompañeros» con un dato verificable, pero el impacto en esta red es modesto (+10 personas).

---

## 7. Cinco ejemplos para la demo · `04_demo.py` (verificados en los JSON)

**1. R036 Julien P. → Parferel (E137, fondo de private equity, Madrid). Reactivar un lazo dormido.**
Asociado de private equity que quiere cambiar de trabajo (P10), pagaría 10-30 €/mes y acepta entrevista. No conoce a nadie en Parferel.
R036 –[se conocieron en eventos de Finanzas en Madrid, desde 2024, último contacto **hace 1-3 años**, cercanía Media, confianza **Quizá**]– **R185 Sergio A.** (PM de finanzas; P22: presentar a gente de mi red) –[eventos de Finanzas en Madrid, desde 2021, último contacto hace 6-12 meses, Débil, Quizá]– **R037 Carla V.**, asociada de private equity **en Parferel desde 2024-11 hasta hoy**; P22: preparar entrevistas y revisar CV.

**2. R073 Héctor B. → Cellelia (E233, startup de salud materna, Valencia). La persona que contrata está a dos saltos.**
En paro (antes técnico de biología computacional), Junior, quiere cambiar de trabajo y encontrar mentor; acepta entrevista.
R073 –[amigos de la ciudad, Valencia, desde 2018, último contacto hace 1-6 meses, Débil, Quizá]– **R084 Adam N.** (técnico de sonido) –[cliente/proveedor, encargos en Valencia, desde 2023, hace 6-12 meses, Débil, Quizá]– **R075 Elisa C.**, responsable de ciencia de datos **en Cellelia desde 2024-11 hasta hoy**, con P23 **«Sí, ahora mismo»** y P22 preparar entrevistas y dar trabajo. Muestra que la presentación viene de alguien de otro sector.

**3. R054 Daniela P. → Indarta (E002, consultora tecnológica). Una excompañera con la que no habla desde hace más de 3 años.**
Enfermera de quirófano que quiere cambiar de sector, encontrar mentor y preparar entrevistas con alguien de dentro.
R054 –[**excompañeras en Grupo Sanare (E021)**, desde 2021, último contacto **hace más de 3 años**, cercanía Media, confianza Quizá]– **R055 Rebeca F.** (enfermera) –[eventos de Salud en Valencia, desde 2019, hace 6-12 meses, Media, Quizá]– **R075 Elisa C.**, que trabajó en **Indarta de 2021-09 a 2022-12** como data scientist en proyectos de salud. Es justo el salto de salud a datos que busca Daniela, y además Elisa contrata ahora. Extra: R054 conoce directamente a R157 (recruiter, trabaja ahora en Derporis E429, su otra empresa objetivo; amigos de la ciudad, Quizá).

**4. R164 Ane L. → Grupo Tornal (E029, fabricante de maquinaria). Ya conoce a alguien dentro y no lo sabe.**
Area export manager, empleada y buscando cambio.
R164 –[se conocieron en eventos de Industria en Bilbao, desde 2020, último contacto **hace 1-3 años**, cercanía Media, confianza **Quizá**]– **R163 Iñaki A.**, area export manager **en Grupo Tornal desde 2006-07 hasta hoy**: mismo puesto, a 1 salto, pero dormido.

**5. R005 Yanelis O. → Lumio (E008, SaaS B2B). La empresa más deseada.**
Desarrolladora backend que quiere cambiar de trabajo y preparar entrevistas con alguien de dentro. Lumio es la empresa objetivo n.º 1 (14 personas) y solo tiene 1 insider en todo el dataset.
R005 –[eventos de Retail en Madrid, desde 2023, hace 6-12 meses, Débil, Quizá]– **R196 Begoña R.** (P22: preparar entrevistas, presentar) –[cliente/proveedor, encargos en Madrid, desde 2021, **este mes**, Media, **Sí**]– **R198 Beatriz V.**, que fue **responsable de RR. HH. de la oficina de Madrid de Lumio de 2017-01 a 2019-12** (insider pasada), hoy recruiter con P23 «Sí, ahora mismo» y la persona con más conexiones de la red (25).

Alternativa con «Sí» en todos los tramos: **R066 Ignacio R.** (psicólogo autónomo, busca clientes, pagaría 10-30 €) –[amigos de Madrid, hace 1-6 meses, Sí]– R198 –[amigos de Madrid, hace 1-6 meses, Sí]– **R051 Andrés V.**, médico de familia en el Centro de salud · Madrid (E170) desde 2024-06.

Nota: el ejemplo tipo del encargo («ex-compañera… a la que **sí** se atrevería a pedir ayuda… no hablan desde 2021») no existe tal cual en los datos: ninguna relación de más de 6 meses tiene confianza «Sí», y la fecha del último contacto viene en tramos («Hace 1-3 años»), no como año.

---

## 8. Rarezas de los datos · `05_rarezas.py`, `00_estructura.py`, `01_valores.py`

- **Confianza «Sí» solo en relaciones con contacto reciente** (este mes 26, 1-6 meses 38). Cercanía «Fuerte» en 1 de 415. **P14 nunca vale 5.** **P22 «Mentoría en mi campo» la marcan los 200.** Son artefactos del generador; no conviene construir lógica que dependa de esas columnas.
- `ultimo_contacto` es categórico (5 tramos) y `desde` es un año. No se puede calcular «más de 2 años» exacto.
- Historial: 25 personas con más de una etapa «actual» (pluriempleo o solapes); 3 sin etapa actual (R060, R196 y R197, las tres «Buscando empleo»); 83 etapas «Por cuenta propia» sin empresa_id. Las fechas son consistentes (ninguna con fin anterior a inicio, ninguna actual con fin).
- P26: 9 vacíos. Formato limpio y uniforme `Nombre (E###); …`, con todos los ids presentes en empresas y nombres que cuadran. Pero 13 personas incluyen su empresa **actual** como objetivo (p. ej. R036 → Dulnevia E135) y 20 una en la que ya trabajaron.
- 126 de las 253 empresas objetivo solo aparecen en P26 (nadie ha trabajado allí): ningún camino posible dentro del dataset.
- Abiertas vacías: P20b 37, P21b 41, P8 10, P17 7, P7 6, P13 5. Idioma: en 5 (R016, R108, R158, R181, R182), ca 2 (R080, R091).
- Hay 57 pares de excompañeros que, según la definición del LEEME, deberían estar en relaciones y no están. Todos son de gran empresa multisede.
- En JSON, `anos_experiencia_total`, P3, P14, P15, P16, `orden` y `desde` son enteros; el resto, texto.
