# Spike: ¿sirve el MCP de Nova para verificar a un recruiter?

Hecho el 12-dic-2026 con el conector «Novatalent MCP» (cuenta de staging). Todo lo de abajo sale de llamadas hechas en esta sesión; donde no se probó, se dice.

## Veredicto (léelo primero)

**Sí para la empresa, a medias para la persona, no para el mensaje ni para el sello.**

| Comprobación del verificador | ¿Con el MCP? | Con qué | Límite |
|---|---|---|---|
| ¿Existe la empresa? | **Sí, y rápido** | `company_profile_get` (slug, URL o id de LinkedIn) y `taxonomy_get experience/companies` (por nombre) | «No encontrada» no prueba que sea falsa; una empresa falsa con página de LinkedIn pasaría |
| ¿El dominio del mensaje es el de la empresa? | **Sí** | `taxonomy_get experience/companies` devuelve `domain` | Solo empresas que Nova tiene catalogadas |
| ¿Es una empresa con cuerpo (tamaño, años, seguidores)? | **Sí** | `company_profile_get`: `employeesOnLinkedin`, `followers`, `foundedYear`, `sizeRange`, `website` | No da fecha de creación de la página |
| ¿Esta persona trabaja hoy en esta empresa? | **A medias** | búsqueda por rol + empresa (`temporal: CURRENT`) → `latestExperience.isCurrent`, `startDate` | No hay fecha del dato. La búsqueda tarda 98 s o da timeout. En staging los nombres están anonimizados, así que no se puede cotejar un nombre real |
| Historial y antigüedad del remitente | **Sí** | `profile_details experiences` (`startDate`, `endDate`, `companyLinkedinUrl`) | El primer intento dio timeout de 30 s |
| Talent Score | **Dudoso** | `novaPercentage` (0-100) e `isNova` | Ningún campo se llama «talent score». Que `novaPercentage` lo sea es suposición mía |
| Enlace público verificable del perfil | **No** | `linkedinUrl` y `novaUrl` | En staging `linkedinUrl` es un alias `anon-…`; `novaUrl` apunta a `recruiter-dev` y pide login |
| ¿Hay señales de ataque en el mensaje? | **No** | — | El MCP no analiza texto entrante |
| Sello verificable en mensajes de Nova | **No** | — | `campaign_preview_message` solo redacta; no firma nada |
| Empleados expuestos de una empresa | **Sí por esquema, sin probar** | búsqueda con `companies.companies` (id, CURRENT) + `search_results isOpenToWork: true, limit: 1` → `totalCount` | Gastaba una tercera búsqueda; no se ejecutó |

**Plan B para lo que no sale:**
1. **Mensaje (señales de ataque):** un LLM con una lista fija de señales (urgencia, «prueba técnica» con repo o zip, paso a Telegram, dominio que no cuadra con `domain` de Nova). No depende de Nova.
2. **Persona por nombre:** el esquema tiene `general.profileNames`. Con cuenta de producción se busca nombre + empresa actual. En staging no sirve (nombres falsos), así que **para la demo la verdad sobre personas sale del dataset** (`historial_laboral.json`, `actual = Sí`) y Nova pone la verdad sobre empresas reales.
3. **Latencia:** en vivo solo `taxonomy_get` + `company_profile_get` (respondieron sin esperas). La búsqueda de persona va en segundo plano («verificando remitente…») o precalculada para las empresas de la demo.
4. **Empresa que Nova no conoce:** edad del dominio (RDAP), MX y web; tenemos Firecrawl conectado. Veredicto «no consta», nunca «falsa».
5. **Sello:** firma propia (ed25519 o HMAC) sobre remitente + empresa + fecha, con una página pública que la valida. Nova solo aporta el dato firmado. Es lo que habría que pedirle a Nova como API.

## Créditos

| Momento | `credits_get` |
|---|---|
| Antes | `{"credits": 300}` |
| Después de todo | `{"credits": 300}` |

Ninguna llamada de lectura ni de búsqueda gastó créditos. No se llamó a `contact_reveal`, campañas, mensajes ni borrados.

## Herramientas que importan

| Herramienta | Recibe | Devuelve | ¿Gasta créditos? |
|---|---|---|---|
| `search_create` | `title`, `searchCriteria` con 5 bloques obligatorios (`general`, `roles`, `companies`, `languages`, `educations`) | La búsqueda en `DRAFT` con su `id` | No (300 → 300) |
| `search_execute` | `searchId`, `limit` (máx. 200), `sort` | `search.status`, `totalResults`, primera página de perfiles | No créditos. Su descripción dice que gasta «una ejecución de búsqueda» (cupo aparte) |
| `search_results` | `searchId`, `limit`, `offset`, `sort`, `isOpenToWork` | Página de perfiles y `totalCount` | No |
| `search_get` | `searchId` | Estado (`DRAFT`, `WAITING`, `COMPLETED`) y criterios | No |
| `profile_get` | `profileId` (slug) | Perfil completo: última experiencia con `startDate`, formación, `contactDetails` (sin revelar), `salary` estimado | No |
| `profile_details` | `profileId`, `detail` (`experiences`, `educations`, `languages`, `skills`, `searches`) | Lista paginada; con `experiences`, todo el historial | No |
| `company_profile_get` | URL, slug o id numérico de LinkedIn | Ficha pública de empresa, o error «Company not found» | No |
| `taxonomy_get` | `path` (`location`, `experience/roles`, `experience/companies`, `experience/industries`…), `search` | Valores del catálogo. En empresas: `name`, `domain`, `id`, `logoUrl` | No |
| `agent_search_criteria` | `message` en lenguaje natural | Criterios estructurados; **crea una búsqueda nueva** | No probado (habría creado una tercera búsqueda) |
| `credits_get` | nada | `{"credits": N}` | No |
| `ats_job_list` | filtros opcionales | `{"data": [], "totalCount": 0}` en esta cuenta | No |
| `campaign_preview_message` | `campaignId`, `stepId`, `language` + contexto | Borrador de mensaje en texto plano, sin guardar | No probado: exige una campaña creada |

## Las dos búsquedas

| | Búsqueda 1 (id 3666) | Búsqueda 2 (id 3671) |
|---|---|---|
| Qué | Recruiter o Talent Acquisition Specialist, puesto actual, Madrid | Senior Product Manager actual, Madrid, ≥7 años, subindustria `FinTech` obligatoria (actual o pasada), Series B/C y B2C deseables. Sin nombre de empresa |
| Resultado | `totalResults: 500` (parece tope) | `totalCount: 73` |
| `search_execute` | **97,7 s** (medido con reloj antes y después) | **Timeout dos veces** («Search execution timed out»). Quedó en `WAITING` varios minutos; tras el segundo intento, `search_results` devolvió los 73 |

Las dos siguen creadas en la cuenta (borrar estaba prohibido). La 3578 no se tocó. Nota: R007 vive en Barcelona; la búsqueda 2 se hizo en Madrid para comparar con la 1.

## Forma de la respuesta (anonimizada)

Fila de `search_execute` / `search_results`:

```json
{
  "profileId": "anon-<hash>",
  "novaUrl": "https://recruiter-dev.novatalent.com/searches/<id>/results?profile=anon-<hash>",
  "fullName": "Nombre I.",
  "title": "<cargo actual>",
  "headline": "<titular de LinkedIn>",
  "location": "Madrid",
  "linkedinUrl": "https://www.linkedin.com/in/anon-<hash>",
  "totalYearsOfExperience": 7,
  "isNova": false,
  "novaPercentage": 40,
  "isOpenToOpportunities": false,
  "isOpenToWork": false,
  "blacklist": null,
  "latestExperience": {"title": "<cargo>", "company": "<empresa real>", "isCurrent": true},
  "latestEducation": {"school": "…", "degree": "…", "fieldOfStudy": "…"},
  "searchPercentage": 100,
  "matchPercentage": 76,
  "yearsInRelevantRoles": null
}
```

`profile_get` añade: `description` (resumen generado), `latestExperience.startDate`, `employmentType`, `companyLinkedinUrl`, `contactDetails` (`NOT_REVEALED` en los tres), `salary` (estimación en USD), `profilePictureUrl` (retrato de stock `anon-portraits`).

`profile_details experiences` (7 etapas en el perfil probado), cada una: `startDate`, `endDate` (ausente en la actual), `company`, `title`, `location`, `description`, `employmentType`, `companyLinkedinUrl` (a veces `null`).

## Respuestas a las preguntas

- **¿Nombre?** Sí, `fullName`, pero en staging es un alias «Nombre I.» con foto de stock. Las empresas, cargos y fechas sí parecen reales.
- **¿Empresa actual y cargo?** Sí: `latestExperience.company`, `title`, `isCurrent`. En los 10 perfiles vistos, `isCurrent: true` en 10 de 10.
- **¿Historial?** Sí, completo, con `profile_details`.
- **¿Antigüedad?** Sí: `latestExperience.startDate` (en `profile_get`) y `totalYearsOfExperience`.
- **¿Talent Score?** No con ese nombre. Hay `novaPercentage` (entre 40 y 77 en los 10 vistos), `isNova` (false en 10 de 10) y el orden `bestTalentScore`. Hay que preguntar a Nova qué es `novaPercentage`.
- **¿Enlace público?** No utilizable: ver tabla del veredicto.
- **¿Se puede comprobar «trabaja hoy en esta empresa»?** Nova dice lo que dice su proveedor de datos (ContactOut, por las URLs de logos), sin fecha de actualización. Sirve como «consta / no consta», no como prueba. Aviso visto: en 1 de los 10 perfiles el `headline` nombra una empresa y `latestExperience.company` otra distinta.
- **¿`company_profile_get` distingue real de inventada?** En la prueba, sí:
  - Empresa conocida (BBVA, por id `4860` y por slug `bbva`): ficha con `followers: 1768485`, `employeesOnLinkedin: 131172`, `foundedYear: 1857`, `website`, `sizeRange`.
  - Empresa del dataset (`pagaro`): **«Company not found»**.
  - `taxonomy_get experience/companies` con «Pagaro»: 10 resultados aproximados, ninguno con ese nombre. Con «BBVA»: coincidencia exacta con `domain: bbva.com`.
  - Ojo: solo distingue «Nova la tiene» de «Nova no la tiene».
- **¿Cuánto tarda cada llamada?**

| Llamada | Tiempo |
|---|---|
| `search_create` | ≤ 1,3 s |
| `search_execute` | 97,7 s la primera; timeout la segunda (dos veces) |
| `profile_get`, `profile_details` | Primer intento: timeout de 30 s los dos. Después respondieron bien (3 llamadas) |
| `company_profile_get`, `taxonomy_get`, `credits_get`, `search_get`, `search_results` | Respondieron en la misma tanda sin esperas visibles. **No tengo cifra**: el reloj corrió en paralelo y no midió |

## Llamadas hechas (para que conste)

`credits_get` 2 · `taxonomy_get` 5 · `search_create` 2 · `search_execute` 3 (1 bien, 2 timeout) · `search_get` 2 · `search_results` 2 · `profile_get` 3 (1 timeout) · `profile_details` 2 (1 timeout) · `company_profile_get` 4 · `ats_job_list` 1. Ninguna búsqueda por nombre de persona.

## Qué queda por confirmar con Nova

1. Qué es `novaPercentage` y si existe un Talent Score expuesto.
2. Si en producción `fullName` y `linkedinUrl` son reales (se supone que sí).
3. De cuándo es el dato de `isCurrent`.
4. Si el timeout de `search_execute` es de staging o habitual.
