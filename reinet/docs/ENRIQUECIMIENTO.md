# Enriquecimiento: el Apollo del solopreneur

**El pitch en una frase:** escribes tu nombre y ReiNet te enseña lo que hay público de ti y a quién te conviene hablar, con el motivo y la fuente de cada dato.

Al jurado le encendió una palabra: **scraping**. Lo que vendemos es el resultado: **enriquecimiento completo y personalizado para una sola persona**. Apollo lo hace para equipos de ventas. Nosotros lo hacemos para el emprendedor que va solo.

## Qué hay en la demo (hecho, no promesa)

- **47 personas del hackathon precargadas** (43 participantes y 4 jurados), sacadas de la lista de BuilderBase que Miguel subió al repo (`analisis/sala/`).
- **Búsqueda abierta por persona:** su bio, su web, su GitHub y lo que la prensa publica de su trabajo, leído con Firecrawl (búsqueda y lectura de páginas). Total: **152 hechos con fuente**, 17 personas con datos fuera de su bio, 41 con «ofrece» y 26 con «busca».
- **Cada persona entra por su nombre** (portada → «¿Estás en el hackathon?») y ve cuatro líneas:
  - **Tu ficha:** lo público de ti, con un enlace a la fuente de cada dato;
  - **En la sala:** 8 personas con su % de encaje y el motivo (lo que buscas cruzado con lo que ofrecen, roles que se complementan, sector);
  - **Jurado:** qué le importa a cada jurado;
  - **Eventos:** eventos reales de Luma.
- **Primer mensaje redactado** para cada recomendación. Lo envía la persona, nunca el agente.
- Código: `data/sala/enriquecida.json`, `motor/sala.py`, en `scripts/build.py` el bloque «Modo sala», y 7 tests nuevos (41 en total).

## Límites que nos ponemos (y que contamos)

- Solo datos **profesionales y publicados por la propia persona o sobre su trabajo**. La ciudad sí; la dirección exacta, nunca. Nada de email personal ni teléfono.
- **LinkedIn, solo para la sala y a ritmo humano:** por decisión de Alex (12-dic), se leyeron los 46 perfiles de la sala uno a uno con la sesión propia del navegador. Los participantes dieron el visto bueno al reto. A escala no vale: los términos de LinkedIn no permiten la lectura automática (ver el riesgo de Proxycurl en `FUENTES_ENRIQUECIMIENTO.md`). La foto sale primero de BuilderBase (44 de 47); solo 5 son capturas de LinkedIn.
- **Sin proxies ni saltarse logins.** En producción hablaríamos de Apify, Bright Data y similares, siempre con fuentes públicas y respetando sus términos.
- Si la identidad no está clara, **no se pone**. Ejemplo: quitamos 2 GitHub dudosos. Mejor nada que inventar.
- 5 perfiles casi vacíos no reciben recomendaciones. En su lugar, la app les dice qué completar en BuilderBase.

## Qué aportan las plataformas que ya pagas (por su MCP)

| Fuente | Qué devuelve | Cómo lo vimos |
|---|---|---|
| **Shakers** (MCP) | Rol principal, nivel de uso de IA, visión y forma de trabajar, tarifa, y los proyectos abiertos que te encajan con su % de match (181 en la cuenta probada) | `get_profile` y `find_projects`, solo lectura |
| **Nova** (recruiter) | Búsqueda en lenguaje natural que se convierte en criterios (`/me/searches/prompt/parse`), un agente por búsqueda, shortlists, campañas e importación de LinkedIn. El email y el teléfono se revelan por créditos | Mapa de rutas del HAR de staging (solo rutas; ni cabeceras ni tokens) |
| **ReiNet** | Junta las dos anteriores con la web abierta y la sala, y devuelve **a quién escribir hoy y por qué** | Esta demo |

Nova vende datos de contacto al reclutador. ReiNet le da al profesional sus propios datos y a quién conocer. No competimos: leemos de los dos.

## Lo que sacamos de la charla de Karumi (12-dic)

Fuente: `docs/charlas/2026-12-12-karumi-agent-to-agent/` en main.

- **Los agentes ya navegan por la gente.** Karumi deja que cualquier agente abra sesión con su producto, sin humano por medio. Encaja con nuestro lema: MCP habla con MCP y, al final, humano con humano.
- **Su MVP lo movía Tony a mano por detrás**, y llegaron a 30.000 sesiones en un mes. El nuestro es igual de honesto: los datos están precargados y el motor es determinista.
- **«Unless companies are one person, we are still alive»** (Tony, Karumi). Nuestro usuario es justo esa persona sola. Es nuestro hueco.
- **Coste:** la conversación entre agentes pedirá modelos baratos. El motor de ReiNet no gasta tokens para decidir a quién recomendar; Claude solo redacta el mensaje.
