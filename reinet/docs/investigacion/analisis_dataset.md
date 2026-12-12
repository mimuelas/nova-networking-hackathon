# Networking profesional: análisis del dataset (200 personas)

Fuente: `kit_hackathon_networking/` (respuestas 200, historial 788 etapas, empresas 655, relaciones 415 aristas). Cifras siempre «X de 200» salvo indicación. Con menos de 20 personas se cuentan casos, no porcentajes. Las cifras sueltas están en `cifras_clave.json`; los scripts, en la carpeta `analisis/` del scratchpad.

**Aviso de método (leer antes de citar nada).**
- El LEEME dice que las respuestas están *simuladas* a partir de trayectorias reales. Todo lo de abajo son hipótesis, no validación. El 81 de 200 que «pagaría algo» es una intención declarada en una encuesta simulada.
- Los temas de las preguntas abiertas están codificados **por palabras clave** y revisados a mano solo en una muestra y en las respuestas sin etiqueta. Una persona puede caer en varios temas. Tómalos con ±10 %. Las categorías amplias (intro en P17, eventos en P12, LinkedIn en P13) son techos.
- Los lazos de la red son solo entre estas 200 personas. Es una semilla, no una red completa.

---

## 0. Lo esencial en 12 líneas

1. **Todo va por contactos y la red de la gente no sirve para lo que necesita.** 129 de 200 son empleados (69 de ellos buscan cambio) y solo 7 están en paro. Aun así, 100 de 200 dan 1-2 sobre 5 a su red (media 2,5) y nadie da un 5.
2. **El canal que más se usa no es el que funciona.** LinkedIn lo usan 169 de 200, pero solo 20 de esos 169 (12 %) lo eligen como el más útil. Antiguos compañeros: 125 lo usan y 63 (50 %) lo eligen como el mejor.
3. **El networking sale caro.** 3 084 horas en un trimestre para 620 conexiones útiles: unas **5 h por conexión**. 99 de 200 hicieron 2 o menos en 3 meses.
4. **La red existente alcanza poco.** De 443 pares persona-empresa objetivo (P26), 100 (22,6 %) tienen un contacto de 1.er o 2.º grado que trabaja o trabajó ahí. 112 de 191 personas con objetivos no tienen ningún camino.
5. **Los lazos son débiles y de poca confianza.** 291 de 415 son débiles, 123 medios, 1 fuerte. Solo 64 de 415 (15 %) tienen «Sí» a pedir un favor.
6. **8 recruiters sostienen la red.** Aparecen en 90 de 415 aristas y acumulan el 22,8 % de la intermediación. Quitarlos deja 18 personas más sin contactos.
7. **El mensaje frío no funciona y la IA lo empeora.** 91 de 200 reciben mensajes con pinta de IA «a menudo» o «casi todos». 112 de 200 usan IA ellos mismos. Con las cifras que dan 8 personas: los mensajes fríos reciben del 7 al 27 % de respuesta (7 casos) y 9 de 15 a contactos que ya las conocen.
8. **La disposición a pagar está en los activos y saturados, no en los desesperados.** Pagan alguna cantidad 24 de 94 (1-5 mensajes/mes) frente a 38 de 59 (6-20). Los 7 en paro: 0 de 7.
9. **Oferta y demanda están en el mismo grupo.** Las 200 ofrecen mentoría; 62 la buscan; 58 de esos 62 tienen en la muestra a alguien de su área y más senior.
10. **Los recruiters están mal repartidos.** 7 de 8 son de «Marketing y RR. HH.». Solo 9 de los 80 que quieren cambiar de trabajo comparten área con alguno.
11. **Hay 57 pares de excompañeros que la encuesta no registra** pero el historial sí. Si se añaden, los pares alcanzables suben de 100 a 113.
12. **Mejor respaldadas:** H1 intros cálidas a empresa objetivo, H4 red de encargos para autónomos, H5 filtro de bandeja para quien recibe más de 20 mensajes y contrata (§7).

---

## 1. Perfil de la muestra (200 personas)

| Variable | Distribución |
|---|---|
| **P1 situación** | Empleado/a y buscando cambio 69 · Empleado/a por cuenta ajena 60 · Autónomo/a o freelance 41 · Fundador/a o socio/a 14 · Buscando empleo 7 · Funcionario/a 7 · Estudiando 2 · En pausa 0 |
| **Seniority** | Senior 79 · Intermedio 56 · Junior 32 · Mánager 19 · C-level 10 · Director/a 4 |
| **Área (top 6)** | Cultura, medios y diseño 29 · Tecnología 24 · Industria y energía 23 · Finanzas y seguros 20 · Salud 17 · Hostelería, turismo y ocio 17 (15 áreas en total) |
| **Ciudad** | Madrid 48 · Barcelona 28 · Valencia 22 · Sevilla 16 · Bilbao 12 · Málaga 9 · Granada 8 · Zaragoza 7. Madrid + Barcelona: 76 de 200 |
| **Tipo de empresa** | Gran empresa 46 · Autónomo/freelance 44 · Pyme 42 · Pequeña/startup 36 · Sector público 15 · ONG 7 · Universidad/centro de investigación 6 · Sin empresa 4 |
| **Edad** | 25-34: 71 · 35-44: 62 · 45-54: 44 · 55+: 14 · 18-24: 9 |
| **Género** | Mujer 101 · Hombre 98 · No lo dice 1 |
| **Idioma** | es 193 · en 5 · ca 2 |
| **Experiencia** | Media 14,0 años, mediana 12 (un junior de media tiene 3,8; un senior, 19,7) |

Datos de contexto:
- **El grueso está empleado y busca moverse.** 69 de 200 están empleados y buscando cambio. Es el segmento más grande, no el de paro.
- **Muchos ya han cambiado de área.** 123 de 200 tienen más de un área distinta en su historial. 28 tienen hoy un puesto en un área distinta a la declarada.
- **Hay 3 personas «Buscando empleo» sin ninguna etapa actual** en el historial. El resto de las 197 tiene al menos una. 25 tienen más de una etapa actual (pluriempleo o freelance + empleo).

**Cambios recientes (últimos 2 años), etiquetado por palabras clave sobre texto libre.** Una persona puede aparecer en varias. 39 de 200 no cae en ninguna etiqueta.

| Cambio | N |
|---|---|
| Mudanza de ciudad, región o país (incluye vuelta a España) | 50 |
| Se hizo autónomo, emprendió o montó negocio | 32 |
| Despidos, ERE, cierre de startup o paro | 29 |
| Dudas / «abierto a trabajar» / quiere salir | 29 |
| Formación nueva (máster, curso, oposición) | 29 |
| Ascenso o promoción | 28 |
| Maternidad, paternidad, cuidados o familia | 18 |
| Cambio de empresa | 16 |
| Cambio de sector o reconversión explícita | 9 |
| «Ninguno relevante» | 16 |

Nota: el cambio de sector explícito (9) queda corto frente a las 39 personas que lo marcan como objetivo en P10 y las 53 que lo mencionan como reto en P9. La gente lo plantea como deseo más que como hecho.

---

## 2. Preguntas cerradas

### Canales (P5, P6)
- **Uso medio: 3,7 canales por persona.**
- **P5, quién usa qué:** LinkedIn 169 · Antiguos compañeros 125 · Amigos y familia 72 · Eventos presenciales 57 · Grupos de WhatsApp/Telegram 55 · Ferias y congresos 51 · Colegio o asociación profesional 50 · Instagram 44 · Antiguos alumnos 35 · Comunidades online 35 · Meetups 29 · X 8 · Coworking 6.
- **P6, el más útil, y cuánto convierte lo que se usa:**

| Canal | Lo usan | Lo eligen como más útil | % |
|---|---|---|---|
| Antiguos compañeros | 125 | 63 | 50 % |
| Ferias y congresos | 51 | 22 | 43 % |
| Amigos y familia | 72 | 22 | 31 % |
| Eventos presenciales | 57 | 16 | 28 % |
| Grupos WhatsApp/Telegram | 55 | 15 | 27 % |
| Instagram | 44 | 11 | 25 % |
| Colegio / asociación | 50 | 9 | 18 % |
| **LinkedIn** | **169** | **20** | **12 %** |
| Comunidades online | 35 | 4 | 11 % |

Lo que más vale son relaciones ya existentes (antiguos compañeros, amigos). Lo que más se usa es la plataforma abierta.

### Objetivos a 6 meses (P10, hasta 3)
Cambiar de trabajo 80 · Aprender de gente de mi sector 62 · Encontrar mentor/a 62 · Conseguir clientes 55 · Conocer gente en mi ciudad 53 · Preparar entrevistas con alguien de dentro 41 · Ganar visibilidad 41 · Cambiar de sector 39 · Encontrar proveedores o partners 29 · Encontrar cofundador/a o socios 21 · Contratar talento 17 · Levantar inversión 12 · Mudarme 3 · Volver al mercado laboral 3.

### Satisfacción, comodidad y tiempo (P3, P14, P15, P16)
- **P14 satisfacción con su red (1-5):** 1: 12 · 2: 88 · 3: 87 · 4: 13 · 5: 0. Media 2,50. **100 de 200 dan 1 o 2.**
- **P15 comodidad:** 1: 9 · 2: 54 · 3: 80 · 4: 50 · 5: 7. Media 2,96. 63 de 200 dan 1 o 2. 44 de 200 dan ≤2 en ambas.
- **P16 horas/mes:** media 5,1, mediana 4. 53 de 200 dedican 2 h o menos, 33 de 200 dedican 10 h o más.
- **P3 conexiones útiles en 3 meses:** media 3,1. 13 de 200 hicieron 0; 99 hicieron 2 o menos.
- **Rendimiento:** 3 084 h por 620 conexiones = **5,0 h por conexión útil** (mediana individual 4,8 h, sobre 187 personas con ≥1 conexión).

### Pagaría (P18)
| Respuesta | N |
|---|---|
| No | 100 |
| Sí, hasta 10 €/mes | 40 |
| Sí, entre 10 y 30 €/mes | 35 |
| Sí, más de 30 €/mes | 6 |
| Solo si lo paga mi empresa | 19 |

- **81 de 200 pagarían algo.** Con puntos medios (7,5 / 20 / 40 €, supuesto mío) el techo declarado sería unos 1 240 €/mes: 6,2 € por persona y 15,3 € por pagador. Es una cota alta de intención, no un precio.
- **Quién paga más.** C-level 7 de 10 (3 de ellos >30 €). 35-44 años: 29 de 62, y el tramo medio es 10-30 €. 55+: 2 de 14. Junior: 10 de 32, casi todos ≤10 €.
- **Tipo de empresa.** Freelance 22 de 44, startup 20 de 36, pyme 13 de 42, gran empresa 18 de 46 (más 9 «solo si paga mi empresa»).
- **La actividad predice el pago más que el dolor.**
  - P24 (mensajes/mes): Ninguno 0 de 13 · 1-5: 24 de 94 · 6-20: 38 de 59 · 21-50: 14 de 25 · +50: 5 de 9.
  - P15 (comodidad): 1-2: 12 de 63 · 4-5: 35 de 57.
  - P14 (satisfacción): 1: 2 de 12; 2: 36 de 88; 3: 39 de 87.
  - Los más desesperados (parados, muy incómodos) son los que menos pagan.
- **Por objetivo (P10):** preparar entrevistas con alguien de dentro 22 de 41 · conseguir clientes 29 de 55 · cambiar de trabajo 30 de 80 · mentor 16 de 62 (+7 si paga empresa) · levantar inversión 10 de 12 · cofundador 13 de 21.

### IA (P20, P21)
- **P20 la usa:** 76 «de vez en cuando» · 53 «alguna vez» · 36 «casi siempre» · 35 «no». **112 de 200 la usan de forma habitual o frecuente.**
- **P21 recibe mensajes con pinta de IA:** 80 «alguna vez» · 74 «a menudo» · 17 «casi todos» · 29 «no que yo sepa». **91 de 200 «a menudo» o más.**
- **Son emisores y víctimas a la vez.** 62 de las 112 que usan IA dicen recibir mensajes de IA a menudo o casi todos.
- **Pagan más quienes la notan.** Entre los que la ven «a menudo»: 44 de 74 pagarían. Entre «no que yo sepa»: 3 de 29.

### Oferta y demanda (P22, P23, P24)
- **P22 puede ayudar con:** mentoría 200 (todas) · presentar a gente 109 · revisar CV/portfolio 60 · preparar entrevistas 53 · dar trabajo o encargos 35 · invertir o asesorar 13. Media 2,4 opciones por persona.
- **P23 contratando:** No 130 · No decido pero influyo 38 · Sí, ahora 20 · Sí, en 6 meses 12. **32 contratan; 70 de 200 contratan o influyen.**
- **P24 mensajes de desconocidos al mes:** 1-5: 94 · 6-20: 59 · 21-50: 25 · +50: 9 · Ninguno: 13. **34 de 200 reciben más de 20.** Entre Senior y superior: 27 de 112.
- **Contratar y recibir mensajes van juntos.** De los 20 que contratan ahora, 18 reciben más de 20 al mes (9 y 9). De los 130 que no contratan, 81 reciben 1-5.

---

## 3. Preguntas abiertas: temas con recuento y citas

Los recuentos son «personas que mencionan el tema» sobre 200. Hay solapes. Entre paréntesis, la sección de 200 que no cae en ningún tema.

### P12. Qué frustra más al hacer networking (180 de 200 con ≥1 tema)

| Tema | N | Citas |
|---|---|---|
| Eventos superficiales, de venta o que no encajan conmigo | 60 | R041 «todo el mundo en un evento está ahí para vender, yo incluida»; R040 «los eventos acaban siendo un desfile de tarjetas»; R019 eventos tech «pensados para chavales de 25» |
| El sector es cerrado: todo va por contactos / quién te presenta | 45 | R036 «si no te presentan, no existes»; R184 «en España sin padrino no entras»; R116 «aquí me preguntan "de quién vienes"» |
| Red homogénea o sin red local (nueva ciudad, país, sector) | 38 | R005 «fuera no conozco a nadie»; R013 «allá tenía una red de 15 años; acá nadie sabe quién soy»; R033 «mi red es un 90 % auditores» |
| Falta de tiempo y de horarios compatibles | 34 | R123 «todo el networking del sector es ... a las 9 de la noche»; R107 «en temporada no tengo ni un minuto»; R014 turnos y niños |
| Apuro o vergüenza al pedir o escribir en frío | 34 | R103 «me da vergüenza escribir a alguien que no conozco para pedirle algo»; R004 «pedir favores ... me da muchísimo apuro»; R180 «me da corte presentarme» |
| Sin respuesta / «hablamos» que no llega | 28 | R084 «la gente dice "hablamos" y luego nunca hablamos»; R190 «a los recruiters les escribes y no contesta nadie»; R186 «escribir cuarenta mensajes y que contesten tres» |
| Edad: me siento invisible | 21 | R034 «a partir de cierta edad en LinkedIn eres invisible»; R199 «parece que todo el mundo tiene 28 años»; R141 vergüenza «a mi edad» |
| Sin saber a quién escribir ni cómo hacer seguimiento | 8 | R055 «no saber ni por dónde empezar»; R180; R045 |
| Discreción: no poder decir que busco cambio | 6 | R031 «mi despacho se entera en dos días»; R129 «le llegue a tu jefe»; R139 |
| Saturación, spam y mensajes de IA | 5 | R010 «no te contesta ni el bot»; R007 «todos reciben cien mensajes al día»; R146 |
| Relaciones utilitarias («pedir trabajo con otras palabras») | 4 | R021 «el networking parece pedir trabajo con otras palabras»; R126; R173 «te tratan como un recurso» |

La IA y la saturación casi no salen aquí (5), sino en P21. La frustración es de acceso, de tiempo y de pudor.

### P17. Herramienta ideal (164 de 200 con ≥1 tema; 7 vacías)

| Tema | N | Citas |
|---|---|---|
| Que me conecte o presente con alguien concreto (intro cálida / alguien que ya hizo el salto). Es un techo por amplitud | 85 | R150 «que me presentara a alguien en concreto con una excusa clara ... no tuviera que ser yo la que da el primer paso en frío»; R081 «con la intro ya hecha»; R010 «un mapa de quién trabaja en datos en cada club y alguien que me presente» |
| Avisos de oportunidades antes de que sean públicas | 57 | R077 «qué documentales han conseguido ayudas públicas, porque esos van a necesitar producción en unos meses»; R092 avisar «cuando alguien se va de un departamento»; R069 fisios «aunque no estén buscando activamente» |
| Decirme quién está dentro de las empresas que me interesan y a quién escribir | 50 | R056 «un mapa de quién está en qué compañía ... ahora lo hago de memoria y con un Excel»; R060 mapa de empresas agro con I+D y quién trabaja en cada una; R034 «con quién hablar primero» |
| Ayuda con el primer mensaje, sin parecer spam | 37 | R196 «sin que suene a súplica»; R046 «que me ayudara a romper el hielo»; R086 «sin que parezca spam» |
| Encontrar socios, pares o colaboradores complementarios | 20 | R068 «tipo match, pero de clínicas»; R067 «que no sea otra plataforma de citas que me quite el 30 %»; R050 buscador de socios |
| Discreción: que no se entere mi empresa (regex ampliada) | 13 | R083 «sin que se enterara mi empresa»; R145; R045 |
| Formato pequeño o que respete mi tiempo (móvil, 15 min, comida de 4-5) | 10 | R072 «desde el móvil en el tren: una o dos personas por semana»; R074 «comida de 4 o 5 personas, no eventos enormes» |
| Traducir mi perfil al lenguaje del sector destino | 9 | R070 «tradujera mi experiencia en la administración al lenguaje de empresa»; R034 |
| Seguimiento de contactos y recordatorios | 5 | R165 «ayude a hacer seguimiento porque se me escapan»; R048; R041 |

Lo pedido: **un mapa de quién está dónde con la intro hecha** y avisos de lo que aún no es público. Casi nadie pide «más eventos» o «más contenido».

### P9. Mayor reto profesional (170 de 200 con ≥1 tema)

| Tema | N | Citas |
|---|---|---|
| Cambiar de sector, reinventarse o salir de donde estoy | 53 | R047 «tengo la formación, pero no el puesto en el CV»; R063 «con 50 años, cambiar otra vez»; R055 «entrar en el mundo de la docencia sin conocer a nadie» |
| Conseguir clientes o ingresos estables (autónomos, estacionalidad, licitaciones) | 52 | R049 «pensé que algunos clientes se vendrían conmigo y casi ninguno lo hizo»; R094 «clientes de invierno»; R090 depende «de que salga una licitación» |
| Decidir camino (quedarme o irme, técnico o gestión, sin irme de mi ciudad) | 40 | R111 «si sales del grupo no hay vida en el sector»; R020; R043 «un trabajo mejor pagado en Murcia sin tener que irme a Madrid» |
| Sin red útil (ciudad nueva, vuelta, sector cerrado) | 29 | R184 «en Asturias no me conoce nadie, y en Madrid tampoco»; R012 «no conozco las empresas de aquí»; R080 reconstruir la red |
| Primer empleo o experiencia que no se valora | 25 | R021 «todo el mundo pide dos años de experiencia para un puesto de junior»; R110 «mi currículum tiene un agujero de cinco años»; R197 |
| Edad (45+) y vigencia profesional | 22 | R063; R052 «reinventarme con más de 50 años sin empezar de cero»; R101 |
| IA, plataformas e intermediarios sobre el oficio | 20 | R100 clientes «me piden "revisar" lo de la máquina por un tercio»; R099 las agencias «se quedan con más de la mitad»; R098 |
| Encontrar socio, equipo o talento | 17 | R050 «necesitaría un socio»; R121; R075 contratar bioinformáticos |
| Financiación o inversión | 13 | R017 «levantar la serie A»; R096 «financiar el siguiente juego sin depender de un publisher»; R064 |
| Pasar los procesos de selección | 10 | R006 «en la parte de comportamiento me tumban y no sé por qué»; R007; R197 |

### P11. A quién quiere conocer (180 de 200 con ≥1 tema; techos)

| Perfil buscado | N | Citas |
|---|---|---|
| Gente que ya hizo el mismo salto y cuenta cómo | 103 | R128 «alguien de 30 y pocos ... que hace 5 años estuviera como yo»; R126 «que hayan pasado de automoción a renovables y me cuenten qué valoran en una entrevista»; R060 «doctores que hayan salido de la academia» |
| Quien decide o contrata (jefes, directores, responsables) en las empresas objetivo | 100 | R119 «directoras de marketing o de eventos de laboratorios ... que organicen convenciones»; R024 responsables de QA «antes de que salga publicado»; R174 |
| Socios, cofundadores, perfil complementario | 71 | R121 «un socio que sepa de gestión y finanzas»; R122 «un CTO ... con equity»; R144 «un aparejador local con cartera» |
| Pares de mi ciudad o sector para intercambiar | 70 | R117 «otras mujeres que estén en cuerpos técnicos»; R131 «gente con la que tomar algo»; R139 |
| Clientes o compradores directos | 36 | R143 «promotores y family offices»; R160 «agencias y brokers de Escandinavia»; R002 |
| Inversores | 21 | R122 «family offices»; R037 «fondos de impacto»; R017 |

### P25. Qué le hace contestar a un desconocido (157 de 200 con ≥1 tema)

| Tema | N | Citas |
|---|---|---|
| Mensaje concreto, corto, al grano | 66 | R164 «corto y al grano ... un mensaje de tres párrafos lo dejo para luego, y luego no llega nunca»; R177 «en dos líneas, sin rodeos»; R132 lo lee en la caseta de obra |
| Mismo oficio, sector, lugar o comunidad | 40 | R131 «si es de caminos, contesto aunque no lo conozca de nada»; R109 «que sea de aquí de la isla»; R117 «a otra mujer del deporte le contesto siempre» |
| Que me lo presente o recomiende alguien que conozco | 33 | R135 «si me lo presenta alguien, siempre. En frío depende de si se ha molestado en mirar a qué me dedico»; R023; R103 |
| Que no intente venderme algo | 29 | R012 «un café en Málaga, sí; una "llamada de descubrimiento", no»; R111 «si es una "colaboración" a cambio de visibilidad, no»; R120 |
| Contesto casi a todo / por educación | 22 | R130 «a todo el mundo le respondo algo»; R105 «en ventas aprendes que nunca sabes de dónde sale la siguiente oportunidad»; R100 |
| Que aporte algo o me recuerde mi situación pasada | 18 | R102 «le ayudo como pueda, yo estuve igual hace ocho años»; R137 «a mí me pasaron un contacto así y me cambió todo»; R038 |
| Momento y canal (hora, móvil, tiempo) | 17 | R139 «que quepa en quince minutos»; R144 «a una hora decente»; R132 |
| Que se note que me ha leído (no copia y pega) | 11 | R047 «el "me encanta tu contenido" no cuenta»; R082; R058 «que se note que han leído lo que hago y no solo las palabras clave» |
| Discreción, confianza, sin conflicto de intereses | 10 | R112 «si huele a que se va a enterar alguien de aquí, no»; R145; R129 |
| Casi no recibe mensajes | 4 | R128; R188; R127 |

Reglas de respuesta, de más a menos citada: **corto y concreto, mismo oficio o lugar, presentado por alguien, sin venta.** Con esto se puede construir un «perfil de respuesta» por persona.

### P8. Problemas en las comunidades (160 de 200 con ≥1 tema; 10 vacías)

| Tema | N | Citas |
|---|---|---|
| Mucha queja o ruido; poca utilidad real | 59 | R053 «mucho entusiasmo ... mucho "tengo una idea" y poco más»; R002 «la gente va, escucha y se va. No se habla con nadie»; R197 |
| No encajan conmigo (edad, nivel, perfil, idioma, ciudad) | 50 | R033 «no hay gente de mi momento»; R014 «lo online es muy técnico y muy en inglés»; R059 «nadie tiene contactos en empresa» |
| Ventas, cursos, recruiters y spam | 44 | R067 «todo el mundo vende cursos de cómo llenar tu agenda»; R038 «en las ferias todo el mundo está vendiendo algo o buscando financiación»; R121 |
| Cerradas, siempre los mismos | 41 | R192 «aquí no hay comunidades, hay cuadrillas»; R027 «cuando pregunto algo a veces nadie contesta»; R115 «me sentía fuera de lugar» |
| No participo en ninguna | 11 | R103 «con los horarios de cocina no me da»; R093; R180 |
| Competencia o recelo entre miembros | 10 | R196 «todo el mundo está muy bien hasta que pides algo»; R098 «hay cierto recelo a compartir contactos»; R062 |
| Comunidad dispersa o abandonada | 6 | R078 «los grupos están muertos o solo se usan para felicitar cumpleaños»; R096 «la comunidad está partida en mil sitios»; R020 |

### P13. Qué ha probado (190 de 200 con ≥1 tema; 5 vacías)

| Tema | N | Citas |
|---|---|---|
| LinkedIn y mensajes a gente (techo por amplitud) | 87 | R058 «unos 20 mensajes ... 4 respuestas, 1 llamada»; R051 «15 mensajes ... me contestaron 2»; R081 «contestaron 2 de 15» |
| Eventos y meetups presenciales | 72 | R076 «ir a pases de cortos y quedarme a la copa»; R086 «donde más he sacado ha sido en los meetups, hablando en persona»; R016 «small dinners work much better» |
| Publicar contenido o mejorar visibilidad (posts, charlas, portfolio, web) | 50 | R041 «charlas gratuitas ... funcionaron mejor que cualquier evento»; R086 «el portfolio en Behance no lo ve nadie»; R111 |
| Antiguos compañeros o contactos conocidos (lo que mejor funciona) | 47 | R057 «lo que funciona son los cafés de toda la vida. Lento, pero funciona»; R141 «mi ex compañera de farma, que me ha ayudado muchísimo»; R196 |
| Formación, bootcamps, mentoría de pago | 45 | R061 curso de BIM, 6 plazas; R051 le intentaron vender un máster de 9 000 €; R006 |
| Candidaturas masivas, portales, headhunters | 41 | R055 «mandé el CV a tres academias por email. Nada. Ni un no»; R031; R021 «más de 200 CVs» |
| Nada o poco | 33 | R025 «nada serio»; R127 «nada todavía»; R103 |
| Aceleradoras, subvenciones, publicidad de pago | 8 | R096 ayuda pública denegada; R176 aceleración y business angels; R066 publicidad en buscadores |

**Cifras de respuesta que dan ellas mismas (8 casos, no porcentajes).** Fríos: R151 4 de 60, R051 2 de 15, R081 2 de 15, R038 2 de 10, R058 4 de 20, R026 4 de 15, R054 2 de «4 o 5». Contactos que ya la conocían: R196 9 de 15.

### P21b. Cómo detecta mensajes de IA (188 de 200 con ≥1 tema; 41 vacías)

| Tema | N | Citas |
|---|---|---|
| Proveedores, agencias o vendedores con la misma plantilla | 98 | R118 «nos encantaría colaborar con tu increíble agencia. Si fueran novias, contestaba»; R106 «me sé la plantilla de memoria»; R016 «same flattering line about my "impressive journey"» |
| Se nota por la estructura, el tono o las frases huecas | 80 | R020 «se ve que montan el mensaje a trozos con mi perfil»; R185 «ponen mal hasta el nombre del banco»; R091 «frases perfectes i buides» |
| Los ignoro o borro sin leer | 49 | R076 «directos a la papelera»; R066 «los borro sin leer»; R028 «la mitad ni los abro» |
| Recruiters o headhunters con mensajes calcados | 41 | R149 «un "encajas perfectamente" que da risa»; R140 «se nota la plantilla»; R026 |
| No lo noto o no recibo (incluye las 41 respuestas vacías) | 45 | R049 «a mí casi no me escribe nadie»; R136; R162 |
| Miro el fondo: si encaja, contesto igual | 8 | R006 «si el fondo encaja contesto igual»; R074; R036 «aun así miro el deck» |
| Comentarios genéricos en mis posts | 8 | R021 «"gran aporte, gracias por compartir". Bots o gente con bot»; R111; R041 |

Complemento, P20b (uso de la IA): escribir o pulir mensajes y correos 96 · adaptar CV y cartas 50 · investigar y resumir 20 · preparar entrevistas 13. Desconfían o no la usan 37. Dicen que inventa o suena a plantilla 12. **R051:** «me inventó cosas que no he hecho nunca». **R196:** borró un post porque «sonaba a otra persona, demasiado contenta». **R151:** probó IA para mensajes a candidatos y «la tasa de respuesta se fue al suelo».

---

## 4. Segmentos

Para cada segmento: tamaño, dolor principal (P9 y P12), pago (P18) y objetivos (P10). Los segmentos se solapan. Los grupos con menos de 20 personas, en casos.

| Segmento | N | Dolor principal (P9 / P12) | Pagaría (P18) | Objetivos P10 (top) |
|---|---|---|---|---|
| **Búsqueda activa** (P1: «buscando empleo» o «empleado y buscando cambio») | 76 | Cambiar de sector (34) / eventos que no encajan (24), contactos cerrados (20), apuro al pedir (20) | 30 sí, 3 empresa, 43 no | Cambiar de trabajo 54 · mentor 35 · preparar entrevistas con alguien de dentro 33 |
| de ellos, **parados** | 7 | Primer empleo o experiencia que no se valora (5 casos) / apuro (3) | **0 de 7 pagaría** | Cambiar de sector 5 · mentor 4 · entrevistas 3 |
| **Quieren cambiar de sector** (P10) | 39 | Reinventarse (20), edad (9) / apuro (14) | 12 sí, 2 empresa, 25 no | Mentor 16 · entrevistas con alguien de dentro 15 |
| **Recién mudados** (cambios_recientes) | 50 | Sin red útil (10) / cerrado (15), sin red local (14) | 20 sí, 5 empresa, 25 no | Conocer gente en mi ciudad 30 · cambiar de trabajo 22 |
| **Freelance** (P1) | 41 | Clientes e ingresos (26), IA y plataformas (12) / eventos que no encajan (13) | **21 sí**, 20 no | **Conseguir clientes 40 de 41** · visibilidad 15 · partners 13 |
| **Fundadores** (P1) | 14 | Financiación (7 casos) / sin respuesta (4), tiempo (4) | **12 de 14 sí** (3 pagarían >30 €), 2 no | Levantar inversión 10 · cofundador 7 · partners 6 |
| **Reciben >20 mensajes/mes** (P24) | 34 | Clientes (11), socios y talento (7) / sin respuesta (11), tiempo (8) | 19 sí, 8 empresa, 7 no | Contratar talento 15 · aprender de gente del sector 14 |
| de ellos, **Senior o superior** | 27 | Socios y talento (7), clientes (7) / sin respuesta (7) | 14 sí, 8 empresa, 5 no | Contratar talento 11 · aprender 9 |
| **Recruiters** (rol_actual) | 8 | Que los candidatos no contestan (5 casos) | 5 sí (4 ≤10 €), 1 empresa, 2 no | Contratar talento 6 · aprender 5 |
| **Despidos, ERE, cierre o paro** (cambios) | 29 | Reinventarse (10) / eventos que no encajan (8) | 12 sí, 17 no | Cambiar de trabajo 10 · mentor 9 · cofundador 8 |
| **Contratan ahora o en 6 meses** (P23) | 32 | Clientes (11), socio y equipo (10) / sin respuesta (11) | 18 sí, 6 empresa, 8 no | Contratar talento 17 · aprender 11 |

Lectura:
- **Los segmentos con más dolor pagan menos.** Parados 0 de 7, cambio de sector 12 de 39.
- **Los que más pagan** son freelance (21 de 41), fundadores (12 de 14) y quienes reciben más de 20 mensajes (19 de 34 más 8 por empresa).
- **Búsqueda activa tiene el mayor volumen** (76) y pago medio (30 de 76). Es el primer mercado, pero con ticket bajo: 16 de ellos ≤10 €, 13 entre 10-30 €, 1 >30 €.
- **Fuera de Madrid y Barcelona** viven 43 de las 76 personas en búsqueda activa. Sobre las 200: el tema «sector cerrado» lo mencionan 17 de las 76 que viven en Madrid o Barcelona y 28 de las 124 del resto. No es solo cosa de ciudades pequeñas.

---

## 5. Grafo de relaciones

### 5.1 Estructura
- **200 nodos, 415 aristas únicas.** Grado: media 4,15, mediana 3, máximo 25. **15 personas aisladas**, 38 con un solo contacto, 71 con 5 o más.
- **17 componentes:** uno gigante de 183 personas, una pareja aparte y los 15 aislados. Distancia media dentro del gigante: 3,9 pasos (máximo 10).
- **Aislados:** R049, R058, R064, R065, R068, R069, R103, R123, R125, R147, R158, R184, R192, R195, R200. 5 son freelance y 4 «empleado y buscando cambio». 9 dan 2 de satisfacción.
- **Fuerza del lazo:** Débil 291 (70 %), Media 123 (30 %), **Fuerte 1**. Tipos de relación: eventos y comunidades 121 · amigos/conocidos de la ciudad 93 · contacto online sin trato 80 · recruiter-candidato 44 · cliente o proveedor 44 · excompañeros 20 · compañeros de estudios 11 · compañeros de trabajo ahora 2.
- **Confianza para pedir un favor:** No 196 (47 %) · Quizá 155 (37 %) · Sí 64 (15 %). Ningún lazo online sin trato tiene «Sí». Los lazos recruiter-candidato son todos débiles (23 «No», 21 «Quizá»). **75 de 200 personas tienen al menos un contacto de «Sí»; 152 tienen alguno de «Sí» o «Quizá».**
- **Lazos dormidos** (fuerza Media o Fuerte sin contacto reciente):
  - 16 de 124 llevan 1 año o más sin hablar (12 entre 1 y 3 años, 4 más de 3). 13 son «Quizá» y 3 «No»; ninguno «Sí».
  - De esos 16: conocidos de eventos 8, compañeros de estudios 3, clientes 3, excompañeros 1, amigos de la ciudad 1.
  - 42 de 124 llevan 6 meses o más sin hablar; 33 de ellos son «Quizá» y ninguno «Sí».
  - Del resto, 66 de los 291 débiles hablaron en los últimos 6 meses.
- **Aviso de calidad:** 16 de las 40 aristas con último contacto «hace más de 3 años» dicen conocerse desde 2024 o después. Es una incoherencia de la simulación; no usar el «tiempo sin contacto» como dato fino.

### 5.2 Puentes y hubs
- **Los 8 recruiters** (R062, R151, R156, R157, R167, R170, R186, R198) están en **90 de 415 aristas** (22 %) y acumulan **el 22,8 % de la intermediación.** R198 es el mayor hub (grado 25, intermediación 3 625). Sin contar recruiters, el grado medio cae a 3,4 y **18 personas** (no 15) se quedan sin contactos.
- **Puntos de articulación: 41 personas.** Quitar a R156 separa a 3, 2 y 1 persona más; R198, R176, R075 y R178 aíslan grupos de 3 o 4. Aristas-puente: 49.
- **Puentes que no son recruiters:** R021 (full stack freelance, grado 13), R082 (comunicación, 18), R173 (SAP freelance, 14), R176 (cuidados, 5), R175, R187.
- **265 de 415 aristas cruzan áreas** y 282 son de la misma ciudad. Sin recruiters, 139 de 325 son del mismo área y 246 de la misma ciudad. La red es local y poco sectorial.

### 5.3 Caso de uso clave: ¿llego a mis empresas objetivo? (P26)

**Datos de partida:** 191 personas con ≥1 empresa objetivo (9 sin ninguna), 443 pares persona-empresa (media 2,2), 253 empresas distintas. Más pedidas: Lumio (E008) 14 · Rutalia (E007) 13 · Solenta (E023) 12 · Enercia (E022) 11. «Contacto en la empresa» = alguien de las 200 con esa empresa en su historial, con `actual = Sí` o que trabajó antes.

| Medida | Resultado |
|---|---|
| Pares con **alguien en las 200 dentro hoy** | 86 de 443 |
| Pares con alguien dentro hoy o antes | 250 de 443 (193 sin nadie) |
| **Pares alcanzables** por 1.er o 2.º grado (hoy o antes) | **100 de 443 (22,6 %)** |
|  de ellos: 1.er grado hoy · 1.er grado antes · 2.º hoy · 2.º antes | 13 · 33 · 13 · 41 |
| Pares con alguien **dentro hoy** a 1.er o 2.º grado | 32 de 443 |
| **Personas con ≥1 camino** | **79 de 191 (41 %)** |
| Personas con camino a alguien que trabaja ahí hoy | 26 de 191 |
| **Personas sin ningún camino** | **112 de 191 (59 %)** |
| Empresas objetivo con alguien dentro hoy en las 200 | 53 de 253 |
| Empresas objetivo con alguien hoy o antes | 127 de 253 (126 sin nadie) |

**Por qué no hay camino (las 112):**

| Causa | Personas |
|---|---|
| Aisladas (0 contactos) | 15 |
| Ninguna de sus empresas objetivo tiene a nadie en las 200 | 35 (3 coinciden con las aisladas) |
| Hay alguien dentro, pero a 3 saltos | 33 |
| Hay alguien dentro, pero a 4 o más saltos o desconectado | 32 |

**Por situación (personas con objetivos y con camino):** empleado 24 de 51 · búsqueda de cambio 30 de 69 · freelance 12 de 41 · fundadores 8 de 14 · buscando empleo 4 de 7 · funcionarios 1 de 7 · estudiando 0 de 2.

**Calor de la intro.** De los 100 pares alcanzables, **47 (42 personas) tienen un camino cuyas aristas son «Sí» o «Quizá»**, y **solo 8 (8 personas) tienen camino con todas las aristas «Sí»**: R026→R029→Enercia, R050→R129→R048→Nellulia Abogados, R066→R198→R051→Centro de salud Madrid, R076→R081→Panbarel, R079→R080→Ninsamar, R092→R080→Agencia Brorfata, R097→R076→Estudio Linmovia, R168→R016→R169→Kubbo. **La oportunidad real es ayudar a pedir con «Quizá», no encontrar a alguien con «Sí».**

**Ejemplos con datos:**
- **1.er grado:** R097 (programadora de videojuegos) → R076 (jefe de producción audiovisual, trabaja en **Estudio Linmovia**, E235). Lazo medio, «Sí», hablaron este mes.
- **1.er grado:** R087 → R163 (area export manager en **Grupo Tornal**, E029). Cliente o proveedor, medio, «Quizá», este mes.
- **2.º grado:** R151 → R021 → R152 (ejecutivo de cuentas en **Bransera**, E107). Amigos de la ciudad «Sí», luego eventos «Quizá».
- **2.º grado:** R154 → R155 → R092 (editor comercial en **Agencia Velpilia**, E278). Amigos «Sí», estudios «Quizá».
- **Sin camino:** R007 (senior product manager, 7 contactos) apunta a Pagaro, Rutalia y Forsana, y **nadie de las 200 ha trabajado en ninguna**. No hay intro posible sin ampliar la red.
- **Antigua empleada:** R026 → R029 (abogada que trabajó antes en **Enercia**, E022). Se conocieron en un evento; lazo medio, «Sí», hablaron hace 1-6 meses. Es el camino que se vería en una demo.

**Tamaño de la oportunidad.** En las 200, hay 443 deseos de entrar en una empresa. 250 tienen a alguien conocido en la muestra. **Solo 100 se resuelven con la red actual.** Los otros 150 son el hueco que cubriría un producto que sugiera a quién pedir y cómo. 193 requieren una red mayor que esta semilla.

### 5.4 Lazos ocultos que el historial laboral revela
- **86 pares** de personas coincidieron en la misma empresa con fechas solapadas (≥1 mes). **Solo 29 constan como relación; 57 no.** Afectan a 59 personas.
- **15 pares trabajan hoy en la misma empresa.** Solo 2 relaciones están etiquetadas «compañeros de trabajo ahora».
- Las 20 relaciones «excompañeros» declaradas se confirman todas con el historial (20 de 20).
- Añadiendo esos 57 lazos, los **pares alcanzables suben de 100 a 113 (79 → 86 personas)**, y los que tienen alguien dentro hoy, de 32 a 36.
- **Quitando los 8 recruiters como nodos**, los pares alcanzables bajan de 100 a 71 (sobre 424 pares): casi un tercio del alcance depende de ellos.

---

## 6. Mercado de dos lados dentro de las 200

**Oferta:** mentoría 200 · presentar a gente 109 · revisar CV 60 · preparar entrevistas 53 · dar trabajo o encargos 35 · invertir 13 · contratan 32 (más 38 que influyen) · recruiters 8.
**Demanda (P10):** cambiar de trabajo 80 · mentor 62 · aprender 62 · clientes 55 · conocer gente en mi ciudad 53 · entrevista con alguien de dentro 41 · cambiar de sector 39 · cofundador 21 · contratar 17 · inversión 12.

| Emparejamiento | Demanda | Se puede cubrir dentro de las 200 |
|---|---|---|
| **Mentor** (buscan mentor, P10) ↔ alguien de su misma área y más senior (Senior o superior, no recruiter) | 62 | 58 de 62 con algún candidato; **36** si además es de su ciudad; 38 ya a ≤2 saltos |
| **Entrevista con alguien de dentro** ↔ alguien que trabaja hoy en una empresa objetivo | 41 | **23** con alguien dentro hoy; 39 con alguien dentro hoy o antes. De esos 39, los 39 tienen a alguien que ofrece preparar entrevistas o presentar |
| **Cambiar de trabajo** ↔ quien contrata (P23 sí) en su misma área | 80 | 71 con alguien que contrata en su área; solo **18** si además comparten ciudad; 69 a ≤2 saltos |
| **Cambiar de trabajo** ↔ recruiter en su misma área | 80 | **9 de 80** comparten área con un recruiter (7 de 8 recruiters son de «Marketing y RR. HH.»). 60 de 80 no tienen ningún recruiter entre sus contactos |
| **Conseguir clientes** ↔ quien da trabajo o encargos (P22) | 55 | 52 con alguien que da encargos en su misma área (cota alta); **43** a ≤2 saltos |
| **Levantar inversión** ↔ quien invierte o asesora (P22) | 12 | 10 con un inversor a ≤2 saltos; 9 en la misma ciudad |
| **Cofundador o socios** ↔ otros que también buscan | 21 | 12 con otro que busca, en su misma área y ciudad |

Cuidado: «misma área» es amplio (15 áreas). El emparejamiento fino (mismo subsector y rol) sería menor.

**Recruiters, el lado más claro:**
- 8 de 8 reciben más de 20 mensajes al mes (5 reciben más de 50) y 8 de 8 están contratando ahora.
- 4 usan IA «casi siempre».
- 5 de 8 citan en P12 la falta de respuesta como su mayor frustración.
- R151 y R198 describen el mismo problema: los candidatos pasivos reciben «veinte mensajes iguales a la semana» y el suyo se pierde.
- Pagarían: 5 sí (4 ≤10 €, 1 de 10-30 €), 1 solo con empresa, 2 no.
- Tienen 40 candidatos distintos entre sus contactos; **20 de los 80 que quieren cambiar de trabajo** están ahí.

**Quien contrata y a quién llega:** los 32 que contratan están sobre todo en Marketing y RR. HH. (8), Salud (5) y Hostelería (5). 11 son fundadores y 9 son C-level.

---

## 7. Hipótesis de producto

Se ordenan por respaldo en estos datos. Dos reservas: «por qué la IA lo resuelve mejor» es mía, no de la encuesta; y «quién pagaría» sale de P18 con la cautela ya dicha.

### H1. Intros cálidas a empresas objetivo («¿quién conoce a alguien en X?»)
- **Usuario:** quien busca cambio, o entrevistas con alguien de dentro (P10: 80 y 41 de 200); 191 de 200 nombran empresas objetivo.
- **Dolor:** 112 de 191 sin camino hoy; solo 100 de 443 deseos se resuelven con la red existente. P17: 50 piden «quién está dentro y a quién escribir»; 85 piden una intro. R056: «ahora lo hago de memoria y con un Excel». R010: «un mensaje en frío a un club no funciona».
- **Por qué IA ahora:** consolida historial, relaciones y empresas, calcula el mejor camino de 1.º o 2.º grado y redacta la petición con el contexto compartido. Hasta ahora era un Excel manual.
- **Quién paga:** quien prepara entrevistas con alguien de dentro: 22 de 41 (1 >30 €, 6 de 10-30 €). Cambiar de trabajo: 30 de 80. Empresas de outplacement, vía los 19 que dicen «solo si lo paga mi empresa».
- **Demo:** pegar el id de R026 y «Enercia» → ruta R026 → R029 (trabajó antes en Enercia; lazo medio, «Sí», hace 1-6 meses) + borrador de petición. Segundo ejemplo, R097 → R076 → Estudio Linmovia. Mostrar al final el contraejemplo R007: «sin camino, a quién habría que conocer».

### H2. Primer mensaje con contexto verificable, no plantilla
- **Usuario:** quien debe escribir en frío o pedir algo, sobre todo en búsqueda y cambio.
- **Dolor:** 34 de 200 sienten apuro al escribir o pedir; 37 piden ayuda con el primer mensaje; 91 de 200 reciben IA «a menudo» o más. Reglas de P25: corto y concreto (66), mismo oficio (40), presentado por alguien (33), sin venta (29). 7 casos de mensajes fríos con 4 de 60 como peor caso y 4 de 15 como mejor; R151: IA en el mensaje hizo caer la respuesta.
- **Por qué IA ahora:** un LLM con el camino, el dato concreto y las reglas P25 de **esa** persona puede escribir un mensaje de tres líneas con un motivo real, y evitar la frase hueca que la gente ya detecta (80 mencionan estructura y tono).
- **Quién paga:** ojo, los incómodos no pagan: P15 1-2: 12 de 63; P15 4-5: 35 de 57. Pagan los cómodos y activos. Como función de H1 o H5, no como producto aparte.
- **Demo:** el mismo mensaje en versión plantilla («espero que estés bien») y en versión con contexto; cada uno puntuado frente al «perfil de respuesta» P25 del destinatario (p. ej. R164: «corto y al grano»; R135: «si me lo presenta alguien, siempre»).

### H3. Radar de movimientos y oportunidades no publicadas
- **Usuario:** quien busca en sectores sin bolsa (arquitectura, cultura, academia, audiovisual) y freelances.
- **Dolor:** 57 de 200 piden avisos antes de que la oferta sea pública; 45 dicen «todo va por contactos». R092: «cuando alguien se va de un departamento ... se abre una plaza». R001: «en arquitectura no hay bolsa de empleo».
- **Por qué IA ahora:** cruza señales (salidas, nuevos cargos, ayudas públicas, convocatorias) con las empresas objetivo de cada persona y avisa con el nombre de quien decide.
- **Quién paga:** freelance (21 de 41) y búsqueda activa (30 de 76). Respaldo medio.
- **Demo:** en el historial, 29 etapas terminaron desde enero de 2026 (27 empresas); 10 son objetivo de 25 personas (Grupo Nutralia 8, Motoria 5, Grupo Telar 4). Alerta: «alguien acaba de salir de una empresa en la que quieres entrar».

### H4. Red de encargos y derivación para autónomos y pequeñas empresas
- **Usuario:** freelances (41), pequeñas clínicas, estudios y despachos.
- **Dolor:** 40 de 41 freelances quieren clientes; 26 lo citan como reto. R049: «pensé que algunos clientes se vendrían conmigo y casi ninguno lo hizo»; R066-R068 piden una red de derivación recíproca; R173: «los intermediarios se quedan un margen enorme».
- **Por qué IA ahora:** hace de «agente de la red»: entiende qué hace cada uno, a quién deriva, quién da encargos y cuenta quién manda a quién (R048 lo pide literalmente).
- **Quién paga:** **21 de 41** freelance; 29 de 55 de los que quieren clientes (3 >30 €). Es el segmento con mejor pago que no es de directivos.
- **Demo:** 35 personas ofrecen encargos o trabajo. Para 55 que buscan clientes, **43 tienen a alguien que da encargos a ≤2 saltos**. Ejemplo: R173 (SAP, Barcelona) → alcanza a R017, R018 y R075 como posibles encargantes, por contactos de 1 o 2 saltos.

### H5. Bandeja con filtro para quien recibe más de 20 mensajes y contrata
- **Usuario:** 34 de 200 reciben más de 20 mensajes al mes; 32 contratan; 8 son recruiters.
- **Dolor:** ghosting y tiempo (11 y 8 de 34), y ruido de venta (98 mencionan plantillas de proveedores). R132: «si tengo que hacer scroll lo dejo para luego, y luego es nunca».
- **Por qué IA ahora:** clasifica lo entrante por las reglas del propio usuario (P25: corto, mismo oficio, presentado, sin venta), responde a lo que cumple y declina con elegancia lo demás. Hay incentivo en los dos lados: quien escribe sabe si llegará.
- **Quién paga:** la disposición a pagar más alta: **19 de 34 sí, 8 más «solo si paga mi empresa»** (27 de 34), y 4 de las 6 personas que pagarían más de 30 € reciben más de 20 mensajes al mes. Entre C-level, 7 de 10.
- **Demo:** cargar los mensajes de 3 personas con P24 >20 (p. ej. R173, R118, R171), definir su regla con su P25 y mostrar cómo se filtran 10 mensajes sintéticos.

### H6. Reclutamiento por referencia (recruiters + candidatos pasivos vía lazos de confianza)
- **Usuario:** 8 recruiters y los equipos que contratan (32).
- **Dolor:** 5 de 8 recruiters citan la falta de respuesta como frustración; R151 mandó una plantilla a 60 AEs y le contestaron 4. R198: quiere que alguien le diga «quién de mi red conoce a gerentes de pymes industriales».
- **Por qué IA ahora:** en vez de enviar mensajes en frío, busca el contacto común y pide la presentación. Es el mismo grafo de H1 usado desde el otro lado.
- **Quién paga:** 5 de 8 pagarían (4 ≤10 €), 1 más si paga la empresa; la empresa es el pagador natural. n = 8, solo casos.
- **Demo:** R198 (grado 25) como hub: para un perfil «técnico de mantenimiento», mostrar a qué candidatos llega por 1 o 2 saltos. Hoy 9 de 80 que buscan trabajo comparten área con un recruiter: el producto deja ver el desajuste.

### H7. Mentoría de transición («alguien que ya hizo el salto») en sesiones de 20 minutos
- **Usuario:** 62 buscan mentor; 39 quieren cambiar de sector.
- **Dolor:** P11: 103 piden gente que ya hizo el mismo salto. P9: 53 quieren reinventarse. R126: «que hayan pasado de automoción a renovables y me cuenten qué valoran en una entrevista».
- **Por qué IA ahora:** empareja trayectorias (origen → destino) leyendo el historial y la descripción de P22b, y estructura la sesión para que sirva en 20 minutos.
- **Quién paga:** pagarían pocos: mentor 16 de 62, más 7 si paga la empresa (cambio de sector: 12 de 39). Oferta enorme (200 de 200 ofrecen mentoría). Mejor como gancho de red que como ingreso.
- **Demo:** R058 (postdoc, aislada) pide «alguien que venga de farmacia y luego computacional»: buscar en el historial a quien hizo ese camino. 58 de 62 que buscan mentor tienen algún candidato en su área y más senior; 36 si se exige la misma ciudad.

### H8. Grafo desde el CV: excompañeros ocultos y lazos dormidos
- **Usuario:** quien no tiene tiempo de registrar su red (34 piden tiempo en P12) y tras un cambio o mudanza (50).
- **Dolor:** los antiguos compañeros son el mejor canal (125 lo usan, 63 lo eligen como el mejor), pero las relaciones declaradas olvidan 57 de 86 solapes. R026: «mi red de Madrid estaba congelada».
- **Por qué IA ahora:** infiere lazos del historial laboral y propone reactivarlos con un mensaje sencillo (el apuro es el obstáculo en 34).
- **Quién paga:** como función de H1. Por sí sola, el pago es débil: «seguimiento» lo pide solo 5 de 200.
- **Demo:** mostrar la lista de 57 pares «ocultos» y cómo añadirlos sube los pares alcanzables de 100 a 113.

### H9. Búsqueda discreta para quien está empleado y busca cambio
- **Usuario:** 69 de 200 son empleados y buscan cambio.
- **Dolor:** 15 personas piden discreción en alguna respuesta (8 de ellas en este grupo); en P17, 13. R031: «mi despacho se entera en dos días»; R083: «sin que se enterara mi empresa»; R071 busca privado «sin que haya conflicto de intereses».
- **Por qué IA ahora:** puede trabajar con privacidad por defecto: preguntar por el camino sin exponer a la persona que busca, y alertar solo con consentimiento mutuo.
- **Quién paga:** 30 de 69 pagarían (+3 por empresa). Es una condición de H1, más que un producto.
- **Demo:** consulta anónima a R083: «¿quién de mi red conoce a alguien dentro de X?» sin que X ni mi empresa lo sepan.

### H10. Fundadores: intros a inversores y socios
- **Usuario:** 14 fundadores o socios. Mayor propensión de pago (12 de 14).
- **Dolor:** 10 de 14 quieren levantar inversión; 7 quieren cofundador; R016: «warm intros are everything and I've used up a lot of mine», R017 «los inversores no contestan».
- **Por qué IA ahora:** empareja el historial del inversor y lo que financia con el proyecto, y traza la intro más corta.
- **Quién paga:** 12 de 14; 3 por encima de 30 €. Mercado pequeño, con ticket alto.
- **Demo:** 13 personas ofrecen invertir o asesorar. De los 12 que quieren levantar inversión, **10 tienen un inversor a ≤2 saltos**. Mostrar R016 → ruta → inversor.

**Las 3 mejor respaldadas** (dolor + pago + demo posible con estos datos):

| | H1 | H4 | H5 |
|---|---|---|---|
| Dolor | 112 de 191 sin camino | 40 de 41 freelances quieren clientes | 34 de 200 reciben >20 mensajes |
| Pago | 22 de 41 (entrevistas) | 21 de 41 freelance | 27 de 34 (19 + 8 por empresa) |
| Demo | R026 → R029 → Enercia | R173 → encargantes a ≤2 saltos | filtro por reglas P25 |

---

## 8. Las 10 personas a «entrevistar» (P19 = Sí; 80 de 200 aceptan)

80 aceptan: 31 empleado y buscando cambio, 17 empleado, 14 freelance, 10 fundador, 5 buscando empleo, 2 funcionario, 1 estudiante. Selección por segmento y por lo que pueden desmentir o confirmar.

| # | id | Segmento | Por qué |
|---|---|---|---|
| 1 | R196 | Buscando empleo | Parada, 45-54, despedida, con hipoteca; borró su post de IA porque «sonaba a otra persona»; contactos que ya la conocen contestaron 9 de 15. Probar H1 y H9. |
| 2 | R047 | Cambio de sector | Compliance sanitario a tecnológico/IA a los 50, recién llegada a Madrid sin red. Solo pagaría si lo paga la empresa: probar el pagador B2B |
| 3 | R058 | Cambio de sector (academia a empresa) | Postdoc con 0 lazos en la red. 20 mensajes en frío, 4 respuestas, 1 llamada. Pide «alguien con mi mismo camino» (H7) |
| 4 | R184 | Recién mudada o retorno | Diez años fuera; su red está en Londres; también aislada en el grafo y **no pagaría**. Caso límite: ¿qué le serviría sin red? |
| 5 | R026 | Recién mudada + cambio de sector | Respuesta más extensa del dataset en este segmento; red «congelada»; pagaría 10-30 €. Su caso es el de H1 casi al pie de la letra |
| 6 | R173 | Freelance con >20 mensajes | Consultor SAP, grado 14, 21-50 mensajes al mes; sus clientes se jubilan; los intermediarios se quedan el margen (H4, H5) |
| 7 | R118 | Freelance, pagaría >30 € | Wedding planner: 1 de las 6 que pagarían >30 €; quiere eventos de empresa y «los correos al vacío» no se contestan. Probar precio |
| 8 | R016 | Fundador | Responde en inglés, cierra su startup, 55+. Ha gastado sus intros; pagaría >30 € (H10) |
| 9 | R151 | Recruiter | Probó IA en mensajes a 60 AEs: contestaron 4. Ve el problema desde el otro lado de H2 y H6 |
| 10 | R198 | Recruiter (hub) | Mayor grado (25) e intermediación del grafo. Pide «quién de mi red conoce a gerentes de pymes industriales». Probar H6 |

Para probar hipótesis hostiles: R184 y R047 (no pagarían), R196 (paro, 0 de 7 pagan).

---

## 9. Limitaciones y qué no hacer con estas cifras

- **Simulación.** Ninguna cifra vale para el pitch sin contrastarla con personas reales.
- **Codificación por palabras clave.** Los temas de abiertas y los «cambios recientes» son aproximados. Los recuentos grandes (P17 intro 85, P12 eventos 60, P13 LinkedIn 87) son techos; los pequeños, suelos.
- **Red cerrada de 200.** Alcance, mentores e inversores se calculan solo dentro de la muestra. Con una red mayor, el alcance sube. Sirve para mostrar el mecanismo, no el tamaño de mercado.
- **«Misma área» es amplio.** Los emparejamientos por área sobreestiman.
- **«Fuerte» solo aparece una vez.** Los lazos dormidos se calculan sobre «Media».
- **Inconsistencias:** 16 de 40 aristas «más de 3 años sin contacto» se conocen desde 2024 o después. 25 personas tienen más de una etapa actual.
- **Segmentos pequeños:** parados 7, fundadores 14, recruiters 8, estudiantes 2. Solo casos.
- **Pago.** El pago declarado no es precio ni conversión.
