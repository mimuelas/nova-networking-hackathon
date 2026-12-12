# ReiNet · detalle técnico

Cómo funciona por dentro: piezas, lógica de cada baraja, cifras, qué es real, motores, Shakers y MCP. La visión está en `IDEA.md` y el estado en `ESTADO.md`.

## Arrancar

Desde la carpeta `reinet\` (Python 3.10 o superior, sin dependencias):

```powershell
python -I scripts\serve.py
```

Regenera los datos desde el kit, detecta la IP de la red local, genera el QR y sirve en el puerto 8766. Abre en el portátil la URL que imprime: a la izquierda sale el QR y a la derecha el móvil. El juez escanea el QR con su móvil, en la misma wifi. Windows puede pedir permiso de firewall la primera vez. Con `--local` solo escucha en este ordenador.

Tests (motor y MCP):

```powershell
python -I tests\test_reinet.py
```

Atajo para la demo: `http://<url>/?p=R004` abre directamente el feed de R004.

## Piezas

| Archivo | Qué hace |
|---|---|
| `motor/motor.py` | El motor. Decide qué tarjetas salen y por qué, de forma determinista. Lo usan la web y el MCP |
| `motor/mcp_server.py` | Servidor MCP por stdio, sin dependencias |
| `scripts/build.py` | Escribe `web/data.js` con el feed de las 200 personas y de los perfiles preparados |
| `scripts/serve.py` | `build` + IP local + servidor web |
| `data/kit/` | Copia del kit de la organización: respuestas, historial, relaciones y empresas, todo simulado |
| `data/luma_madrid_2026-12-12.json` | Los 11 eventos reales de Luma en Madrid, consultados el 12-dic |
| `data/perfiles_preparados.json` | Jurado (solo datos profesionales públicos, con su fuente) y el hueco del equipo |
| `web/` | Web móvil: inicio con QR, conexión («ya conectado» y lo que añade ReiNet), modo empresa, feed por barajas con % de encaje y ficha de cada persona, y hoja de primer paso. `qr.js` genera el QR sin librerías |

## Las barajas y su lógica

- **Reactivar.** Relaciones del kit sin contacto desde hace más de un año, o excompañeros, clientes y compañeros de estudios con los que no habló este mes. Solo salen si hay un **motivo para escribir hoy**: trabaja en una empresa de tu P26, está contratando (P23), cambió de puesto desde 2025-06 o se ofrece a presentar gente (P22).
- **Conocer.** Gente que trabaja hoy en una empresa de tu P26. Se marca si os conocéis, si alguien os puede presentar (a dos saltos en `relaciones`, con el intermediario) o si es en frío. Si salen menos de 3, se completa con gente de tu mismo sector y ciudad a la que no conoces.
- **Rutas.** Gente cuyo historial llega a tu empresa objetivo (o al destino que pidas), con sus etapas. Puntúa más si empezó en tu mismo sector.
- **Eventos.** Los 11 eventos reales de Luma en Madrid consultados el 12-dic (`data/luma_madrid_2026-12-12.json`), cruzados por palabras clave con tu sector, tus objetivos (P10) y tus comunidades (P7).

- **Buscar perfiles (lado empresa).** Busca la consulta, al inicio de palabra, en el rol, el área, el sector, la mentoría (P22), las comunidades (P7) y la trayectoria del dataset. Pesos fijos: rol 3, área 2, sector 2 y el resto 1, más 1 si la persona está abierta a cambio (P1). Cada perfil dice cómo prefiere que le escriban (P25). El mensaje es una plantilla con huecos que rellena quien lo envía.

Cada dato de cada tarjeta lleva su etiqueta: **dataset (simulado)**, **Luma · real**, **perfil público** o **preparado**. Si una baraja no tiene un motivo comprobable, sale vacía: mejor nada que relleno.

## Cifras recalculadas (`motor.cifras()`)

| Dato | Valor | Campo |
|---|---|---|
| Buscan trabajo | 76 de 200 | p01 |
| Tienen a alguien del dataset que trabaja **hoy** en una empresa de su P26 | 31 (directo 5, a dos saltos 9) | p26 + historial_laboral.actual + relaciones |
| Lo mismo contando a quien trabajó ahí **alguna vez** | 70 (directo 21, a dos saltos 13) | p26 + historial_laboral |
| Relaciones con más de un año sin hablar | 143 de 415 | relaciones.ultimo_contacto |
| No pedirían un favor | 196 de 415 | relaciones.confianza_para_pedir_ayuda |
| Excompañeros o clientes y proveedores | 64 de 415 | relaciones.tipo_relacion |
| Canal más útil: antiguos compañeros frente a LinkedIn | 63 frente a 20 | p06 |
| Comodidad haciendo networking 1 o 2, entre los que buscan | 31 de 76 | p15 |

Ojo con la primera cifra: el «70» que circulaba cuenta a quien **trabajó alguna vez** en la empresa. Si se cuenta solo a quien trabaja **hoy**, son 31. Y a dos saltos salen 9 (o 13 con «alguna vez»), no 11. En el pitch, decid qué definición usáis.

## Qué es real y qué está preparado

| Real | Preparado o simulado |
|---|---|
| El motor y sus decisiones, en código determinista | La importación de cuentas: Unipile, Firecrawl, Apify, ContactOut y tu IA (lo dice en pantalla) |
| El % de encaje de cada tarjeta: puntos del motor sobre el máximo de la baraja | |
| El cruce del kit para las 200 personas (dataset simulado por la organización) | Los emails del dataset: inventados, `nombre.rxxx@ejemplo.invalid` (dominio que no existe) |
| Los 11 eventos de Luma en Madrid, consultados el 12-dic | La relevancia de un evento: cruce de palabras clave, etiquetado «preparado» |
| Cargo, empresa y temas del jurado, de fuentes públicas citadas | Los mensajes de primer paso: plantillas del motor (Claude está apagado) |
| El MCP y sus herramientas | Los datos del equipo: hueco por rellenar |

**Ficha de cada persona (mini red social sin serlo).** Cada tarjeta de persona trae una ficha con email, Instagram, LinkedIn, web, zona, qué publica y qué tenéis en común. Funciona aunque solo una de las dos personas use la app.

- **Persona real (jurado):** solo lo que la persona publica ella misma, sin enmascarar y con la fuente al lado de cada dato: su LinkedIn, su web o blog, sus posts y su zona si la pone en su perfil. Si no lo publica, la ficha dice «no lo publica». En las fuentes investigadas ninguno de los cuatro publica email ni Instagram, así que no sale ninguno. Solo Javier pone zona en su LinkedIn («Nueva York y alrededores»). «En común» se limita a lo público, como Claude Community Madrid y este hackathon. La zona va como mucho a nivel de ciudad o barrio, nunca la dirección. Nada sale de listas de seguidores. Para añadir un dato que alguien publique, se pone en `social` de su perfil en `perfiles_preparados.json` como `{"valor": ..., "url": <dónde lo publica>}`. Un test exige esa URL.
- **Persona del dataset:** email (`@ejemplo.invalid`), Instagram y LinkedIn **ficticios** y marcados. Zona, qué ofrece (P22), comunidades (P7) y «en común» salen del dataset: contactos en común (`relaciones`), empresas compartidas (`historial_laboral`) y misma ciudad.

**Equipo:** cada uno rellena su entrada en `data/perfiles_preparados.json` (`temas`, `busca_en_dataset`) y ejecuta de nuevo `serve.py`. Ahora mismo solo tienen el rol del brief.

## Motores: el modelo ya existe en la industria

La pantalla «Importando tu perfil» enseña los motores de cada fuente. Es simulada, salvo el dataset y Luma.

| Fuente | Motor | Quién lo usa ya | Evidencia |
|---|---|---|---|
| LinkedIn y correo, con la sesión del propio usuario | **Unipile** (`account.unipile.com`, `api18.unipile.com`) | Nova Recruiter: Nova no toca LinkedIn, lo hace Unipile | `docs/investigacion/MAPA_NOVA_RECRUITER.md` (flujo `POST /me/providers/LINKEDIN/connect` → Unipile → webhook) |
| Datos de perfiles y empresas | **ContactOut** | Nova (logos de `images.contactout.com`, ids de empresa de LinkedIn en `taxonomy_get`) | `MAPA_NOVA_RECRUITER.md` y respuestas del MCP de Nova (`SPIKE_MCP_NOVA.md`) |
| Instagram y perfiles públicos | **Apify** | (lo sumaría ReiNet) | — |
| Webs, bios y CV | **Firecrawl** | (lo sumaría ReiNet) | — |
| Eventos | **Luma** | (lo sumaría ReiNet; ya consultado el 12-dic) | `data/luma_madrid_2026-12-12.json` |
| Tu Claude o ChatGPT | MCP | Shakers pide conectar tu IA por MCP para su «certificado de IA» | Prueba del equipo con el MCP de Shakers y su llms.txt (abajo) |
| Nova y Shakers | Su propio MCP | En la pantalla de conexión salen como «ya conectado» (simulado). ReiNet lee de ellos; no los sustituye | El MCP de Nova (`SPIKE_MCP_NOVA.md`) y `mcp.shakersworks.com/mcp` |

La idea es la misma que la de Nova: cada usuario conecta sus cuentas con su propia sesión y nosotros sumamos fuentes abiertas.

## Referencia: Shakers

Probado por el equipo con su MCP y el perfil de Alex. Importa LinkedIn y web y rellena 7 experiencias en segundos. Sin rol principal no da porcentaje de encaje; con rol da entre 87 y 92 % en sus proyectos. Oculta el nombre de la empresa (*****). Para aplicar pide un «certificado de IA» (conectar tu IA a Shakers por MCP) y una entrevista por chat en la que la IA puede proponer las respuestas. Tiene una asistente, Alma.

**Su llms.txt confirma el patrón agent-first** (<https://app.shakersworks.com/talent/llms.txt>, leído el 12-dic con Firecrawl):
- El talento conecta su asistente a Shakers con el servidor MCP `https://mcp.shakersworks.com/mcp` o con el paquete oficial de npm `shakers-cli` (MCP o skill). Funciona en Claude Code, Claude web o Desktop, ChatGPT, Cursor, Antigravity y Codex.
- Ya conectado, el asistente da de alta al talento, analiza cómo trabaja con la IA y mantiene su perfil al día.
- Ese análisis lee sus herramientas de IA, el historial de sus proyectos de código y sus conversaciones con asistentes de código (Claude Code, Codex, Gemini, Cursor y otros). Antes de subir nada pide permiso. Sube hasta 40 fragmentos literales de sus mensajes y 20 comandos, filtrando secretos, emails y rutas, y guarda solo el resultado: niveles, puntuaciones y recuentos.

Es el mismo patrón que queremos: el usuario conecta su asistente y los agentes se hablan entre ellos. La diferencia es que ReiNet no se queda dentro de una plataforma. Lee de Shakers, de Nova y del resto, y devuelve personas.

**Lo que copiamos:** importar el perfil en un paso y enseñar el % de encaje en cada tarjeta. El nuestro lo calcula el código y explica de dónde sale cada punto.

**La diferencia, también en pantalla:** Shakers te conecta con **proyectos dentro de su marketplace**. ReiNet te conecta con **personas, eventos y contactos que reactivar, en todas partes**.

## Conectar el MCP a Claude Code

```powershell
claude mcp add reinet -- python -I <ruta completa a>\reinet\motor\mcp_server.py
```

Herramientas:
- **Personas:** `personas`, `feed(persona)`, `reactivar(persona)`, `conocer(persona, empresa?)`, `rutas(persona, destino?)`, `eventos(persona)` y `preparar_mensaje(persona, tarjeta)`.
- **Empresas, recruiters y organizadores:** `buscar_perfiles(consulta, ciudad?, limite?)`.
- **Cifras:** `cifras`.

Pruebas: «Con reinet, dame el feed de R004 y prepara el mensaje de la primera tarjeta de reactivar» y «Con reinet, busca desarrolladores backend en Madrid».

El servidor devuelve la visión en sus `instructions` del `initialize`, así el Claude o el ChatGPT del usuario sabe que ReiNet complementa sus otras herramientas. Si la persona no existe, devuelve un error controlado.

**Dónde entra Claude:** `CLAUDE_ENABLED = False` en `motor/motor.py`. En la versión real, `preparar_mensaje` pasa la plantilla y las pruebas a Claude para que reescriba el texto con el tono de la persona. Claude no elige tarjetas ni motivos. Sin clave sigue la plantilla, y no hay claves ni `.env` en el repo.

## Negocio (sin cerrar)

- **Persona:** gratis con las barajas básicas. De pago (suscripción baja, tipo 5-10 €/mes) por más fuentes conectadas y por Claude redactando con su voz.
- **Empresa:** licencia por empleado o por equipo. Paga por la red de su gente (reactivar a antiguos empleados y referidos, rutas hacia sus puestos) y por eventos. Nunca ve a quién escribe cada persona.
- **Recruiters y organizadores de eventos:** pagan por buscar perfiles (`buscar_perfiles`). Por cerrar si es por búsqueda, por contacto aceptado o dentro de la licencia de empresa.
- Por cerrar: si paga la empresa que contrata o la que protege y forma a su plantilla, y cómo encaja con Nova como fuente de datos.

## Límites conocidos

- **El QR no está probado con un lector.** No había ninguno disponible en la sesión. Los bits de formato coinciden con el valor estándar, pero hay que escanearlo con un móvil antes de la demo. Si falla, la URL sale escrita debajo.
- Con la persona de un juez, «Reactivar» enseña a los otros jueces. No es «gente con la que no habla hace tiempo», sino gente con la que coincide mañana.
- Los eventos son solo de Madrid. A quien vive en otra ciudad se le avisa en la tarjeta.
- `web/data.js` pesa unos 4 MB: va bien en wifi, pero conviene probarlo en el móvil de la sala.
- El % de encaje es honesto y por eso a veces es bajo. Las tarjetas «tu mismo perfil» se quedan en torno al 18 %, y las tarjetas del jurado en Reactivar no llevan porcentaje: lo que les une es el evento, no un cruce de datos.
