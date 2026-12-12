# Hechos del reto (leídos de las fuentes oficiales, 11-dic-2026)

Fuentes: `Nova_Hackathon_The_Challenge.pdf` (10 páginas), `kit_hackathon_networking/LEEME.md` y BuilderBase (Overview, Brief, Hand in, Resources, My team), revisado en Chrome el 11-dic por la noche.

## El reto
- **Claude Community × Nova — «Reinventing Networking in the AI era».** Organiza Pitchless en BuilderBase.
- Enunciado: *Build AI solutions that help people connect professionally.*
- Áreas sugeridas (valoran la variedad y la creatividad): 1) LinkedIn está roto: redes sociales con IA · 2) nuevos tipos de eventos con IA · 3) nuevos tipos de comunidades · 4) agentes que conectan, asesoran o gestionan · 5) mentoría · 6) redes dentro de empresas · 7) otras formas de encontrar trabajo (becarios, *blue collar*) · 8) idea propia.
- Las seis frases del PDF que marcan el tono:
  - «En arquitectura no hay ofertas, hay "conocer a alguien"» (arquitecta, Sevilla).
  - «Escribo mensajes de LinkedIn trabajados y nadie contesta» (PM, Barcelona).
  - «En casa tenía una red de 15 años; aquí nadie sabe quién soy» (UX/UI, Málaga).
  - «No sé qué decir ni a quién escribir sin ser un pesado» (ingeniero de procesos, Vigo).
  - «En los meetups siempre es la misma gente hablando entre sí» (account executive, Madrid).
  - «Cambiar de trabajo sin que se entere mi empresa» (ingeniero de energía solar, Zaragoza).

## Datos
- 200 personas × 26 preguntas · 788 etapas de historial · 655 empresas ficticias · 415 relaciones (quién conoce a quién, cercanía y si se atreverían a pedirse ayuda).
- Perfiles reales anonimizados de profesionales en España; las respuestas están simuladas a partir de su trayectoria y de los problemas que Nova ve en sus miembros.
- 80 personas aceptan entrevista (P19 = Sí): se las «entrevista» con Claude usando `prompt_entrevista.txt`. Es una hipótesis, no una prueba.
- Regla del kit: cada cifra con su base («80 de 200»); con menos de 20 casos, contar casos.

## Nova Recruiter (la «API de Nova»)
- Plataforma de sourcing con IA de Nova: buscador sobre más de 800 millones de perfiles públicos. Tiene un **MCP** con el que Claude busca candidatos y arma listas desde la conversación.
- Acceso (staging, Stripe en modo test, sin cobro real): cuenta en `recruiter-staging.novatalent.com/login` → Settings › MCP → plan Growth → tarjeta de test de Stripe → copiar la MCP Server URL → añadirla a Claude como conector personalizado → iniciar sesión → «Allow».
- **Lo tiene que hacer una persona del equipo** (cuenta y pago de test en un servicio de terceros): son 5 minutos.

### Qué hace el MCP (leído en novarecruiter.ai/solutions/mcp y novarecruiter.ai, 11-dic)
- Herramientas: `search_create` (búsqueda en lenguaje natural: rol, ubicación, seniority, skills), `search_results` (resultados con **Talent Score** y **Match Score**), `agent_search_criteria`, `search_list`, `shortlist_create`, `shortlist_add_profiles`, `shortlist_profiles`, `campaign_create`, `campaign_preview_message`, `campaign_launch`, `campaign_pause_resume`, `conversation_list`, `conversation_messages` y `conversation_send_message`. Ningún mensaje sale sin aprobarlo.
- **Talent Score**: señal propia de calidad «por mérito», construida con más de 150.000 evaluaciones de su red de recruiters. **Match Score**: encaje con una búsqueda concreta.
- Además de los 800M de perfiles públicos están los **más de 25.000 candidatos preevaluados de la red de Nova**.
- La difusión va en secuencias de cuatro canales (email, LinkedIn, red Nova…) y dicen que multiplica por 2-3 las respuestas.
- Precios públicos: Free 0 € (sin MCP), Starter 49 €/mes, Growth 199 €/mes y Enterprise a medida. 1 crédito = 1 candidato contactado o exportado.
- Clientes que enseñan: BCG, Leroy Merlin, El Corte Inglés, L'Oréal, Indra, Fever, Bit2Me… **Pablo Omenaca, cofundador de Karumi (YC F25), aparece como cliente**: Karumi, la empresa de un jurado, usa Nova Recruiter.
- Empresa: Nova Talent (NGlobal Holding AB, Estocolmo), red profesional de talento «top». Nova Recruiter es su producto de pago para el lado de quien contrata.
- **Lectura para el equipo**: la API es del lado de **quien contrata** (buscar y contactar personas). El dataset es del lado de **la persona que hace networking**. El hueco está en unir los dos: usar el buscador de Nova para encontrar a la persona adecuada dentro de una empresa objetivo, y el grafo de relaciones del dataset para llegar a ella por una intro cálida en vez de en frío.

## Cómo se puntúa (BuilderBase › Hand in: tres criterios puntuados de 1 a 5)
| Peso | Criterio | Texto literal resumido |
|---|---|---|
| **50 %** | MVP | Funciona en vivo. Profundidad técnica, buen uso de Claude y **uso real del dataset y de la API de Nova** |
| 25 % | Negocio | Problema y usuario claros, quién paga y por qué, por qué ahora |
| 25 % | Pitch | Historia clara, **demo en vivo (no el vídeo de reserva)** y dentro de tiempo |

## Qué se entrega (cierra el domingo 13 a las 15:30 GMT+1)
1. **Repo de código**: público o compartido con el jurado, con un README con los pasos para arrancarlo.
2. **Deck en PDF de 5 slides como máximo**: problema, usuario, producto, negocio y siguientes pasos.
3. **Vídeo de 1 minuto** del producto funcionando (YouTube, Loom o Drive, visible para cualquiera con el enlace), por si falla la demo.
4. **«Cómo lo construisteis con Claude Code»** (opcional): es gratis y alimenta el «buen uso de Claude» del 50 %. Se rellena.
- **Para entregar hace falta un equipo de 2 a 4 personas en BuilderBase.** A día de hoy no estás en ninguno: créalo («Create a team») y que se unan los demás.

## Formato de la demo
5 minutos de demo + 3 de preguntas, desde las 15:30 del domingo. Deliberación a las 18:00, premios a las 18:30.

## Premios
1.º 1.000 € · 2.º 500 € · 3.º un año de membresía de Nova.

## Jurado (PDF)
Javier Vadillo (Karumi), Ramón (Nova), Eduardo (Claude Community Madrid) y Cristian (Nova). Dos de cuatro son de Nova: que el producto encaje con su negocio cuenta.

## Calendario (Nova House, C/ de Aranjuez, Madrid)
- **Vie 11**: 18:00 puertas · 19:00 brief de Claude y créditos · 19:15 presentación del reto · 19:45 equipos y arranque · 23:00 cierra la oficina.
- **Sáb 12**: 9:00 puertas · **12:00 charla de Karumi** · 13:30 paella · **15:30 charla de Cristian** · 22:00 cierra.
- **Dom 13**: 9:00 puertas · **12:00 charla de Eduardo** · **15:30 fin del build y entrega** · 15:30 demos · 18:00 deliberación · 18:30 premios.
- Créditos de la API de Claude: en BuilderBase › Resources (PDF «Claude API Credits»).

## Competencia
11 equipos y 42 personas inscritas en BuilderBase. La plataforma solo enseña los nombres de los equipos y sus miembros, no las ideas.
