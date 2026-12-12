# ReiNet · informe para el agente ingeniero

12/12/2026, 19:15. Escrito para que un agente de IA sin contexto previo entienda el proyecto, lo audite y proponga correcciones. Todo lo que pone «comprobado» se ha ejecutado hoy en esta rama; lo que no, lo dice.

Rama: `reinet-prototipo` del repo `mimuelas/nova-networking-hackathon` (privado). Código en `reinet/`. PR nº 1 contra `main`.

## 1. Qué se te pide

1. Leer este informe y el código que cita.
2. Decir qué está mal o es frágil, por orden de impacto en la nota del hackathon (§2).
3. Proponer cambios concretos: fichero, función y qué cambiar. No reescribir por gusto.
4. Contestar a las preguntas del §11.

Restricciones que no se negocian: §9.

## 2. Contexto y cómo se puntúa

- Hackathon Claude Community × Nova, «Reinventing Networking in the AI Era». Madrid, 11-13/12/2026.
- Entrega: domingo 13/12 a las 15:30. Repo, hasta 5 diapositivas y vídeo de 1 minuto. Demo en vivo.
- Nota: 50 % MVP (funciona en vivo, profundidad técnica, buen uso de Claude, uso real del dataset y de la API de Nova), 25 % negocio, 25 % pitch.
- Jurado: CEO y CPO de Nova, un fundador de Karumi (YC F25) y un perfil de Shakers.
- Equipo: Angels Gutierrez (líder, diseño y marca), Miguel Muelas (dueño del repo, prototipo desplegado), Alex Aguirre (motor, MCP, datos).

## 3. La idea, en corto

Sales de un evento con cuarenta nombres y no escribes a ninguno. ReiNet lee lo que la gente publica, decide **por código** con quién te conviene hablar y por qué, y te da un borrador de primer mensaje que cita algo real. Después un trabajo programado revisa cada mañana y solo te escribe si hay algo nuevo.

Tres ideas técnicas sostienen el resto:

1. **El código decide quién y por qué; el modelo solo redacta.** No hay llamada a un LLM en el motor. Misma entrada, misma salida.
2. **Cada dato lleva su fuente.** Un motivo sin fuente no sale. Lo vigilan los tests.
3. **Un catálogo de herramientas, tres puertas.** La web, el MCP (para Claude u otro agente) y el vigía llaman a las mismas funciones.

## 4. Arquitectura

```
fuentes (leídas antes del evento, guardadas en data/)
  BuilderBase · LinkedIn · web y GitHub (Firecrawl) · Nova MCP (solo lectura) · Luma
        │
        ▼
  data/sala/*.json  data/nova/*.json  data/luma_*.json  data/kit/*  (kit: 200 perfiles simulados de la organización)
        │
        ▼
  motor/  (Python 3.11+, solo librería estándar)
    motor.py   dataset del kit: barajas, rutas, eventos, cifras
    sala.py    las 47 personas reales: ficha, encaje, objetivo, primer mensaje
    nova.py    empresas y trayectoria según Nova (solo confianza alta)
    social.py  lee publicaciones y saca el gancho del mensaje
    vigia.py   suscripciones, novedades, correo (borrador o SMTP)
        │
        ├── mcp_server.py   20 herramientas MCP · stdio y HTTP (--http 8767)
        ├── api.py          envoltorio para la web: /api/health, /api/gente, /api/tool, /api/vigia/ronda
        └── scripts/vigia.py  la ronda que lanzaría el cron
        │
        ▼
  web/  index.html + app.js (demo «Room») · live.html + live.js (prototipo conectado) · how.html (explicación)
```

## 5. Mapa del código (líneas a 12/12)

| Fichero | Líneas | Qué hace | Por dónde entrar |
|---|---|---|---|
| `motor/sala.py` | 371 | Sala real. Puntúa pares y redacta | `Sala.encaje` (161), `Sala.objetivo` (207), `Sala.en_sala` (309), `Sala.persona` (282), `Sala.mensaje` (365) |
| `motor/motor.py` | 496 | Dataset simulado del kit | `class Motor` (38) |
| `motor/nova.py` | 88 | Nova como fuente | `Nova.empresa` (37), `Nova.trayectoria` (77) |
| `motor/social.py` | 205 | Gancho desde publicaciones | `analizar_textos` (90), `Social.analizar` (147), `analizar_url` (181, Apify) |
| `motor/vigia.py` | 201 | Agente en segundo plano | `candidatas` (83), `revisar` (123), `correo` (141), `ronda` (186) |
| `motor/mcp_server.py` | 282 | Servidor MCP | `call` (99), `call_sala` (134), `handle` (186), `class HTTP` (237) |
| `motor/api.py` | 75 | API de la web | `stats`, `gente`, `tool`, `ronda` |
| `scripts/serve.py` | 93 | Servidor de la demo, puerto 8766 | `--port N`, `--local` |
| `scripts/build.py` | 101 | Genera `web/data.js` y `web/stats.js` | — |
| `tests/test_reinet.py` | 220 | 92 comprobaciones | se ejecuta como script |
| `web/live.js` | 337 | Prototipo conectado | `connect`, `loadRecs`, `advance` |
| `web/site.css` | 85 | Tokens de marca de live y how | — |

### Reglas de puntuación (`Sala.encaje` y `Sala.objetivo`)

- Lo que buscas coincide con lo que la otra persona ofrece: 3.
- Puedes ayudarle con lo que busca: 2.
- Roles complementarios (vende y construye, por ejemplo): 2.
- Misma escuela o misma empresa: 2.
- Cada sector en común: 1.
- El objetivo (`contratar`, `vender`, `socio`, `inversion`) suma hasta 3 y cambia el orden.

La coincidencia de texto es por raíces de palabra (`_stems`, `_cruce`). Es la parte más frágil: ver §10.

### MCP

- 20 herramientas: `buscar_fuera, enriquecer_perfil, anuncios_marca, redactar_mensaje, personas, feed, reactivar, conocer, rutas, eventos, preparar_mensaje, buscar_perfiles, sala_buscar, sala_ficha, sala_recomendaciones, leer_publicaciones, vigia_activar, vigia_novedades, vigia_desactivar, cifras`. Un prompt: `reinet_hoy`.
- Protocolo: `initialize` con versiones 2025-11-25, 2025-06-18 y 2025-03-26. `server/discover` responde -32601 para que un cliente más nuevo vuelva a `initialize`.
- HTTP: POST `/mcp`, Bearer con `REINET_MCP_TOKEN`. Sin token solo acepta 127.0.0.1. Un `Origin` ajeno recibe 403.
- Anotaciones (`readOnlyHint`…) y `structuredContent`; las listas van como `{"items": [...]}`.

### Vigía

- `TOPE = 5` novedades por correo, `POST_DIAS = 14`, `EVENTO_DIAS = 10`.
- Estado en `out/vigia/` (fuera de git: lleva emails).
- `revisar(marcar=True)` da por visto lo de hoy, así la siguiente ronda no repite. `simular=N` es solo para la demo: hace que N cosas ya vistas vuelvan a parecer nuevas.
- Solo envía con `--enviar` y variables `SMTP_*`. La web nunca envía.

## 6. Cómo ejecutarlo

```
python -I reinet/scripts/build.py            # regenera web/data.js y web/stats.js
python -I reinet/scripts/serve.py            # http://127.0.0.1:8766/  (live.html, how.html)
python -I reinet/tests/test_reinet.py        # 115 ok · 0 fallos (comprobado hoy)
python -I reinet/motor/mcp_server.py         # MCP por stdio
python -I reinet/motor/mcp_server.py --http 8767
python -I reinet/scripts/vigia.py --suscribir S-xxxxxxxx tu@correo --simular 2
```

## 7. Qué es real y qué no

| Cosa | Estado |
|---|---|
| 47 perfiles reales con 1.225 datos con fuente (`api.stats()`) | Real, leído antes del evento |
| Recomendaciones por objetivo con motivo, fuente y borrador | Real, determinista |
| Gancho desde publicaciones para 39 de 47 | Real, solo posts de 60 días o menos |
| Nova: empresas y trayectoria de 16 personas | Real, solo lectura, 300 créditos antes y después |
| 11 eventos de Luma en Madrid | Real, consultado el 12/12 |
| Ronda del vigía y borrador de correo | Funciona en local. Nunca se ha enviado un correo real |
| MCP por stdio y HTTP | Probado a nivel de protocolo con peticiones a mano. **No probado dentro de Claude Code ni Claude Desktop** (`claude -p` dio «Not logged in») |
| Lectura de un perfil externo de Instagram o LinkedIn (Apify) | Escrito, **sin probar en vivo**. Sin token responde «not connected» |
| Dataset de 200 personas del kit | Respuestas simuladas por la organización. No son datos de mercado |
| Precios (≈29 €/mes, pago por respuesta) | Propuesta del equipo, sin validar con nadie |
| Animaciones de «conexión» en `live.html` | Ritmo de presentación. Cada fila enseña lo que devolvió la llamada real, pero no se rastrea nada en directo; la página lo dice |

## 8. Diseño y marca

- La marca es de Angels: `docs/producto/brand-book-v1.pdf` y `docs/producto/brief-marca.md`, en la rama `angelsgutierrezd/reinet-front`. Su prototipo está en `prototypes/app/`.
- Reglas: 80 % aluminio (`#f1f0ec` y vecinos), 15 % tinta `#111110`, como mucho 5 % naranja `#ff5a1f`. El naranja es relleno, nunca letra sobre aluminio. Verde `#26c06b` solo como punto de estado. Una familia, Archivo. Logotipo: la palabra con un punto naranja delante; el icono son dos anillos con el punto donde se cruzan.
- Vocabulario del brand book: no decir «match», «score», «bot», «ranking» ni «automatizar».
- `web/live.html`, `web/how.html` y `web/site.css` ya siguen esa marca y son móvil primero (comprobado a 375 px y a 1280 px, sin desbordes y sin errores de consola).
- **Pendiente:** La demo «Room» (`web/index.html` + `web/app.css`) ya va con la misma marca desde el 12/12 por la noche; los logos de terceros salen de Simple Icons (`web/logos.js`) y Nova, Shakers, BuilderBase y Luma siguen con su inicial.

## 9. Límites que no se tocan

- De personas reales, solo datos profesionales públicos con su fuente, y ubicación a nivel de ciudad. Ni email, ni teléfono, ni dirección.
- De perfiles externos: cuántos seguidores, nunca quiénes.
- No guardar en el repo ids `anon-` ni enlaces de perfil de Nova. Los tests lo comprueban.
- Nova MCP: solo lectura. Prohibido `contact_reveal`, `campaign_launch`, `conversation_send_message`, `provider_connect`, `provider_disconnect` y cualquier borrado. No gastar créditos.
- El vigía no envía sin `--enviar`. Ninguna clave ni `.env` en el repo.
- En este repo se trabaja en la rama `reinet-prototipo` y su PR. `main` es de Miguel.

## 10. Deudas y riesgos conocidos, por impacto

1. **Hay dos productos con el mismo nombre.** El brief de marca describe presentaciones cálidas a través de tu red (caminos, puente, doble sí, momentum), con interfaz en español. `reinet/` hace recomendaciones dentro de una sala y un vigía, con interfaz en inglés. Y hay dos frontends: `prototypes/app/` y `reinet/web/`. El jurado verá uno. Hay que decidir cuál se enseña y cómo encajan.
2. **El motor puntúa personas y el brand book dice que no se enseñan puntuaciones.** `sala_recomendaciones` devuelve `encaje` en porcentaje y la descripción de la herramienta habla de «% fit». `live.html` ya no lo enseña; `index.html` y el MCP sí. Además, ordenar candidatos para empresas es uso de alto riesgo en la ley europea de IA: el objetivo `contratar` roza eso.
3. **El MCP no se ha probado dentro de un cliente real.** Es el argumento de «buen uso de Claude». Probarlo en Claude Code antes de la demo es lo que más riesgo quita.
4. **Datos de contacto.** El commit `b9b7aec` habla de «published contacts» y la ficha tiene un campo `profundo.contacto`. Revisar que no salga ningún email ni teléfono por `sala_ficha` ni en `web/data.js`, y si lo que hay cumple el RGPD (art. 14: informar a quien no nos dio el dato).
5. **`analisis/scripts/sala/linkedin_profiles.js`** está en `main` y en la rama de Angels (no en esta). Hay que quitarlo y limpiar el historial antes de la entrega.
6. **Coincidencia por raíces de palabra.** `_cruce` puede emparejar por una palabra común sin sentido. No hay un conjunto de casos etiquetados para medir si las recomendaciones son buenas; el jurado preguntará «cómo sabéis que es buena».
7. **Sin OAuth.** El MCP por HTTP usa un único token. Para alojarlo hace falta OAuth 2.1 por usuario.
8. **Apify sin probar** y sin presupuesto calculado por perfil.
9. **`api.ronda(reiniciar=True)`** borra el estado de una persona desde un POST sin autenticar. Vale en local; no puede salir así a un servidor público.
10. **La demo depende de un servidor local.** Si falla, `live.html` lo dice y no enseña nada. `index.html` sí funciona abriendo el fichero.
11. `motor/sala.py` y `motor/motor.py` mezclan textos en español e inglés; un motivo salía con la fuente «perfil público» (corregido hoy).

## 11. Preguntas para la mentoría

1. Con un día, ¿qué enseñamos al jurado: `prototypes/app` con la marca y el relato de Angels alimentado por este motor, o `reinet/web/live.html`? ¿Cuál es el camino más corto para que sea uno solo?
2. ¿Cómo demostramos en dos minutos que una recomendación es buena sin enseñar una puntuación? ¿Un conjunto pequeño de pares etiquetados a mano y una tasa de acierto?
3. ¿El objetivo `contratar` debe quitarse o reformularse para no ordenar candidatos?
4. ¿Qué falta para que el MCP funcione como conector remoto en Claude (transporte, OAuth, descripciones de herramientas)? Revisa `mcp_server.py` contra la especificación vigente.
5. ¿Hay algún agujero en `scripts/serve.py` y en el modo HTTP del MCP (validación de entrada, tamaño de cuerpo, `Origin`, rutas de fichero)?
6. ¿El vigía debería ser una tarea programada del propio Claude en vez de un cron nuestro?
7. ¿Qué quitarías? Hay 20 herramientas; ocho son del dataset simulado.

## 12. Cambio de plan del 12/12 por la noche: el motor de datos

Reparto nuevo: Angels lleva el diseño (`prototypes/app`), Miguel lo sube a producción y esta rama se centra en el motor de datos: gente de fuera de la sala relacionada con cada persona.

El patrón es el de los buscadores de contactos, en pequeño: **buscar → filtrar por motivo → enriquecer en cascada → citar la fuente**. No hay base propia de contactos; todo se pide en el momento y no se guarda.

| Paso | Código | Proveedor | Estado el 12/12 |
|---|---|---|---|
| Buscar gente de fuera | `motor/fuera.py` · tool `buscar_fuera` | Firecrawl (Apify de reserva) | **Probado en real**: 5 personas con motivo y enlace para una persona de la sala |
| Enriquecer un perfil | `motor/enriquecer.py` · tool `enriquecer_perfil` | Cascada: Unipile → actor de posts de Apify → buscador | **Probado en real con Unipile (API v2)** y la cuenta de LinkedIn de Alex: 4 puestos, estudios y 7 publicaciones de un perfil de fuera, con temas y gancho. El escalón de Apify sigue sin probar |
| Anuncios de una marca | `motor/enriquecer.py` · tool `anuncios_marca` | Apify, biblioteca de anuncios de Meta | **Probado en real**: unos 25 s por consulta |

- La cascada prueba los proveedores por orden, salta al que no tiene clave, sigue si uno falla y para en el primero que contesta. La respuesta lleva `probados`: quién se intentó y quién contestó.
- El orden y el filtro son código, no un modelo: sectores en común (palabra entera), titular que cruza con lo que la persona busca, rol que encaja con el objetivo. Sin motivo comprobable no sale.
- Claves en `reinet/.env` (plantilla `reinet/env.example`). `python -I scripts/doctor.py` dice qué está conectado, sin imprimir ninguna clave; con `--probar S-xxxxxxxx vender` hace una búsqueda real.
- No se entra en LinkedIn con proxies ni cuentas ajenas. Lo que sale de LinkedIn sale del índice del buscador o de Unipile con la cuenta del propio usuario.
- De la gente de fuera: solo dato profesional público con enlace, sin email ni teléfono, con aviso del RGPD art. 14 en cada respuesta.

**Lo que más nos ayudaría que revisaras**

1. El filtro de `fuera.puntuar` es de palabras clave. ¿Qué harías para subir la precisión sin meter un modelo en el orden?
2. Los resultados del buscador traen gente de otros países aunque se pida una ciudad. ¿Filtrar por subdominio del enlace, por texto, o enriquecer antes de filtrar?
3. La cascada es secuencial. Con 8 personas son 8 llamadas seguidas. ¿Paralelo con tope, o caché corta en memoria?
4. No hay capa de modelo todavía. Idea: Claude solo para redactar el primer mensaje a partir de los datos ya citados, nunca para decidir quién sale. ¿Lo ves?
5. Coste por consulta sin medir. ¿Dónde pondrías el contador?

## 13. Revisión del agente de NotebookLM (12/12, noche) y qué se hizo

Encontró un fallo que bloqueaba: `mcp_server.call()` no enrutaba las herramientas nuevas y caían en el dataset con «Persona desconocida». Las pruebas anteriores llamaban a los módulos directamente, por eso no saltó.

| Hallazgo | Estado |
|---|---|
| Router MCP no enruta `buscar_fuera`, `enriquecer_perfil`, `anuncios_marca` | Arreglado, con test que pasa por `call()` |
| `_slug()` aceptaba `evil.com/linkedin.com/in/x` | Arreglado: host exacto `linkedin.com` o subdominio, solo http(s) |
| Duplicados entre `es.linkedin.com` y `www.linkedin.com` | Arreglado: se desduplica por ruta |
| `Content-Length` sin tope en el MCP por HTTP | Arreglado: 1 MB (`serve.py` ya tenía 16 KB) |
| `_cuenta()` de Unipile en cada perfil | Arreglado: en memoria |
| Claude apagado | Hecho: `motor/redactar.py`, tool `redactar_mensaje`, Sonnet 5.5, probado en real |
| Ruido geográfico | Hecho: filtro `pais` por subdominio y `comprobar_ciudad` con la ubicación de LinkedIn (tope 6 perfiles) |
| BM25, diccionario ES/EN, penalizaciones | Pendiente |
| Paralelismo, caché en memoria, contador de coste | Pendiente. Medido: comprobar 6 perfiles tarda 21 s en fila |
| `--modo demo` con solo las herramientas reales | Pendiente |
| `scripts/eval_motor.py` con pares etiquetados | Pendiente |
| Probar el MCP dentro de un cliente (Claude Code o Desktop) | Pendiente |

## 14. Segunda revisión (12/12, noche): velocidad, orden y modo demo

| Hallazgo | Estado |
|---|---|
| `redactar.para_perfil` pasaba `titular` (no existe); la ficha da `rol` | Arreglado: Claude recibe a qué se dedica el remitente y su empresa |
| `do_POST` del MCP lanzaba `ValueError` en vez de 413 | Arreglado |
| Latencia | Caché en memoria (30 min, nada a disco), 3 lecturas de LinkedIn a la vez, consultas al buscador en paralelo y SDK de Claude precargado al arrancar |
| Orden de la gente de fuera | Sinónimos ES/EN por sector, descarte de estudiantes y de quien busca trabajo (vender, inversión), punto por ciudad, búsqueda en `es.linkedin.com` si la ciudad es española. Sin BM25: con título y extracto de un buscador no hay corpus que lo justifique |
| Contador de coste | `motor/medir.py`; cada herramienta de fuera devuelve `meta` con llamadas, caché, ms y dólares (solo Claude y anuncios de Apify tienen tarifa leída) |
| CORS y `reiniciar` sin proteger | `REINET_CORS_ORIGIN`; reiniciar exige `--local` o el token |
| `--modo demo` | Hecho: anuncia 11 herramientas reales |
| `scripts/eval_motor.py` | Hecho: 18 casos inventados y etiquetados a mano |

Medido con la misma persona, objetivo vender, Madrid:

| Paso | Antes | Ahora |
|---|---|---|
| Buscar y comprobar ciudad de 6 perfiles | 21 s | 16,2 s y 4,4 s en dos pasadas (el buscador varía) |
| Redactar el primer mensaje (perfil ya leído) | 31 s | 6,8 s |
| Redactar para otra persona de la lista | — | 3,8 s |
| Coste de Claude por mensaje | — | 0,007 $ (1.274 tokens de entrada, 458 de salida) |

La causa de los 31 s no era Claude ni LinkedIn: importar el SDK `anthropic` en frío tarda unos 15 s en este Windows.

Evaluación (`eval_motor.py`), mismo conjunto contra el código anterior y el actual:

| Métrica | Commit 2d773b8 | Ahora |
|---|---|---|
| Precisión de los 3 primeros | 0,33 | 1,0 |
| Descartes acertados | 0,45 | 1,0 |
| Buenos que salen | 1,0 | 1,0 |

Los casos los escribió quien escribió las reglas: sirve para no empeorar, no como cifra de calidad.

Hecho después: `web/live.html` tiene el bloque «Beyond this room», que llama a `buscar_fuera` y a `redactar_mensaje` por `/api/tool`. Probado en el navegador: 5 personas en 1,3 s y borrador en 4,7 s. `doctor.py` crea `.env` si falta y `reinet/CLAUDE.md` dice a los agentes cómo arrancar y qué no tocar. Un clon limpio sin claves pasa los 115 tests y arranca.

Pendiente: probar el MCP dentro de Claude Code o Claude Desktop, y enchufar el prototipo de Angie (`prototypes/app`), que sigue leyendo datos estáticos.
