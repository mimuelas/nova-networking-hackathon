# Los scrapers de Alex, en directo

Medido el 13/12/2026 entre las 00:30 y las 02:30, desde la torre de Miguel y desde la web publicada (https://reinet-blond.vercel.app), con las cuentas gratis nuevas de Firecrawl, Apify y Unipile y cinco personas reales de fuera de la sala (perfiles públicos conocidos del sector tecnológico; sus nombres no se apuntan aquí). Los tiempos salen de la propia respuesta del motor (`fuentes[].ms`, `meta`) y de los scripts de prueba de la sesión; no son cifras de mercado.

## Qué se activa al buscar a una persona cualquiera

Herramienta `buscar_persona` (`reinet/motor/abierto.py`; en la app, «Buscarme en directo fuera de la sala»). Tres fuentes, dos de ellas a la vez:

| Fuente | Qué hace | Proveedor | Tiempo medido |
|---|---|---|---|
| Perfiles públicos con ese nombre | Busca `site:linkedin.com/in "nombre"` y se queda con los que llevan ese nombre | Firecrawl (búsqueda) | 1,7 a 3,3 s desde la torre; 0,8 s desde Vercel |
| LinkedIn y publicaciones | Titular, ciudad, experiencia, estudios, foto y las 8 últimas publicaciones, por el perfil público | Apify (`harvestapi~linkedin-profile-scraper` y `harvestapi~linkedin-profile-posts`), dentro de la cascada de `enriquecer.py` | 4,3 a 6,2 s |
| Menciones en la web | Páginas que nombran a la persona (GitHub, charlas, prensa, Wikipedia) | Firecrawl (búsqueda) | 2,1 a 5,0 s desde la torre; 0,2 s desde Vercel |

**Total de la ficha: 6,5 a 8,5 s** (cinco de cinco personas encontradas, con 4 puestos, hasta 3 estudios, 8 publicaciones y entre 10 y 18 datos con fuente cada una). La segunda vez que se busca a la misma persona sale de Supabase: 0,8 s en local, 1,7 s en producción.

## El resto de herramientas

| Herramienta | Qué devolvió | Tiempo |
|---|---|---|
| `buscar_fuera` (gente que encaja con la ficha y un objetivo) | 5 personas con motivo y enlace en tres de cuatro pruebas; ninguna cuando la ciudad de la ficha era «United States» y el objetivo «socio» | 0,4 a 2,5 s (una vez 8 s) |
| `redactar_mensaje` (Claude escribe el primer mensaje) | Borrador en español de 60 a 90 palabras, con los datos usados y un aviso cuando eran flojos | 12,7 a 16,8 s en producción: unos 5 s de leer el perfil del destinatario y el resto Claude (`claude-sonnet-5-5`). Con el SDK ya cargado, Claude solo tarda 3 s |
| `enriquecer_perfil` (un enlace de LinkedIn) | Perfil completo por Apify | 4,3 a 5,5 s |
| `leer_publicaciones` de LinkedIn | 8 publicaciones y sus temas | 5,5 s |
| `leer_publicaciones` de Instagram | 12 publicaciones y sus temas | 9,1 s |
| `anuncios_marca` (biblioteca de anuncios de Meta) | 3 anuncios activos de una empresa española, 2 de su propia página | 9,2 s |
| `buscar_fuera` con `comprobar_ciudad` | Lee hasta 6 perfiles para comprobar la ciudad | 13,4 s |
| `sala_oportunidades` | Vacantes y proyectos de la foto del 12/12 | menos de 0,1 s, sin red |

## Qué falla o queda flojo

- **Unipile no aporta nada todavía**: la cuenta existe y la clave funciona, pero no hay ningún LinkedIn conectado. La cascada lo intenta, falla en menos de un segundo y sigue con Apify, que da los mismos campos sin usar la cuenta de LinkedIn de nadie.
- **Tocayos**: sin pista, un nombre corriente da hasta 8 perfiles y se elige el primero. La pantalla enseña «¿No eres tú?» con los demás. Con una pista (empresa, ciudad) sale uno.
- **Menciones en la web**: casan solo por nombre. En una de las cinco pruebas, la mitad eran de otra persona con el mismo nombre (un investigador de otro país). Por eso van aparte y marcadas «sin verificar» salvo que nombren también su empresa.
- **El gancho de las publicaciones** (regla de palabras de `social.py`) se equivoca de tema con frecuencia: en dos de cinco etiquetó como «una mudanza o un viaje» o «familia» posts que no iban de eso. Conviene no enseñarlo sin que Claude lo revise.
- **`buscar_fuera` depende de la ficha**: si el titular no nombra un sector que el motor conozca, pide `consulta` (las palabras de la persona). La pantalla ya ofrece ese campo.
- **Memoria entre peticiones**: en Vercel cada función tiene la suya y se pierde al enfriarse; la caché de 30 minutos y el tope de 40 lecturas de LinkedIn de Alex valen dentro de una función viva, no entre todas. Lo que sí persiste es lo guardado en Supabase.
- **El borrador es lo más lento** (13 a 17 s). El modelo rápido (`claude-haiku-5-5`) no acepta los parámetros con los que Alex llama a Claude; se queda en Sonnet. Desde el 13/12 el SDK se carga al arrancar la función para ahorrar la importación en el primer borrador (sin medir en producción).

## Cuánto dura lo gratis

| Proveedor | Plan gratis | Gastado en las pruebas | Lo que da de sí |
|---|---|---|---|
| Firecrawl | 1.000 créditos al mes | 56 créditos en unas 25 búsquedas (2 por búsqueda) | Unas 470 búsquedas: 235 fichas, o menos si además se usa `buscar_fuera` |
| Apify | 5 $ al mes | 0,33 $ (incluye anuncios e Instagram, que son lo caro) | Una ficha cuesta unos 0,02 $ (0,004 $ el perfil y 0,002 $ por publicación): unas 230 fichas |
| Unipile | Prueba gratis | Nada | Sin LinkedIn conectado no lee nada |
| Claude | Créditos del hackathon | Céntimos | Un borrador son unos 1.100 tokens de entrada y 450 de salida |

**Para decidir la precarga**: una ficha nueva tarda 7 u 8 s y una ya guardada, 1 o 2 s. Con lo gratis caben unas 230 personas más. Precargar a quien vaya a salir en la demo quita la espera y el riesgo de que un proveedor falle en directo; la búsqueda en vivo queda para enseñar que es real con alguien del público.
