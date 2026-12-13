# API pública de Nova Recruiter

Estudiada el 13/12/2026 de madrugada con la cuenta del entorno de pruebas (Google de muelastenoriomiguel). Fuente: el OpenAPI que sirve la propia API (`/v1/openapi.json`, versión 1.306.0) y llamadas reales con la clave. Lo del MCP está en `nova-mcp.md`.

## Lo esencial

- **No es el MCP.** El MCP tiene 165 herramientas y entra con login de Google (token de una hora). La API pública tiene **36 operaciones** y entra con clave.
- **No busca perfiles.** Es la API del ATS: ofertas, candidatos y candidaturas, listas y secuencias, y la web de empleo. La búsqueda entre los perfiles de Nova solo existe en la web y en el MCP (`agent_search_criteria` + `search_execute`, 90-107 s por búsqueda).
- **Lo que nos sirve son las listas**: leer quién hay (`GET /lists/{id}/people`: id, nombre, titular, ciudad, LinkedIn) y añadir gente por su URL (`POST /lists/{id}/people`, hasta 25 por llamada).

## Cómo se usa

- Base: `https://staging-aurora.preview.novatalent.com/v1` (entorno de pruebas; el front de Nova habla con `staging-aurora`).
- Cabecera: `X-Api-Key: Nova <clave>` (la clave empieza por `nvk_`). Con `Authorization: Bearer` responde 401.
- Las claves se crean en Configuración › API con permisos por área: ofertas, candidatos y candidaturas, listas y secuencias (ninguno, lectura, o lectura y escritura) y «candidaturas desde una web de empleo». Los permisos no se pueden cambiar después.
- Paginación: `limit` (1-100, por defecto 20) y `startingAfter` con el último id de la página; responde `{data, hasMore}`.
- Límite: 60 peticiones por minuto en lectura y 10 en escritura (`x-rate-limit` del OpenAPI). No se llegó a ninguno.

## Las 36 operaciones

| Área (permiso) | Operaciones |
|---|---|
| Ofertas (`jobs:read`, `jobs:write`) | listar, leer, crear borrador, editar, publicar, cerrar, reabrir; proyectos, ubicaciones y departamentos |
| Candidatos (`candidates:read`, `candidates:write`) | listar o buscar **por correo o LinkedIn** (solo dentro de la cuenta), crear, leer, editar, archivos, notas, etiquetas; añadir a una oferta, mover de fase, rechazar (puede enviar correo), historial |
| Listas y secuencias (`lists:read`, `lists:write`) | listar listas, leer y añadir o quitar personas; listar y leer secuencias y sus candidatos (sin lanzarlas) |
| Web de empleo (`careers-site:apply`) | ofertas publicadas, formulario, subir archivo y enviar candidatura |

Crear una lista o lanzar una secuencia no está en la API: se hace en la web o con el MCP.

## Lo que hay en la cuenta (13/12, 02:45)

- Claves: «ReiNet» (solo lectura) y «ReiNet app» (lectura, y escritura en listas), que es la que usa la app (`NOVA_API_KEY` en `.env`, Vercel producción y Bitwarden `env/NOVA_API_KEY`).
- Siete búsquedas del agente de Nova guardadas como listas «ReiNet · …» (CTO y cofundadores técnicos, fundadores, ingenieros de IA, producto, inversores, ventas B2B en Madrid; Forward Deployed Engineers en España), unos 500 perfiles cada una, más la lista vacía «ReiNet · quieren conocerte». Sin créditos gastados.
- Los perfiles llegan **anonimizados** por ser el entorno de pruebas: nombre con inicial, foto genérica y LinkedIn `anon-…`. Puestos, empresas, años y estudios son reales (`nova-mcp.md`, sección 7).

## Para qué lo usa ReiNet

- **Modo «fuera»** de la ronda de agentes: la app lee las listas en directo con la clave y ordena a la gente por lo que busca la persona (`api/_nova.js`). Si Nova falla o se queda corto, completa con la búsqueda web.
- **Match con alguien de Nova**: lo añade a «ReiNet · quieren conocerte» por la API. Desde esa lista, las secuencias de Nova le harían llegar la petición. En pruebas no le llega a nadie: no se lanza ninguna secuencia y los perfiles son anónimos.
- HIPÓTESIS sin comprobar: con una cuenta real de Nova los perfiles llegan con nombre y LinkedIn reales.
