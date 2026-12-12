# Onboarding de ReiNet (12-dic)

Antes, la demo arrancaba con «busca tu nombre» y soltaba recomendaciones sin saber para qué buscabas gente. Por eso se veía genérica. Ahora hay cuatro pasos antes de los resultados. El código está en `web/app.js`, en las funciones `onboard`, `obAbout`, `obAsk` y `results`.

## 1. Conectar

**Añadir ReiNet a tu IA**, como hace Shakers con `mcp.shakersworks.com/mcp` y `npx shakers-cli mcp install`:

| Cliente | Cómo | Estado |
|---|---|---|
| Claude web o Desktop | Settings → Connectors → Add custom connector → URL | planificado: URL remota cuando despleguemos |
| ChatGPT | Settings → Apps and connectors → Create (modo desarrollador) → URL | planificado |
| Claude Code | `claude mcp add reinet -- python -I reinet/motor/mcp_server.py` | **funciona hoy** |
| Cursor o Codex | JSON de configuración MCP | planificado |

Sin conectores, se puede pegar un prompt en cualquier chat.

**Qué puede leer.** Cada fuente es un interruptor, agrupadas en cuatro bloques:

| Bloque | Fuentes | Por dónde |
|---|---|---|
| Tu gente | Gmail, Calendar u Outlook, contactos de LinkedIn, CRM o Notion, contactos del móvil | Conectores propios de ReiNet (OAuth directo); LinkedIn con la sesión del propio usuario vía Unipile, que es lo que usa Nova |
| Tu trabajo | Perfil de LinkedIn (enlace), BuilderBase, GitHub, web y prensa, Nova, Shakers | público o su MCP |
| Tus eventos | Entradas en tu correo (Luma, Eventbrite, Meetup, Tito), Luma, Eventbrite y Meetup | Gmail, público o conector propio |
| Tu voz | X, YouTube, pódcast, Instagram (solo cuentas de empresa) | público |

Lo que en la demo es dato real lleva la etiqueta `real`: LinkedIn, BuilderBase, GitHub, la investigación web, Nova (en 15 personas) y Luma. El resto lleva `simulated`.

Por qué así:
- **La exportación oficial de LinkedIn no la hace casi nadie.** Por eso hay tres vías: pegar el enlace del perfil (público), conectar tu propia sesión (Unipile) o nada.
- **Los eventos salen sobre todo del correo.** Las confirmaciones de Luma, Eventbrite o Meetup llegan a tu Gmail, así que no hace falta conectar cada web.

## 2. «Esto es lo que entendemos de ti»

Una ficha deducida de lo conectado: qué haces, dónde, tu rol, tus sectores, qué ofreces, qué buscas y tus skills. Cada dato lleva su fuente.

- Se corrige en el sitio.
- Lo que falta sale en naranja y pide una línea.
- Si cambias lo que buscas, el primer mensaje usa tu texto nuevo.

## 3. Tres preguntas con chips

1. **¿Para qué?** Varias opciones: clientes y leads, contratar, cofundador, inversión, eventos y tardeos, referentes y hojas de ruta.
2. **¿A quién?** Rol y sector.
3. **¿Cuándo y dónde?** Esta semana, este mes o sin prisa. Madrid, online o donde sea.

Vienen rellenadas a partir de tu perfil. Una frase opcional («a technical co-founder in fintech, and AI events this week») marca los chips sola, como hace Nova al convertir una frase en filtros.

## 4. Resultados: una línea por objetivo

| Objetivo | De dónde sale |
|---|---|
| Leads, Hire, Co-founder, Investment | El motor determinista de siempre (`sala.py`), ordenado por tus respuestas. Las tarjetas que encajan lo dicen («Matches your answers»). Hire añade los 500 perfiles de Nova fuera de la sala |
| Events | Luma, filtrado por cuándo y dónde |
| Role models | Personas de la sala con tus sectores y una trayectoria de tres paradas o más, con su camino parada a parada |

Sin datos no se rellena. Si nadie en la sala publica que invierte, la línea lo dice.

## Lo que tiene Apollo y nos faltaba

| Apollo | ReiNet ahora | Real o simulado |
|---|---|---|
| Listas | Botón Guardar; «Write message» también te añade a la lista | real, guardado en el navegador |
| Secuencias | Recordatorio de seguimiento a los 5 días; lo envías tú | real en la lista; el aviso, simulado |
| Exportar o mandar al CRM | CSV real; CRM vía conector propio | CSV real; CRM simulado |
| Enriquecer tu lista | Subes un CSV de nombres o enlaces de LinkedIn y cruza con la sala | real contra la sala |
| Alertas | Señales de posts reales («we're looking for…», «I'm launching…») y reglas de alerta | señales reales; alertas simuladas |
| Email del contacto | Cascada: lo publica la persona → dominio de su empresa → verificación con un proveedor (ContactOut, el que usa Nova) | bloqueado en la demo |

Instagram solo se usa si la persona lo enlaza ella misma.

## RGPD, como lo plantea Mailerfind

Mailerfind (blog, categoría «Legal regulations») defiende que el email en frío B2B es legal en Europa con interés legítimo y garantías. Pide hacer una evaluación del interés legítimo (LIA), identificarse, que el mensaje sea relevante y respetar a quien se opone. En la demo eso se ve así:

1. **Solo B2B.** Datos profesionales que publica la persona, cada uno con su fuente. Nada de email personal, teléfono ni dirección.
2. **Interés legítimo por escrito.** Una LIA corta por uso.
3. **Quién eres y por qué** en las primeras líneas del mensaje. La plantilla ya lo hace.
4. **De dónde sacaste sus datos y cómo decir que no** (art. 14 del RGPD). Va al final de cada primer mensaje, activado por defecto.
5. **Un no es para siempre.** El botón «Don't show me X again» lo manda a la lista de no contactar.
6. **Uno a uno.** Sin envíos masivos ni automatización; como mucho 20 personas nuevas al día.
7. **Borrar lo que no avanza.** A los 90 días sin respuesta.

Está en la hoja del mensaje y en «How ReiNet stays on the right side of GDPR», dentro de la lista.
