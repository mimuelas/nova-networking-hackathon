# Mapa de Nova Recruiter (staging) desde nuestro HAR

Sale solo de leer nuestro propio tráfico (`recruiter-staging.novatalent.com.har`, 11-dic-2026). No se ha lanzado ninguna petición a Nova. El HAR está cortado al final: se leen 1.997 entradas y no llega a incluir ninguna búsqueda ejecutada, así que **la forma de los resultados aún no la conocemos**.

## Piezas

| Pieza | Qué es | Evidencia |
|---|---|---|
| Frontend | `recruiter-staging.novatalent.com`, app web con analítica PostHog proxificada en `/ph/` | 516 peticiones |
| API | `staging-aurora.preview.novatalent.com`, REST detrás de nginx. Todas las respuestas son `{result: {code, message}, data, extra}` | 924 peticiones |
| Ficheros | `staging-quasar.preview.novatalent.com/files`, redirige (302) a S3 | 4 peticiones |
| LinkedIn y email | **Unipile** (`account.unipile.com`, `api18.unipile.com`). Nova no toca LinkedIn: lo hace Unipile | flujo de conexión |
| Pagos | Stripe Checkout | `js.stripe.com`, `checkout.stripe.com` |
| Enriquecimiento | ContactOut (aparece su CDN de imágenes) | 2 peticiones |

Límite de peticiones que devuelve la API en cabeceras: 30 en general y 10 en algunas rutas.

## Cómo se conecta LinkedIn

1. El frontend llama a `POST /me/providers/LINKEDIN/connect` con `returnUrl` y `hasRecruiterLicense`.
2. Nova devuelve una URL de `account.unipile.com` (autenticación alojada de Unipile, con el login por contraseña desactivado).
3. El navegador envía a Unipile un token de sesión de LinkedIn junto con user agent, país e IP. Unipile crea la cuenta y devuelve un `account_id`.
4. Unipile avisa a Nova por webhook (`/public/webhooks/unipile`) y redirige a `/onboarding?providerConnectStatus=success`.

Consecuencia: la sesión de LinkedIn la guarda Unipile, no Nova. Con el email pasa lo mismo (Google, Outlook o IMAP).

Nova aplica encima un ritmo de envío: CAREFUL (15 invitaciones y 40 mensajes al día), BALANCED (25 y 60), FAST (35 y 80) y CUSTOM (hasta 75 y 100), con calentamiento progresivo.

## Cómo funciona la búsqueda

- `POST /me/searches` crea la búsqueda; `PATCH /me/searches/{id}` guarda los criterios.
- `POST /me/searches/{id}/agent/messages` es el asistente: recibe el mensaje en texto y responde por streaming (SSE) con dos tipos de evento, `criteria` (el JSON de filtros completo) y `token` (el texto).
- `POST /me/searches/prompt/parse` convierte un texto en criterios sin crear búsqueda.

Los criterios son un JSON con cinco bloques: `general`, `roles`, `companies`, `languages`, `educations`.

- `general`: `locations`, `locationRadius.radiusKm`, `totalExperience`, y `keywords` en grupos con operador OR y tres niveles (obligatorio, deseable, excluyente).
- `roles`: lista de títulos con `temporal` (`CURRENT_AND_PAST`...) y `timeInCurrentJob`.
- `companies`: `companySizes`, `businessModels` y `fundingRounds`, cada valor con `importance` (`MUST` o `NICE_TO_HAVE`) y `temporal`.

Para nosotros: **se puede buscar por tipo de empresa (tamaño, B2B/B2C, ronda) sin dar un nombre de empresa**. Eso resuelve el problema de que las empresas del dataset son ficticias.

## Planes y créditos

| Plan | Precio | MCP | Búsquedas | Resultados por búsqueda | Créditos | Agent runs |
|---|---|---|---|---|---|---|
| Free | 0 € | **No** | 2 | 20 | 10 | 1 |
| Starter | 49 €/mes | Sí | Ilimitadas | Ilimitados | 50 | 5 |
| Growth | 199 €/mes | Sí | Ilimitadas | Ilimitados | 300 | 40 |
| Enterprise | A medida | Sí | Ilimitadas | Ilimitados | A medida | Ilimitados |

Cuesta 1 crédito: revelar contacto, revelar email e iniciar una campaña. Enviar mensajes e invitaciones cuesta 0.

**En el HAR la cuenta sigue en Free**, que no incluye MCP. Hay que comprobar que la subida a Growth con la tarjeta de test se completó.

## La clave de API

La clave creada se llama «NOVA MCP» y tiene estos scopes: `jobs:read`, `jobs:write`, `candidates:read`, `candidates:write`, `lists:read`, `lists:write`, `careers-site:apply`. Son scopes de ATS (vacantes, candidatos, listas). No hay ninguno de búsqueda, así que es probable que la búsqueda vaya solo por el MCP con OAuth. Por confirmar.

## Higiene

- El HAR lleva en claro el token de sesión de LinkedIn que se envió a Unipile y la clave de API. No sale de esta máquina, no va al repo y no se comparte.
- La clave va en `.env`, nunca en código ni en el vídeo.
