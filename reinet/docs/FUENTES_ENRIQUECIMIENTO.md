# Fuentes de enriquecimiento: qué usamos, qué miramos y qué se nos quedó fuera (12-dic)

Inventario para ser el mejor enriquecimiento de perfiles para founders. Cada fila dice de dónde sale:
- **usado**: está en la demo;
- **analizado**: lo vimos en esta sesión (MCP, HAR o documentación), pero no está en la demo;
- **catálogo**: existe como proveedor en el catálogo Alexandria de Firecrawl (lo leímos el 12-dic), sin probar;
- **no comprobado**: lo conocemos, pero no lo hemos verificado hoy.

Ojo con el nombre: **FullEnrich** es una empresa real que hace justo «full enrichment» en cascada (pregunta a varios proveedores hasta que uno acierta). Si el jurado dijo «fullenrichment», puede que pensara en ella. Es competidor y a la vez posible proveedor.

## 1. Lo que ya usamos o analizamos

| Fuente | Qué da | Estado | Nota |
|---|---|---|---|
| BuilderBase | la lista de la sala y la bio que escribe cada uno | usado | la semilla de las 47 personas |
| Firecrawl (búsqueda y lectura) | web propia, prensa y páginas de empresa | usado | de aquí salen los 152 datos con su fuente |
| GitHub (perfil público) | repos, bio, empresa, ciudad | usado | sin emails: la política de GitHub prohíbe venderlos. Quitamos 2 GitHub dudosos |
| Luma (Alexandria `luma-com`) | eventos de Madrid | usado | pestaña Eventos |
| Shakers (MCP) | rol, nivel de IA, tarifa y proyectos con su % de match | analizado | solo lectura con la cuenta de Alex: 181 proyectos |
| Nova (MCP) | ficha de empresa (tamaño, ronda, año) de 15 personas de la sala y una búsqueda con una frase (500 perfiles) | usado | solo lectura, 300 créditos antes y después. Descartadas 3 empresas cuya identidad no cuadraba (Karumi, Nova Talent, Rebotica). Datos en `data/nova/` |
| Unipile (dentro de Nova) | LinkedIn y correo con la sesión del propio usuario | analizado | lo usa Nova; nosotros no |
| ContactOut (dentro de Nova) | email y teléfono | analizado | es el motor de contacto de Nova |
| Apify, Bright Data, OSINT | scraping a escala | mencionado | en ENRIQUECIMIENTO.md como opción de producción; no probado |
| Apollo | personas, empresas y email de trabajo | catálogo | el plugin está instalado pero sin autorizar. Es la comparación del pitch |

## 2. Lo que no habíamos tenido en cuenta

Todo esto está en el catálogo Alexandria salvo lo marcado como «no comprobado». Se llama con la misma cuenta de Firecrawl que ya usamos.

**Resolver quién es quién**, que es lo difícil:
- **People Data Labs**: resuelve la identidad de una persona a partir de un nombre, un email, un perfil o un dominio. Es la pieza que nos falta para no depender de quitar a mano los GitHub dudosos.
- **Crustdata**: identifica empresas gratis y busca personas y ofertas.
- **EnrichLayer**: perfil de persona y empresa desde un dominio o un rol.

**El «por qué ahora»**, que es nuestra diferencia:
- **Aviato**: historial de rondas, inversores de cada empresa y cartera de cada inversor. **Llenaría la pestaña «Inversión»**, que hoy sale vacía porque nadie en la sala publica que invierte.
- **PredictLeads**: contrataciones, tecnologías y noticias clasificadas de una empresa.
- **TheirStack** y **Sumble**: ofertas de empleo y stack técnico. Sirven para saber quién está contratando.
- **Y Combinator**: directorio con founders y fase de cada startup.
- **Wellfound**: startups que están contratando.
- **Hacker News**: perfiles y los hilos mensuales de «Who is hiring».
- **X**: investigación de perfiles y posts públicos, con fuente.
- **Particle**: podcasts transcritos y quién sale en cada uno. Sirve para saber de qué habla alguien.
- **North Data**: registros mercantiles europeos con administradores.
- **BORME y Dealroom** (no comprobado): registro mercantil español y base de startups europea. Para un founder en España son las dos más útiles, y no están en el catálogo.

**Contacto**, solo cuando el usuario decide escribir:
- **FullEnrich**, **Dropcontact**, **Hunter**, **Prospeo**, **Findymail**, **Icypeas**, **Wiza** y **RocketReach**: email de trabajo verificado y, algunos, teléfono.
- **MillionVerifier**, **BounceBan** y **Enrow**: verificar que el email existe antes de enviar.

**Para organizadores de eventos**, nuestra tercera línea de negocio:
- El catálogo ya trae una receta, «Event and webinar attendee enrichment»: enriquecer a los asistentes de un evento y su empresa y puntuar el encaje. Es lo que hace la demo con la sala.

## 3. Lo que no tocamos, y por qué

- **Scrapear LinkedIn** (HarvestAPI, ScrapeCreators, la lectura en vivo de Fiber AI). LinkedIn demandó a Nubela, la empresa detrás de Proxycurl, en enero de 2025. Proxycurl cerró el 4 de julio de 2025, según su propio blog (nubela.co/blog/goodbye-proxycurl). En octubre de 2025, LinkedIn demandó también a ProAPIs, según Unipile. Un producto que depende de eso puede desaparecer de un día para otro. Nosotros enseñamos el enlace que publica cada uno; si hace falta más, que lo traiga el usuario con su propia sesión, como hace Nova con Unipile.
- **Email personal y teléfono por defecto.** Se piden solo si el usuario decide escribir, y solo el de trabajo.
- **«Análisis de personalidad» de un perfil** (lo ofrece AI Ark). Perfilar así a alguien que no lo ha pedido es justo lo que el RGPD castiga, y además da mala imagen.

## 4. La arquitectura que proponemos: cascada de barato a caro

1. **Lo que ya es tuyo, gratis:** tu lista (CSV, Luma, BuilderBase), tus MCP (Shakers, Nova), la web, GitHub, YC y HN.
2. **Identidad:** People Data Labs o Crustdata confirman quién es cada uno. Si no hay confianza, el dato no se pone.
3. **El porqué ahora:** Aviato, PredictLeads, TheirStack y la prensa vía Firecrawl, solo para las personas que pasan el filtro de encaje.
4. **El contacto:** FullEnrich o Dropcontact, o los créditos de Nova, solo cuando el usuario pulsa «Preparar mensaje».
5. **La verificación:** MillionVerifier antes de enviar.

El encaje lo sigue decidiendo nuestro código, sin tokens. Claude solo redacta. Cada capa se paga únicamente por las personas que llegan a ella.
