# Pitch de ReiNet con el caso de Alex Aguirre: guion y fuentes

13/12/2026, 11:55 (hora de Madrid); 12:45, el caso pasa de CTO a cofundador. Pedido por Angels. Material interno: este archivo no se enseña.

## Qué hay en esta carpeta

| Archivo | Para qué |
|---|---|
| `pitch.html` | La presentación que se proyecta. Es un solo archivo con todo dentro (fuente, logo, QR y foto de Alex): no carga nada de internet ni de otras carpetas, así que se puede copiar suelto a cualquier ordenador y abrir con doble clic. |
| `pitch.pdf` | Las 5 diapositivas en PDF, sin la portada, con la última versión de cada una, para la entrega en BuilderBase y como respaldo. |
| `pitch.src.html`, `build.py` | El código fuente y el script que genera los dos archivos de arriba: `python -I docs/pitch/alex/build.py`. Hace falta Chrome. |
| `archivo-latin.woff2` | Archivo, la única tipografía de la marca (licencia OFL, de Google Fonts). |

## Cómo proyectarla en la tele

1. Conecta el portátil a la tele por HDMI y abre `pitch.html` en Chrome. No hace falta internet para las diapositivas, pero sí para la demo.
2. Pulsa **F** para la pantalla completa. Se adapta a cualquier pantalla y se ve mejor en 16:9 a 1920×1080.
3. Avanza con **→**, la barra espaciadora o un mando de presentación (envía Av Pág), y retrocede con **←**. Un clic en la parte derecha de la pantalla avanza y en la izquierda retrocede. Las teclas **1** a **5** saltan a cada diapositiva y **0** vuelve a la portada.
4. Para la demo, cambia a la pestaña de la app (https://reinet-working.vercel.app/app/) con Cmd+Tab o Alt+Tab. Déjala abierta y con la sesión iniciada antes de subir.
5. La dirección guarda la posición (`#3.2` es la diapositiva 3, paso 2): si recargas, vuelve al mismo punto.

## Guion paso a paso (en inglés en el escenario, unos 5 minutos con la demo)

Cada pulsación de → hace aparecer lo siguiente.

**Portada** (antes de empezar): logo animado (más pequeño), «Reinventing Networking», que se cierra en «ReiNet», y «Meaningful connections in seconds», con el equipo abajo. Se queda en pantalla mientras os presentan. No sale en el PDF, para que la entrega siga teniendo 5 diapositivas. La tecla **0** vuelve a ella.

**1 · Problem** (0:00)
- Paso 0, «Alex needs a co-founder.»: *"This is Alex. Alex needs a co-founder."*
- Paso 0, la foto de Alex junto al título y el QR grande a la derecha (que lo escaneen ya). Paso 1, una sola frase en pantalla («Alex writes to strangers on LinkedIn, while the right person might be in this room.»): *"He's a founder. Today he searches LinkedIn, writes to strangers and waits. The right person might be in this room, and neither of them knows it."*
- Paso 2: *"In the challenge survey, half of the people rate their network 1 or 2 out of 5. Nobody gives it a 5."*
- Paso 3: *"Half made two useful connections or fewer in three months."*
- Paso 4: *"And 91 of 200 get AI-written messages often or almost always."*

**2 · Technical solution** (0:30)
- **Vacía a propósito** (13/12, pedido por Angels): la rellena Miguel. Solo queda la cabecera, que desde el 13/12 a las 14:25 dice «2 / 5 · Technical solution» (antes «Users»). El contenido anterior (dos columnas, quien busca paga y quien es encontrado no) está en el historial de git, commit d0ab56b.

**3 · Product** (0:45)
- Paso 0, **la animación del logo** en fondo negro (los dos aros entran desde los lados, sale el punto naranja con una onda, luego «ReiNet» y la frase). Espera unos 4 segundos sin hablar. Después: *"Don't write to strangers. Ask their agent."*
- Paso 1, el móvil con el QR en la pantalla: *"Scan it now. Look yourself up by name."*
- Paso 2, Alex escribe su petición, letra a letra; el mensaje se monta sobre el móvil.
- Paso 3, sale «Live demo» en el móvil (los 30 puntos y «Match → Double yes → Their channel» ya no están en la diapositiva, pedido por Angels el 13/12 a las 14:50): *"His agent checked 30 profiles. The code decides who fits. Two fit, and both said yes. Let me show you."* Se hace clic en **reinet-working.vercel.app/app**, debajo del móvil: abre la app en una pestaña nueva y no pasa de diapositiva. Aquí se pasa a la app (demo de 1:30 a 4:00, según `docs/guion.md` §5).

**4 · Business** (4:00)
- Paso 0, el título: *"Having an agent is free. You pay only when the other person says yes."*
- Paso 1, las tres columnas con precio: *"Everyone gets five matches a day. A match is a double yes: both people said yes. Founders and freelancers pay 19 euros a month for a higher limit, or per extra match. Recruiters pay 99 euros a month per seat: candidates who want to talk now. In the challenge data, 12 of 14 founders said they would pay."*
- Por qué ahora, una frase: *"Why now: AI made writing messages free, so inboxes fill up with them. Now an agent can read them for you, and only bring you the ones where both sides want to talk."*
- Si sale rentable, una frase: *"Each match costs us cents in Claude. We charge in euros."*
- Cómo llegamos, una frase: *"We go in through events and communities, starting with this room."*
- Cierre de la diapositiva, sin explicarlo: *"The agent finds. You earn the trust."*
- No se dice: cuántos matches o mensajes en total, porcentajes de aceptación, «MCP», «agents talking to agents», «Tinder». Los «would pay» del dataset son respuestas simuladas: se dicen como «in the challenge data», nunca como mercado.

**Respuestas preparadas para las preguntas de negocio**
- **Ramón: «¿Por qué no lo hace ya LinkedIn o nuestro Gravity?»** *"Gravity introduces Nova members inside Nova, three introductions a year. LinkedIn charges you to send a message, whether or not anyone answers. ReiNet works on top of the networks you already use: your agent asks the other person's agent, and you only pay when both say yes. Nova is our outside source, and the recruiter plan sits next to Nova Recruiter, not against it."*
- **Eduardo: «Si ordenáis personas para recruiters, ¿es alto riesgo según el AI Act?»** *"The candidate sees the request first and decides. The recruiter never gets a ranking: only the people who already said yes, each with why it fits."* **Comprobar con Miguel antes de decirlo** que la app no enseña al recruiter una lista ordenada.
- **Cristian: «¿Cuánto cuesta cada recomendación?»** *"Reading a person costs us about two cents, measured."* Con unas tres peticiones por match, menos de 1 € de Claude por match (HIPÓTESIS, `docs/modelo-negocio.md`).
- **«¿De dónde salen 19 y 99?»** *"19 sits inside the 10 to 30 euros a month that people who would pay give in the challenge data. 99 is per seat for teams that hire, next to what Nova Recruiter charges."* (Starter, 49 € al mes; Growth, 199 €.)
- **«¿Cuánto ingresaríais?»** Solo si lo preguntan, y como HIPÓTESIS: con 500 suscriptores el primer año (325 fundadores y freelancers, 175 recruiters), unos 282.000 € al año, sin contar los matches extra.

**5 · Next** (4:20). Tres etapas en columnas (el mes que viene, meses 2 y 3, meses 4 a 6) y dos filas, producto y técnica arriba y negocio y marketing abajo (pedido por Angels el 13/12 a las 15:20).
- Paso 1, la fila de producto y técnica: *"On the product side: next month real people claim their agent, with verified identity and a delete button. Then calendar and WhatsApp, and an agent that only alerts you when something new fits. By month six, payments are in."*
- Paso 2, la fila de negocio y marketing: *"On the business side: we launch here, with this room, and we count useful connections by asking both people. Then the first recruiters on the monthly plan. Then events and communities as the way in, starting with Nova, one city at a time."*
- **Paso final, el cierre** en negro con el logo, la frase, el equipo y el QR. Se queda en pantalla durante las preguntas.

## De dónde sale cada dato

| Dónde | Dato | Fuente | Tipo |
|---|---|---|---|
| 1 | Alex Aguirre es fundador | LinkedIn de Alex leído el 12/12 (`analisis/sala/linkedin/perfiles.json`: «Fundador de THEOVERCODE · Presidente de UCM AI») y su ficha web (`analisis/sala/web/84e428d3-….json`: THEOVERCODE.AI, fundador desde agosto de 2025) | Dato público |
| 1 | Alex busca un cofundador | Lo dijo Angels el 13/12 a las 12:38 («busca un co founder más bien»); sustituye al CTO del deck de Miguel. Falta saber qué perfil de cofundador: en las diapositivas va como **técnico**, por coherencia con la prueba medida. | Dicho por el equipo; perfil pendiente de confirmar |
| 1 | Foto de Alex | La misma que usa la app (`prototypes/app/fotos.js`, clave `T-ALEX`): su foto de perfil, bajada del servidor de imágenes el 13/12 a las 13:46, reducida a 400 px (`alex.png`) e incrustada en `pitch.html` al generar | Foto del propio Alex |
| Portada | «Meaningful connections in seconds» | Subtítulo elegido por Angels (13/12, 12:48) | Lema |
| 1 | 100 de 200 valoran su red con un 1 o un 2 sobre 5, y nadie le da un 5 | `respuestas.csv`, columna `p14_satisfaccion_red`: 1 → 12, 2 → 88, 3 → 87, 4 → 13 y 5 → 0. Contado hoy. | Kit, respuestas simuladas |
| 1 | 99 de 200 hicieron 2 o menos conexiones útiles en 3 meses | `respuestas.csv`, columna `p03_conexiones_nuevas_3m`: 0 → 13, 1 → 39 y 2 → 47. Contado hoy. | Kit, respuestas simuladas |
| 1 | 91 de 200 reciben mensajes que suenan a IA a menudo o casi siempre | `kit/csv/respuestas.csv`, columna `p21_mensajes_ia`: «A menudo» 74 + «Casi todos los que recibo» 17 = 91. Recontado hoy con script. | Kit, respuestas simuladas |
| 1 | No se usa el «≈79 de 200 los ignoran» del deck anterior | Sale de leer respuestas abiertas a mano (`docs/investigacion/datos-soluciones.md`, marcado con ≈). Lo he quitado porque no se puede recontar igual de limpio. | — |
| 2 (ya no sale: la diapositiva 2 está vacía para Miguel) | Pagarían 12 de 14 fundadores y 21 de 41 autónomos | `respuestas.csv`: `p01_situacion_laboral` («Fundador/a o socio/a» 14, «Autónomo/a o freelance» 41) cruzada con `p18_pagaria` empezando por «Sí». Recontado hoy. | Kit, respuestas simuladas |
| Guion | 2 de los 14 fundadores del kit buscan justo un CTO o cofundador técnico (R016 y R122) | `respuestas.csv`, columna `p11_conexiones_que_buscas`. Se puede usar en las preguntas para defender el caso. | Kit, respuestas simuladas |
| 3 | La petición «A technical co-founder with product and AI experience who wants equity, in Madrid» | Adaptada de la que se probó en producción («A CTO … who wants equity», `docs/guion.md` §2). | Escenario de demo |
| 3 | 30 agentes consultados (6 de ReiNet y 24 de listas de Nova), 2 encajan y dicen que sí | Prueba en producción del 13/12 a las 03:26 con el caso de Alex buscando CTO con equity (la redacción era «CTO», no «co-founder»: **conviene repetirla con la frase nueva antes de subir** y cambiar la cifra si sale otra) (`docs/estado-actual.md`, entrada «flujos de quien paga»). Sustituye al «Example: 24 · 19 · 5» del deck anterior, que era un ejemplo inventado. | Medido |
| 3 | La posición de los 2 puntos naranjas entre los 30 | Elegida para que se vea bien | Dibujo, no dato |
| 3 y cierre | QR | `docs/pitch/qr.svg`, abre https://reinet-working.vercel.app/app/ (la dirección nueva del commit 0fc81c0 de Miguel; la vieja, reinet-blond, sigue funcionando). Regenerado el 13/12 con `npx qrcode@1.5.4 -t svg -d 1a1a1aff -l ffffffff`, la misma herramienta que el anterior. | — |
| 4 | Gratis con 5 matches al día; pago por match extra o más límite para fundadores y freelancers; suscripción mensual para recruiters | Notas de la reunión del equipo del 13/12, pasadas por Angels a las 13:55. «Match = doble sí» es la lectura de Claude para cuadrarlo con «pagas solo cuando la otra persona dice que sí» (dossier del jurado): **pendiente de que el equipo lo confirme** | Decisión del equipo; sin precios todavía |
| Guion (ya no sale en la diapositiva 4) | Unos 2 céntimos por leer a una persona | `docs/estado-actual.md`, 13/12 01:05: «unos 0,02 $ de Apify por persona», medido con cinco personas reales | Medido (en dólares) |
| 4 (ya no sale) | 91 de 200 reciben a menudo mensajes que suenan a IA | El mismo dato de la diapositiva 1 (`p21_mensajes_ia`) | Kit, respuestas simuladas |
| Guion | Recruiters «junto a lo que cobra Nova Recruiter»: Starter 49 €/mes, Growth 199 €/mes | `docs/investigacion/nova-mcp.md`, tabla de planes | Dato del producto de Nova |
| 4 | 19 € al mes (fundadores y freelancers) y 99 € al mes por puesto (recruiters) | Propuesta de Claude aceptada por Angels el 13/12: 19 € dentro de los 10-30 €/mes de quienes pagarían (P18); 99 € por puesto, de `docs/modelo-negocio.md` | Propuesta |
| 4 | Pagarían 12 de 14 fundadores, 21 de 41 autónomos y 18 de 32 de los que contratan | `docs/investigacion/datos-soluciones.md`, sección 2 y línea de quien contrata (P18 × P1). Respuestas simuladas | Dato del kit |
| — | Ya no sale el 29 € por conexión aceptada (`docs/modelo-negocio.md`, 12/12): el equipo cambió el modelo el 13/12 | — | — |
| 5 | Seis listas de Nova de unos 500 perfiles, leídas por su API, en el entorno de pruebas | `docs/estado-actual.md`, 13/12 03:05 (`api/_nova.js`, `api/_nova_data.js`) | Construido |
| 5 | Avisos por Telegram | `api/telegram.js`, `api/_notify.js`; `docs/estado-actual.md`, 13/12 10:30 | Construido |
| 5 | Conexiones útiles, preguntando a los dos después | Métrica propuesta; es la respuesta que sugiere el dossier del jurado. **Aún no hay ninguna cifra real** y no se dice ninguna. | Propuesta |

## Lo que he cambiado respecto al deck de Miguel (`docs/pitch/deck-alex-cto.*`)

- El embudo usa la medición real de producción (30 consultados, 2 sí) en lugar del ejemplo inventado (24 · 19 · 5).
- Marca según las reglas de Angels: el logo «Encuentro, dos círculos» (antes era un punto), solo la tipografía Archivo, el naranja solo como relleno (antes había palabras en naranja) y etiquetas sin mayúsculas forzadas ni espaciado entre letras.
- Quitado el «≈79 de 200»; el precio va marcado como propuesta.
- Añadidas la animación del logo al presentar la solución y el cierre en negro.
- El deck anterior se queda donde estaba, sin tocarlo.

## Pendiente

- Confirmar qué perfil de cofundador busca Alex (técnico, de negocio, etc.) y repetir la prueba en producción con esa frase.
- Probarlo en la tele de la sala con el mando que haya.

## Otra cifra del kit, por si hace falta

- El canal más útil para hacer contactos es «Antiguos compañeros de trabajo» (63 de 200), y LinkedIn solo lo elige el 20 de 200 (`p06_canal_mas_util`). Sirve para defender en las preguntas que las presentaciones entre conocidos funcionan mejor que las plataformas.
