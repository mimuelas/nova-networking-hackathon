# MCP de Nova Recruiter: qué es, cómo se conecta y qué devuelve

Comprobado el 11/12/2026 entre las 20:20 y las 20:45 (hora de Madrid) contra el entorno de pruebas del hackathon, con una cuenta nueva (Google de Miguel, plan Growth pagado con la tarjeta de prueba de Stripe). Todo lo que sigue sale de llamadas reales; las respuestas están en `analisis/nova-mcp/ejemplos/` (recortadas a 2-3 perfiles y sin los datos del titular de la cuenta) y cada dato cita su archivo. Lo deducido va marcado **HIPÓTESIS**.

Sustituye a la sección 3 de `nova.md`, que se escribió antes de poder conectarlo: allí se suponían 14 herramientas y son 165.

Archivos:

| Ruta | Qué es |
|---|---|
| `analisis/nova-mcp/tools.json` | Respuesta de `tools/list` tal cual: las 165 herramientas con descripción y esquema de parámetros |
| `analisis/nova-mcp/herramientas.md` | Catálogo legible de las 165, por familia, con marca de lectura, escritura o destructiva (lo genera `analisis/scripts/nova-mcp/catalogo.py`) |
| `analisis/nova-mcp/initialize.json` | Respuesta de `initialize`: versión del servidor y sus instrucciones de uso (16.622 caracteres) |
| `analisis/nova-mcp/prompts.json` | El único prompt del servidor, `launch_campaign` |
| `analisis/nova-mcp/ejemplos/` | 35 respuestas reales, numeradas en el orden en que se cuentan aquí |

---

## 1. Lo esencial

- El servidor es `nova-mcp-recruiter` 1.43.0 y expone **165 herramientas en 15 familias**: 65 de lectura, 51 de escritura y 49 que el propio servidor marca como destructivas (borran, sustituyen, envían, comparten o gastan) [`herramientas.md`]. No son solo búsqueda y listas: hay campañas, bandeja de conversaciones, un ATS completo (49) y un CRM (39).
- El flujo de búsqueda funciona de principio a fin: frase en lenguaje natural → criterios → búsqueda guardada → ejecución → resultados paginados → perfil completo → lista. Probado con tres búsquedas (434, 500 y 500 resultados).
- **Ejecutar una búsqueda tarda entre 90 y 107 segundos** y la llamada se queda esperando ese tiempo. Todo lo demás responde en menos de 6 segundos.
- **Los perfiles llegan anonimizados en la identidad y reales en el contenido**: nombre de pila con inicial, foto genérica y URL de LinkedIn falsa; empresas, centros de estudio, descripciones de puestos, habilidades e idiomas son los de verdad.
- **Ningún perfil sale marcado como miembro de Nova** (`isNova` es `false` en los 754 vistos), pero los miembros se reconocen por su historial: tienen una etapa «Nova Talent — Member».
- Buscar, leer perfiles y crear listas **no gasta créditos**: 300 antes y 300 después.
- Las respuestas no traen la explicación del encaje escrita por la IA que anuncia la web: solo tres porcentajes por candidato.

---

## 2. Cómo se conecta

### Alta y plan (hecho el 11/12, 20:20-20:31, en el navegador)

1. `recruiter-staging.novatalent.com/login` → «Continuar con Google». También admite correo y contraseña. La cuenta se crea al entrar.
2. Un asistente de bienvenida obliga a **elegir empresa de un desplegable** (no admite texto libre; se eligió «Claude Code Community»). Tras elegirla, el botón «Siguiente» se quedó girando; al recargar la página la empresa ya estaba guardada y el asistente no volvió a salir.
3. Recién creada, la cuenta está en «modo de prueba»: 2 búsquedas al mes, 20 candidatos por búsqueda, 1 ejecución de agente al mes y 10 créditos de contacto. En ese modo, Settings › MCP solo dice «Mejora tu plan para conectar tu asistente de IA»: **sin plan de pago no hay MCP**.
4. Settings › Plan › Growth › «Mejorar» abre un pago de Stripe en modo de prueba (sesión `cs_test_…`, rótulo «Entorno de prueba», comercio «Nova Recruiter sandbox»): 199 € + 21 % de IVA = 240,79 € al mes, que no se cobran. Tarjeta `4242 4242 4242 4242`, cualquier caducidad futura y cualquier CVC (diapositiva 6 de `kit/Nova_Hackathon_The_Challenge.pdf`). Vuelve a `settings?checkout=success`.
5. Con Growth activo, Settings › MCP enseña la URL del servidor, que es la misma para todas las cuentas:

   ```
   https://staging-parallax.preview.novatalent.com/recruiter/mcp
   ```

Planes según Settings › Plan del entorno de pruebas (11/12):

| | Starter (49 €/mes) | Growth (199 €/mes) | Enterprise |
|---|---|---|---|
| MCP | sí | sí | sí |
| Búsquedas y resultados por búsqueda | sin límite | sin límite | sin límite |
| Créditos de contacto | 50 (1 € el extra) | 300 (0,50 € el extra) | a medida |
| Ejecuciones de agente de IA | 5 | 40 | sin límite |
| Usuarios | 1 | 3 | a medida |
| Vacantes («basic jobs») | 1 | 3 | a medida |

Growth admite 3 usuarios en la misma cuenta (Settings › Equipo). No se probó invitar a nadie.

### Autorización (OAuth)

Es el OAuth estándar de MCP. Sin token, el servidor responde 401 con `WWW-Authenticate: Bearer resource_metadata=".../.well-known/oauth-protected-resource"`. De ahí cuelga todo (llamadas del 11/12 a las 20:30):

- `/.well-known/oauth-authorization-server` publica `/oauth/authorize`, `/oauth/token`, `/oauth/register` y `/oauth/revoke`; solo `authorization_code` y `refresh_token`, y PKCE con `S256`.
- **Registro dinámico de cliente**: `POST /oauth/register` devuelve `client_id` y también `client_secret`.
- **El token endpoint exige el `client_secret`** aunque se use PKCE: sin él responde `400 invalid_request: Missing required parameters`; con él en el cuerpo, 200.
- El token de acceso dura **3.600 segundos** y viene con `refresh_token`. Refrescar funciona (probado a las 20:43) y **rota el refresh token**: hay que guardar el nuevo.
- La pantalla de consentimiento (`recruiter-staging.novatalent.com/oauth/consent`) pide seis permisos en bloque, sin poder elegir: buscar candidatos; gestionar listas y secuencias de contacto; **enviar mensajes en tu nombre**; ver conversaciones y perfiles; gestionar conexiones de proveedores; gestionar vacantes y el proceso de selección. Botones «Denegar» y «Permitir».

### Desde Claude

- **Claude Desktop o claude.ai** (lo que dice Settings › MCP): Ajustes → Conectores → Añadir conector personalizado → pegar la URL → iniciar sesión en Nova → «Permitir». La misma pantalla tiene pestañas para Cursor y ChatGPT. No se probó.
- **Claude Code**. El repo trae `.mcp.json` con el servidor; `claude mcp list` lo reconoce y lo deja en «Pending approval» hasta que se aprueba al abrir una sesión (comprobado el 11/12 a las 20:47). El inicio de sesión es **HIPÓTESIS, sin probar**: como el servidor usa registro dinámico y PKCE estándar, debería bastar con aprobarlo y entrar desde `/mcp`. Fuera de este repo, el equivalente es

  ```
  claude mcp add --transport http nova-recruiter https://staging-parallax.preview.novatalent.com/recruiter/mcp
  ```

  y después `/mcp`. La exploración de este documento no pasó por ahí: se hizo con un cliente propio pequeño (registro, PKCE, intercambio del código y llamadas JSON-RPC), que demuestra que el protocolo es el estándar pero no que el flujo de Claude Code funcione.

### El protocolo, por si se llama desde código

- Transporte HTTP «streamable»: `POST` a la URL con `Authorization: Bearer …`, `Content-Type: application/json` y `Accept: application/json, text/event-stream`. Responde como `text/event-stream`. Acepta la versión de protocolo `2025-06-18` y devuelve un `mcp-session-id`.
- Capacidades: `tools` y `prompts`. `resources/list` responde «Method not found».
- Cada resultado llega como **un único bloque de texto con JSON dentro** (`content[0].text`); no hay `structuredContent` ni las herramientas declaran esquema de salida. Hay que parsear ese texto.
- Los errores de validación llegan como resultado con `isError: true` y el mensaje `MCP error -32602: Input validation error…`, no como error del protocolo [`08_search_results_limit_error.json`].
- No se vio ninguna cabecera de límite de peticiones (`rate`, `limit`, `retry`) en unas 60 llamadas a herramientas.

---

## 3. Qué hay en el servidor

| Familia | Nº | Para qué | Probada |
|---|---|---|---|
| `search_*` | 8 | Búsquedas guardadas: crear, editar, ejecutar, leer resultados, compartir, borrar | sí, salvo compartir y borrar |
| `agent_*` | 1 | `agent_search_criteria`: de lenguaje natural a criterios | sí |
| `profile_*` | 5 | Perfil completo, listas de detalle, notas del equipo | lectura sí; crear nota no |
| `taxonomy_*` | 1 | Valores válidos de ubicación, roles, empresas, sectores, idiomas, estudios y palabras clave | sí |
| `company_*` | 11 | Perfil público de una empresa (`company_profile_get`) y «contextos de empresa» del reclutador | perfil y listado sí; el resto no |
| `shortlist_*` | 10 | Listas de candidatos | crear, añadir, leer sí |
| `credits_*` | 1 | Créditos de contacto que quedan | sí |
| `teammate_*` | 1 | Compañeros de la cuenta | sí |
| `provider_*` | 3 | Cuentas de envío conectadas (LinkedIn, correo, Nova) | solo el listado |
| `campaign_*` | 23 | Secuencias de contacto: crear, redactar, previsualizar, lanzar, pausar, mensajes por candidato | solo el listado (vacío) |
| `conversation_*` | 8 | Bandeja de entrada: leer hilos, enviar, editar y borrar mensajes | solo el listado (vacío) |
| `contact_*` | 3 | Solicitud de contacto y revelar correo o teléfono | no |
| `candidate_*` | 2 | Lista negra del equipo | no |
| `ats_*` | 49 | Vacantes, pipeline, candidatos del ATS, plantillas de correo y de pipeline, analítica | tres listados (vacíos) |
| `crm_*` | 39 | Empresas cliente, contactos, oportunidades, actividades | solo `crm_presets` |

El detalle de cada una, con sus parámetros, está en `analisis/nova-mcp/herramientas.md`.

Las **instrucciones del servidor** (`initialize.json`) son casi todas un guion para lanzar una campaña desde el chat: comprobar proveedor conectado, lista y créditos; entrevista de cuatro preguntas; borrador y previsualización; aprobación; y lanzamiento solo con confirmación explícita (`campaign_launch` exige un `previewToken` que solo da `campaign_set_message`). El resto explica el modelo del ATS (el proceso vive en la candidatura, no en el candidato). El prompt `launch_campaign` empaqueta ese guion.

---

## 4. El flujo de búsqueda, paso a paso

Tiempos de la llamada a cada herramienta, sin contar la apertura de sesión (unos 0,4 s más por conexión).

| Paso | Herramienta | Tiempo | Qué devuelve | Ejemplo |
|---|---|---|---|---|
| 1 | `agent_search_criteria` con `message` | 4,3-5,3 s | `message` (respuesta del agente), `criteria` (criterios estructurados) y `searchId` de un borrador recién creado | `03`, `26` |
| 1b | `agent_search_criteria` con el mismo `searchId` y solo la instrucción nueva | 4,3 s | Los criterios corregidos; recuerda los turnos anteriores | `27` |
| 2 | `search_update` con `searchId`, `title` y `searchCriteria` | 0,2-0,5 s | La búsqueda guardada, en estado `DRAFT` | `04` |
| 3 | `search_execute` | **90-107 s** | `search` (`status: COMPLETED`, `totalResults`), primera página de `data` y `totalCount` | `05`, `28`, `30` |
| 4 | `search_results` con `limit`, `offset`, `sort`, `isOpenToWork` | 0,6-5,5 s | Página de `data` y `totalCount` | `07`, `09`, `10` |
| 5 | `profile_get` | 0,6-0,9 s | Perfil con la última experiencia y los últimos estudios | `11` |
| 6 | `profile_details` con `detail` | 0,06-0,5 s | Lista paginada de `experiences`, `educations`, `languages`, `skills` o `searches` | `12`-`16`, `31` |
| 7 | `shortlist_create`, `shortlist_add_profiles`, `shortlist_profiles` | 0,2-0,4 s | Lista, recuento de añadidos y los perfiles con su posición | `22`-`25` |

Alternativa al paso 1: `search_create` con criterios ya estructurados (0,2 s) [`29`]. Si se usa el agente no hay que llamar además a `search_create`: dejaría una segunda búsqueda vacía (lo avisa su descripción).

### Las tres búsquedas hechas

| Id | Cómo | Criterios | Resultados | Ejecución |
|---|---|---|---|---|
| 3571 | agente | AI Engineer y roles afines en Madrid (radio 50 km), 2-4 años, Python obligatorio, Gen AI deseable | 434 | 106,7 s |
| 3573 | agente + un refinado | Founder, Co-Founder, Mentor, Advisor… en Barcelona y Madrid, 8+ años, software B2B, español e inglés deseables | 500 | 106,9 s |
| 3575 | `search_create` directo | Empresa «Nova Talent» (id 81904876), actual o pasada, en España | 500 | 90,4 s |

### Qué entiende el agente de criterios

De «AI Engineers in Madrid with 2-4 years of experience, Gen AI, expert Python» sacó [`03`]: experiencia total mínima 2 y máxima 4; ubicación «Madrid, Madrid, Spain» con radio de 50 km; palabra clave obligatoria Python; deseables (unidas con OR) Generative AI, LLMs, LangChain y LlamaIndex, que añadió él; y cuatro roles equivalentes, actuales o pasados. De la segunda frase [`26`] sacó además fase de financiación (Seed, Series A, deseables), subsector «Software Development» y modelo B2B como obligatorios, e idiomas con nivel mínimo `FULL_PROFESSIONAL`.

Los criterios tienen cinco bloques, todos obligatorios aunque vayan vacíos (`{}`): `general` (palabras clave, ubicaciones, radio de 10 a 250 km, experiencia total, nombres de perfil), `roles` (roles con `temporal` CURRENT / PAST / CURRENT_AND_PAST, tiempo en el puesto actual, tipo de empleo), `companies` (empresas incluidas y excluidas, tamaño, modelo de negocio, fase de financiación, subsector), `languages` y `educations`. Casi todo admite `importance` MUST o NICE_TO_HAVE. El esquema completo está en `tools.json`, herramienta `search_create`.

Un filtro de empresa con el `id` de LinkedIn (el que da `taxonomy_get` en `experience/companies`) casa con todas las grafías de la empresa; sin `id`, solo con los perfiles cuyo nombre de empresa contiene el texto (descripción del parámetro en `tools.json`).

---

## 5. Qué campos devuelve

### Un resultado de búsqueda (`search_execute`, `search_results`): 20 campos [`05`]

| Campo | Contenido |
|---|---|
| `profileId` | Identificador del perfil. Aquí siempre `anon-…` seguido de una cadena larga; es el que piden `profile_get`, `profile_details` y las listas |
| `novaUrl` | Enlace al perfil dentro de la búsqueda. Apunta a `recruiter-dev.novatalent.com`, no al `recruiter-staging` donde está la cuenta; no se comprobó si abre |
| `fullName` | Nombre de pila e inicial: «Iván M.» |
| `title`, `headline`, `location` | Puesto actual, titular del perfil y ciudad |
| `linkedinUrl` | `linkedin.com/in/anon-…`: no es una URL real |
| `totalYearsOfExperience` | Años de experiencia |
| `isNova` | `false` en los 754 perfiles vistos |
| `novaPercentage` | 0 a 100. Es 0 en 45 de 234 perfiles de la búsqueda 3571 y en 78 de 500 de la 3573 |
| `searchPercentage`, `matchPercentage` | 0 a 100; ver «Los tres porcentajes» |
| `isOpenToWork` | Insignia «open to work» de LinkedIn según el proveedor de datos |
| `isOpenToOpportunities` | Disponibilidad que marca un miembro de Nova; `false` en todos |
| `latestExperience` | `title`, `company`, `isCurrent` |
| `latestEducation` | `school`, `degree`, `fieldOfStudy` |
| `shortlists`, `hiddenShortlistsCount` | Listas del equipo en las que ya está |
| `blacklist` | `null` si no está en la lista negra del equipo |
| `yearsInRelevantRoles` | `null` en los 734 perfiles de las dos búsquedas leídas enteras o casi |

### Los tres porcentajes

Ninguna descripción dice qué mide cada uno. Lo observado al ordenar la búsqueda 3571 [`10` y las llamadas de las 20:35]:

| `sort` | Ordena por | Primeros valores |
|---|---|---|
| `bestMatch:DESC` (el que se aplica si no se pasa ninguno) | `searchPercentage` | 100, 95, 91, 91, 90 |
| `relevance:DESC` | `matchPercentage` | 96, 94, 94, 94, 93 |
| `bestTalentScore:DESC` | `novaPercentage` | 89, 89, 88, 88, 88 |
| `novasFirst:DESC` | igual que `relevance` cuando no hay miembros de Nova | 96, 94, 94, 94, 93 |

**HIPÓTESIS**: `novaPercentage` es el Talent Score de la web de Nova Recruiter (calidad del perfil sea cual sea el puesto), y `searchPercentage` y `matchPercentage` son el Match Score y la Relevance, sin que se pueda decir cuál es cuál solo con los nombres. Los dos varían mucho entre sí: un mismo perfil tiene 51 y 21.

Los resultados **no traen texto que explique el encaje**. `matchScore` y `matchReasoning` existen en `profile_get` y en `shortlist_profiles`, pero salen `null` salvo que alguien los haya escrito al añadir el perfil a una lista (ver sección 6).

### Un perfil completo (`profile_get`) [`11`]

| Campo | Contenido |
|---|---|
| `id`, `fullName`, `title`, `headline`, `location`, `linkedinUrl`, `totalYearsOfExperience`, `isNova`, `novaPercentage`, `isOpenToWork`, `isOpenToOpportunities`, `blacklist`, `shortlists` | Como en el resultado de búsqueda |
| `description` | Resumen de dos o tres frases del perfil, en inglés: años, empresas, estudios y tres habilidades |
| `profilePictureUrl` | Retrato genérico (`…/anon-portraits/male/89.jpg`) |
| `email`, `workEmail`, `phone` | `null` |
| `contactDetails` | Para `personalEmail`, `workEmail` y `phone`: `state: NOT_REVEALED` y `verified` |
| `latestExperience` | `startDate`, `endDate` si terminó, `company`, `location`, `title`, `description`, `logoUrl`, `role`, `employmentType`, `companyLinkedinUrl` |
| `latestEducation` | `startDate`, `endDate`, `school`, `degreeName`, `fieldOfStudy`, `description`, `logoUrl`, `educationLinkedinUrl` |
| `salary` | `estimate`, `rangeMin`, `rangeMax` y `currency` (USD): 34.000 con rango 30.600-37.400 en el ejemplo |
| `contactRequests`, `atsData`, `notesCount`, `addedAt` | Relación del equipo con el candidato; vacíos en una cuenta nueva |
| `matchScore`, `matchReasoning` | `null` fuera de una lista |

`profile_get` solo trae la última experiencia y los últimos estudios. **El historial completo se pide con `profile_details`**, una llamada por tipo [`12`-`16`]:

- `experiences`: todas las etapas con la misma forma que `latestExperience`, incluida la descripción que la persona escribió (8 etapas en el ejemplo).
- `educations`: igual que `latestEducation`.
- `languages`: `language` y `languageProficiency` (cinco niveles, de «Elementary» a «Native or bilingual»).
- `skills`: lista de `skill`; viene de 20 en 20 (`totalCount` 100 en el ejemplo).
- `searches`: en qué búsquedas del equipo ha salido.

### Una empresa (`company_profile_get`) [`17`]

Con la URL de LinkedIn de la empresa (la `companyLinkedinUrl` de una experiencia) devuelve datos públicos reales: nombre, seguidores, web, lema, sectores y subsectores, modelo de negocio, tamaño, empleados en LinkedIn, país, año de fundación, fase de financiación, descripción y especialidades. Probado con Multiverse Computing: B2B, 201-500 empleados, Series C, fundada en 2019.

### Taxonomías (`taxonomy_get`) [`18`-`21`]

Sirven para pasar a los criterios el valor exacto. `location` devuelve cuatro grupos (`cities`, `regions`, `countries`, `continents`) con `value` y `label`; `experience/roles` y `keywords`, nombres; `experience/companies`, nombre, dominio, logo e `id` de LinkedIn; `experience/industries`, subsector con su sector. Hay además `language/languages`, `education/fields`, `education/degrees` y `education/institutions`, sin probar.

---

## 6. Listas

- `shortlist_create` crea una lista vacía; nace con `visibility: PUBLIC`, es decir, visible para todo el equipo de la cuenta, mientras que las búsquedas nacen `PRIVATE` [`22`, `32`].
- `shortlist_add_profiles` admite hasta 200 perfiles por llamada y, opcionalmente, un `matches` con `score` (0 a 100) y `reasoning` por candidato. Devuelve `added` y `blacklisted` [`23`].
- `shortlist_profiles` devuelve cada perfil con `position`, `addedAt`, `matchScore` y `matchReasoning`: **la nota y el porqué que se escriben al añadir quedan guardados en Nova y se leen después** (comprobado con un texto de prueba) [`24`].
- El servidor marca `shortlist_add_profiles` como destructiva porque, si la lista alimenta una secuencia de contacto en marcha, **esa secuencia empieza a escribir a los perfiles añadidos**. En una lista sin campaña no pasa nada.

---

## 7. Qué es real y qué está anonimizado

Visto en 754 perfiles de tres búsquedas:

| Dato | Estado |
|---|---|
| Nombre | Nombre de pila e inicial. **HIPÓTESIS**: inventado (un perfil formado en Túnez y con árabe nativo figura como «Iván M.») |
| Foto | Retrato genérico de un banco de Nova (`anon-portraits`) |
| URL de LinkedIn e identificador | Sustituidos por `anon-…`; ninguno real |
| Correo y teléfono | No revelados; revelarlos es una acción aparte y de pago (`contact_reveal`) |
| Empresas, puestos, fechas | Reales: AILY LABS, Repsol, Multiverse Computing, Clarivate… con su URL de empresa en LinkedIn |
| Descripciones de cada puesto | Las que escribió la persona, completas. Pueden nombrar a terceros (tutores, clientes): por eso los ejemplos del repo las cortan a 160 caracteres |
| Estudios, idiomas, habilidades | Reales |
| Salario | Estimación en USD |
| Datos de empresa | Públicos y reales |

Es decir, lo contrario del dataset del kit, donde las empresas son ficticias: aquí la trayectoria es identificable aunque el nombre no lo sea. Los logos se sirven desde `images.contactout.com`. **HIPÓTESIS**: ContactOut es el proveedor de datos, o uno de ellos.

### Miembros de Nova

- `isNova` es `false` en todos los perfiles y `search_list` da `totalResultsNova: 0` en las búsquedas 3571 y 3573 [`32`]. El orden `novasFirst` no cambia nada.
- Aun así, los miembros están: la búsqueda por empresa «Nova Talent» en España llegó al tope de 500 resultados, y el primero tiene en su historial la etapa **«Nova Talent — Member — Nova Member Certificate»**, desde 2021 y vigente [`30`, `31`]. Solo se abrió el historial de ese perfil.
- **HIPÓTESIS**: en este entorno la marca de miembro no está cargada (o se pierde al anonimizar) y la única forma de distinguirlos es esa etapa del historial.

---

## 8. Límites y consumo observados

| Qué | Observado | Fuente |
|---|---|---|
| Créditos | 300 al empezar y 300 al acabar, tras 3 búsquedas ejecutadas, unos 1.000 resultados leídos, 2 perfiles completos, el historial de un tercero y 1 lista | `01`, `credits_get` a las 20:39 y 20:43 |
| Tamaño de página de resultados | Máximo 200: con `limit: 500` responde «Number must be less than or equal to 200» | `08` |
| Resultados por búsqueda | 434, 500 y 500. **HIPÓTESIS**: tope de 500 por búsqueda | `05`, `28`, `30` |
| Paginación | `offset` funciona hasta el final (`offset: 400` devolvió los 34 que quedaban de 434); 500 perfiles distintos en tres páginas | llamadas de las 20:34 y 20:39 |
| Peso | Una página de 200 resultados pesa unos 200 KB de JSON; `tools/list`, 261 KB | medido |
| Duración de `search_execute` | 106,7 s, 106,9 s y 90,4 s | `05`, `28`, `30` |
| Perfiles por lista y llamada | 200 | esquema de `shortlist_add_profiles` |
| Página de `profile_details` | 20 por defecto | `15` |
| Token | 3.600 s, con refresco | sección 2 |

- `search_execute` dice de sí misma que «gasta una ejecución de búsqueda» y sustituye los resultados anteriores. En Growth las búsquedas son ilimitadas según Settings › Plan; en modo de prueba eran 2 al mes.
- El plan Growth incluye 40 «AI Agent runs». **No se sabe si `agent_search_criteria` cuenta como una**: no hay herramienta que enseñe ese contador (`credits_get` solo da créditos) y no se miró en la web después. Se hicieron 3 llamadas al agente.
- Un crédito es un candidato contactado (texto de Settings › Uso); pasarse del plan cuesta 0,50 € por crédito, que en este entorno iría contra la tarjeta de prueba.

---

## 9. Tropiezos

1. **Ubicaciones**: `agent_search_criteria` devuelve `locations` como lista de textos (`["Madrid, Madrid, Spain"]`) y `search_update` las exige como objetos (`[{"value": "Madrid, Madrid, Spain"}]`). Pasar los criterios tal cual da `Expected object, received string at searchCriteria.general.locations[0]` (llamada de las 20:32). Hay que convertirlas antes de guardar.
2. **La ejecución bloquea minuto y medio.** La descripción de `search_create` habla de puntuación «en segundo plano», pero `search_execute` no vuelve hasta que termina. Un cliente con un tiempo de espera corto la cortará.
3. **La búsqueda sigue en `DRAFT` tras `search_update`**; pasa a `COMPLETED` solo al ejecutarla. Antes de ejecutar no hay resultados.
4. **Volver a ejecutar sustituye los resultados**, no los acumula (descripción de `search_execute`). No se probó.
5. **Los nombres de orden y de campo no coinciden**: `bestMatch` ordena por `searchPercentage` y `relevance` por `matchPercentage` (sección 5).
6. **`novaUrl` apunta a otro host** (`recruiter-dev`), distinto del de la cuenta.
7. **Respuesta como texto**: todo llega en `content[0].text`; un cliente que espere `structuredContent` no encontrará nada.
8. **El asistente de bienvenida** se queda colgado tras elegir empresa; recargar lo resuelve.

---

## 10. Herramientas que no hay que llamar sin querer

El consentimiento da permiso para todo a la vez, incluido enviar mensajes. Con los proveedores de LinkedIn y correo sin conectar (así está la cuenta: solo `NOVA` figura `CONNECTED` [`02`]), la mayoría no podría enviar nada, pero eso no se probó y no conviene fiarse.

| Herramienta | Qué hace según su propia descripción |
|---|---|
| `campaign_launch` | Lanza la campaña: Nova empieza a enviar sus mensajes |
| `campaign_add_shortlists` | Enlaza listas a una campaña, que contacta a sus candidatos en cuanto esté en marcha |
| `campaign_pause_resume` | Pausa, reanuda, termina o reactiva una campaña |
| `shortlist_add_profiles` | Si la lista alimenta una secuencia en marcha, empieza a contactar a los añadidos |
| `contact_create` | Envía una solicitud de contacto por LinkedIn o por correo |
| `contact_reveal` | Revela correo o teléfono y **cobra** si la empresa no lo tenía; con `confirmed: true` no pregunta |
| `conversation_send_message`, `conversation_edit_message`, `conversation_delete_message` | Envía, cambia o retira mensajes ya recibidos por un candidato |
| `conversation_messages`, `conversation_mark_unread` | Leer un hilo lo marca como leído, también en LinkedIn |
| `provider_connect`, `provider_disconnect` | Conecta o desconecta una cuenta real de LinkedIn o de correo |
| `candidate_blacklist` | Veta a un candidato para todo el equipo y lo saca de todas las secuencias |
| `search_execute` | Gasta una ejecución y borra los resultados anteriores de esa búsqueda |
| `company_context_autofill` | Investiga la empresa en la web y sobrescribe el contexto guardado |
| Cualquier `*_delete`, `*_share`, `*_merge`, `*_archive` | Borran, cambian quién ve algo o fusionan registros |

En el ATS y el CRM hay otras 21 marcadas como destructivas (mover candidaturas, importar candidatos, cerrar oportunidades…); ver `herramientas.md`.

---

## 11. Lo que no se probó y por qué

- **Campañas, mensajes y contacto**: envían o cobran, y el encargo era de solo información. Se conocen por su esquema y por las instrucciones del servidor.
- **ATS y CRM** (88 herramientas): solo cuatro llamadas de lectura (tres listados del ATS, vacíos en una cuenta nueva, y `crm_presets`).
- **Contextos de empresa, notas, compartir y borrar**: escriben en la cuenta sin aportar información sobre los datos.
- **Conexión desde Claude Code, Claude Desktop, Cursor y ChatGPT**: la exploración usó un cliente propio.
- **Settings › API**: la cuenta permite crear claves de API «para conectar tus propias herramientas con Nova». No se creó ninguna ni se sabe qué API hay detrás.
- **Qué cuenta como ejecución de agente** y si hay límite de peticiones.
- **Si el entorno de pruebas tiene los mismos perfiles que producción** (más de 800 millones según la web) o una muestra.
- **Filtros sin usar**: nombres de perfil, tiempo en el puesto actual, tipo de empleo, tamaño de empresa, empresas excluidas, estudios, y `isOpenToWork: false`.
- **Invitar a compañeros** a la cuenta (Growth admite 3 usuarios).

---

## 12. Qué quedó en la cuenta de pruebas

Cuenta de Miguel en `recruiter-staging.novatalent.com`, empresa «Claude Code Community», plan Growth con la tarjeta de prueba (el periodo actual va del 11/12 al 11/01; la renovación iría contra esa misma tarjeta de prueba):

- Tres búsquedas: 3571 «AI Engineers Madrid», 3573 «B2B SaaS Founders Barcelona Madrid» y 3575 «Nova Talent alumni (MCP test)».
- Una lista: 1105 «Hackathon MCP test», con 3 perfiles y una nota de prueba en el primero.
- Un cliente OAuth registrado como «Claude Code», con sus tokens revocados al terminar la exploración (11/12, 20:48; el servidor respondió 401 después). Quien quiera usar el MCP vuelve a pasar por «Permitir».
- Ninguna campaña, ningún mensaje, ningún crédito gastado.

---

## Fuentes

- Llamadas al servidor `https://staging-parallax.preview.novatalent.com/recruiter/mcp` del 11/12/2026, 20:30-20:45: `analisis/nova-mcp/tools.json`, `initialize.json`, `prompts.json` y `ejemplos/01` a `35`.
- Pantallas de `recruiter-staging.novatalent.com` del 11/12/2026, 20:20-20:31: inicio de sesión, bienvenida, Settings (MCP, API, Uso, Plan), pago de Stripe y consentimiento OAuth.
- Diapositiva 6 de `kit/Nova_Hackathon_The_Challenge.pdf` (pasos de acceso y tarjeta de prueba).
- Lo publicado por Nova sobre el MCP antes de conectarlo: `docs/investigacion/nova.md`, sección 3.
