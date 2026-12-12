# Cómo enchufar el motor de datos

Para Miguel, Angie y sus agentes. Si solo lees una cosa de `reinet/`, que sea esta. Los encargos paso a paso para cada agente están en `docs/integracion/ENCARGO_MIGUEL.md` y `ENCARGO_ANGIE.md`.

## Qué es

Un servidor Python sin dependencias que contesta en `POST /api/tool`. Hace cuatro cosas que la app no tiene:

| Herramienta | Qué devuelve | Clave que usa |
|---|---|---|
| `buscar_fuera` | Gente de fuera de la sala que encaja con una persona y un objetivo, con motivo, fuente y enlace | `FIRECRAWL_API_KEY` |
| `buscar_persona` | Ficha en vivo de cualquier persona por su nombre (con pista o enlace de LinkedIn opcionales): perfil, temas y gancho de sus publicaciones, menciones en la web, cada dato con su fuente y el tiempo de cada fuente. Alguien de la sala sale de lo ya leído, sin llamadas. También en `POST /api/persona` | `FIRECRAWL_API_KEY`; con `APIFY_TOKEN` o `UNIPILE_API_KEY`, experiencia y publicaciones |
| `enriquecer_perfil` | Experiencia, estudios, temas de sus publicaciones y un gancho, de un enlace de LinkedIn | `UNIPILE_API_KEY` con LinkedIn conectado; si no, `APIFY_TOKEN` (perfil público, sin la cuenta de nadie); si no, el buscador |
| `redactar_mensaje` | Borrador del primer mensaje, escrito por Claude con datos citados, más los datos usados y un aviso | `ANTHROPIC_API_KEY` |
| `anuncios_marca` | Anuncios activos de una marca en la biblioteca de Meta | `APIFY_TOKEN` |
| `sala_oportunidades` | Vacantes de las empresas del jurado y de la sala, proyectos abiertos de Shakers y cuánta gente hay fuera según Nova. Si la empresa de la persona tiene vacantes en España, quién de la sala encaja en cada una | Ninguna: es una foto con fecha guardada en `data/` |

El código decide quién sale y por qué. Claude solo redacta. Nada se envía y nada de fuera de la sala se guarda en disco.

## Dónde van las claves

En un solo sitio: el `reinet/.env` de la máquina donde corre el motor. Ni el front, ni Vercel, ni el móvil de quien escanea el QR las ven. Cada uno que arranque el motor pone las suyas.

```
python -I scripts/doctor.py           # crea .env si falta y dice qué está conectado
python -I scripts/serve.py --local    # http://127.0.0.1:8766
```

Sin ninguna clave arranca igual: cada herramienta responde `"modo": "not connected"` y dice qué variable falta.

## Angie · `prototypes/app/`

Tu front ya usa el mismo `data.js` y los mismos ids (`S-…`) que el motor. Para lo que es en vivo, llama al motor desde el navegador. Con el motor en `--local`, `localhost` ya está permitido por CORS.

Copia `docs/integracion/motor.js`. Uso:

```js
const fuera = await ReiNetMotor.tool('buscar_fuera', { persona: 'S-…', objetivo: 'vender', limite: 5 });
const borrador = await ReiNetMotor.tool('redactar_mensaje', { persona: 'S-…', url: fuera.gente[0].url, idioma: 'es' });
```

Si el motor no está arrancado, `ReiNetMotor.tool` lanza un error con un mensaje para enseñar. No finjas resultados: enseña el estado.

Una pantalla que ya lo hace, para copiar: `reinet/web/live.js`, bloque «Beyond this room».

## Miguel · `web/` en Vercel

Vercel ejecuta Node y el motor es Python, así que el motor corre aparte y tu app lo llama **desde el servidor**, nunca desde el navegador.

1. Arranca el motor en modo público (solo `/api`, todo con token, sin servir la web):
   ```
   python -I scripts/serve.py --local --publico
   ```
   Necesita `REINET_MCP_TOKEN` en `reinet/.env`, de 24 caracteres o más. Para crear uno: `python -c "import secrets; print(secrets.token_urlsafe(32))"`.
2. Dale una dirección pública: un túnel desde el portátil que lo ejecuta, o un servidor con Python 3.10.
3. En Vercel, dos variables: `MOTOR_URL` (esa dirección) y `MOTOR_TOKEN` (el mismo token).
4. Copia `docs/integracion/motor.ts` a `web/lib/motor.ts`. Convierte una `RoomCard` en la ficha que entiende el motor y hace la llamada con su tiempo límite.

Tus ids no son los nuestros (los tuyos son UUID y solo 28 de 47 nombres coinciden), así que no mandes `persona`: manda `perfil`, que es la ficha suelta.

```ts
import { motor, perfilDe } from "@/lib/motor";

const fuera = await motor("buscar_fuera", { perfil: perfilDe(card), objetivo: "vender", limite: 5 });
const borrador = await motor("redactar_mensaje", { perfil: perfilDe(card), url: fuera.gente[0].url, idioma: "es" });
```

`perfil` necesita `nombre` y de dónde sacar el sector: `sectores`, `busca`, o un `rol` o `texto` que lo nombre. Si no hay de dónde, responde 400 con `perfil: needs…`; en ese caso pasa `consulta` con las palabras de la persona.

## Las llamadas

`POST /api/tool` con `{"name": "...", "arguments": {...}}`. En `--publico`, cabecera `Authorization: Bearer <token>`. Responde `{"tool", "arguments", "ms", "result"}`.

| Herramienta | Argumentos | En `result` | Tiempo límite |
|---|---|---|---|
| `buscar_fuera` | `persona` o `perfil`; `objetivo` (`contratar`, `vender`, `socio`, `inversion`); `limite`; opcionales `consulta`, `ciudad`, `pais`, `excluir`, `min_puntos`, `comprobar_ciudad` | `modo`, `gente[]` (`nombre`, `titular`, `por_que`, `motivos[{dato, fuente}]`, `url`, `puntos`), `descartados`, `consultas`, `aviso`, `meta` | 20 s (30 s con `comprobar_ciudad`) |
| `buscar_persona` | `nombre` (nombre y apellido); opcionales `pista` (empresa, ciudad o rol) y `linkedin` | `modo`, `candidatos[]`, `perfil` (`nombre`, `titular`, `ciudad`, `experiencia[]`, `estudios[]`, `acerca`, `foto`, `linkedin`), `temas[]`, `gancho`, `menciones[]` (`tipo`, `titulo`, `url`, `evidencia`, `confianza`), `hechos[]` (`categoria`, `texto`, `fuente`, `url`), `ficha` (para pasar como `perfil` a las demás), `fuentes[]` (`fuente`, `proveedor`, `ok`, `ms`, `nota`), `ms`, `meta` | 30 s (medido: 6 a 9 s) |
| `buscar_persona` con `feed: true` (o con `pid`) | Lo mismo, y además `feed` y `pid`: el paquete que lee la app para esa persona (`quien`, `importado`, `barajas` con `conocer`, `rutas` y `eventos`, cada tarjeta con motivo, fuente y `primer_paso`), construido por `motor/vivo.py`. `pid` (`V-…` o `S-…`) devuelve lo guardado sin leer en directo | lo anterior más `feed`, `pid` | 30 s (medido: 10,6 s nueva, 0,6 s guardada) |
| `enriquecer_perfil` | `url` | `modo`, `probados[]`, `perfil` (`nombre`, `titular`, `ciudad`, `experiencia[]`, `educacion[]`), `temas[]`, `gancho`, `aviso` | 30 s |
| `redactar_mensaje` | `persona` o `perfil`; `url`; `objetivo`; `idioma` (`es`, `en`) | `modo`, `mensaje`, `datos_usados[]`, `aviso`, `leido_con`, `modelo`, `meta` | 30 s |
| `anuncios_marca` | `marca`; `pais`; `limite` | `modo`, `anuncios[]` (`pagina`, `texto`, `desde`), `de_su_pagina` | 60 s |
| `sala_oportunidades` | `persona` o `perfil`; `limite`; opcional `objetivo` (`socio`, `inversion`, `vender`, `contratar_freelance`) | `vacantes[]` (`titulo`, `empresa`, `lugar`, `url`, `por_que`, `fuente`), `proyectos[]` (`titulo`, `horas_mes`, `modo`, `pais`, `idiomas`, `por_que`), `para_tus_vacantes[]` (`vacante`, `url`, `personas[]` con `motivo`), `empresas_sin_vacantes[]`, `mercado`, `consultado` | menos de 1 s, sin red |

- `modo` dice qué pasó: `live (...)`, `cached (...)`, `not connected`, `nothing found`, `nothing to write from`, `declined`. Si no empieza por `live` o `cached`, enseña `nota`.
- `puntos` es para ordenar, no para enseñar: el brand book no quiere «score» ni «match» en pantalla. Enseña `por_que` y `motivos`.
- `meta` trae llamadas por proveedor, aciertos de caché, milisegundos, coste estimado en dólares y `linkedin_lecturas_restantes`.
- Errores: 400 con `{"error"}` (uso incorrecto), 401 (token), 413 (cuerpo de más de 16 KB).
- El resto de herramientas (`sala_buscar`, `sala_ficha`, `sala_recomendaciones`, `vigia_*`) van por el mismo endpoint y usan ids `S-…`.

## Datos para la base de datos (foto del 12 de diciembre)

Sacados una vez con los MCP de Nova Recruiter y de Shakers y con las páginas públicas de empleo. No gastan créditos ni se actualizan solos: cada fichero lleva `fuente` y `consultado`.

| Fichero | Qué trae | De dónde |
|---|---|---|
| `data/nova/empresas.json` | 24 empresas de la sala con tamaño, ronda, año y país. 23 de las 47 personas quedan con empresa. Las dudosas, en `descartadas` con el motivo | Nova Recruiter |
| `data/nova/mercado.json` | Cuánta gente hay fuera de la sala para encontrar socio, inversión, clientes o un freelance de IA, con los criterios y una muestra sin nombre | Nova Recruiter |
| `data/vacantes.json` | 27 vacantes abiertas de Shakers, Karumi y Causa Prima, con enlace. Nova: su página dice que ahora no tiene ninguna | Página de empleo de cada empresa |
| `data/shakers_proyectos.json` | 181 proyectos abiertos: rol, horas al mes, modalidad, país e idiomas. Sin empresa, sin descripción y sin ids | Shakers |
| `data/export/enriquecimiento_sala.json` | Todo lo anterior ya cruzado por persona, para fundirlo en otra base | `python -I scripts/exportar_enriquecimiento.py` |

El export trae, por persona: `facts[]` en el formato `{text, source}` de `RoomCard`, `vacantes_de_su_empresa[]`, `encajan_en_sus_vacantes[]` (para el jurado: quién de la sala encaja en lo que su empresa tiene abierto), `vacantes_para_el[]` y `proyectos_para_el[]`. Se cruza con otra base por `nombre`; los ids `S-…` son de este motor.

Tres avisos. El cruce es por familia de rol (IA, full-stack, ventas…) y va explicado en `por_que` o `motivo`: no hay puntuación. La muestra de Nova sale de una cuenta de pruebas que anonimiza los nombres; aquí solo se guarda cargo, empresa, ciudad y años. Los proyectos de Shakers los ve cualquier freelance con sesión, pero son de Shakers: uso interno de la demo, y preguntar antes de enseñarlos fuera.

## LinkedIn: con cuidado

`UNIPILE_API_KEY` es la cuenta de LinkedIn de quien la puso. Cada perfil leído es una visita desde esa cuenta.

- El motor lee como mucho 3 perfiles a la vez entre todas las peticiones y 40 por arranque (`REINET_MAX_LINKEDIN`). Pasado el tope, sigue con lo que enseña el buscador y lo dice.
- Un perfil leído se recuerda 30 minutos en memoria: buscar y luego redactar no lo lee dos veces.
- Cada motor usa la clave de quien lo arranca. No se reparten lecturas entre varias cuentas para pasar de los límites.
- Para la gente que escanee el QR: `buscar_fuera` sin `comprobar_ciudad` no toca LinkedIn. `redactar_mensaje` y `enriquecer_perfil` sí, una lectura por persona nueva.

## Lo que no se hace

- Poner claves en el repo, en el front o en un chat.
- Llamar al motor desde el navegador cuando está en público: el token quedaría a la vista.
- Enseñar un resultado inventado cuando `modo` no es `live` ni `cached`.
- Guardar en una base de datos lo que devuelven `buscar_fuera` o `enriquecer_perfil`: son personas que no nos han dado sus datos (RGPD art. 14). Se lee a petición y se enseña. Excepción (Miguel, 13/12/2026, solo para la demo): la ficha que lee `buscar_persona` sí se guarda en Supabase cuando `REINET_GUARDAR_FUERA=1`, y su `aviso` lo dice; la segunda búsqueda de la misma persona sale de ahí (`modo: stored…`) salvo `refrescar: true`.
