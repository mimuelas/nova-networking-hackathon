# Cómo funciona ReiNet, aterrizado (12-dic)

Propuesta de valor: **ReiNet te da la ficha completa de cualquier profesional: qué hace, qué busca, qué ofrece y qué escribirle. Cada dato con su fuente.** Para founders que contratan, venden y buscan socio sin tener equipo.

Este documento responde a cuatro preguntas: cómo entra un usuario, qué es el núcleo, qué APIs usamos y cómo encontramos a las personas.

## 1. Cómo entra un usuario: como en Shakers

Shakers ya lo hace así y lo probamos hoy con la cuenta de Alex:
- instalas el MCP con un comando (`npx shakers-cli mcp install`) o pegando una URL en Claude;
- **el onboarding es una conversación dentro de tu Claude**: una entrevista de 14 turnos que rellena el perfil;
- dentro de Shakers hay además un agente propio (Alma) con el que hablas.

ReiNet, igual:

1. **Conectas el MCP** en tu Claude o ChatGPT con una URL. No hace falta crear cuenta antes: la cuenta nace en la primera llamada.
2. **Onboarding en 4 preguntas**, que hace el propio MCP:
   - qué haces;
   - qué ofreces;
   - para qué buscas gente (contratar, vender, socio o inversión);
   - qué fuentes conectas: Shakers, Nova, Gmail, Calendar, Luma o el CSV de contactos de LinkedIn.

   De ahí sale **tu ficha**, que es lo mismo que ReiNet hará con los demás.
3. **Le pides lo que necesites:** «enriquéceme esta lista», «a quién escribo para encontrar CTO», «quién va al evento del jueves».
4. **La web es el escaparate:** un enlace mágico o un QR abre tu ficha y las tarjetas en el móvil. Es lo que enseñamos en la demo.

Sobre si puede hablar con nuestro agente: sí, como Alma en Shakers. Más adelante, agente con agente (lo que contó Karumi): tu agente se presenta de forma declarada al agente de la otra persona. Para el domingo no hace falta. Basta con el MCP y la web.

## 2. El núcleo: un MCP con nodos

```
          tu Claude / ChatGPT / la web
                     │  (MCP)
             ┌───────▼────────┐
             │  NÚCLEO ReiNet  │  herramientas: mi_ficha · enriquecer · a_quien_escribir
             │                 │                eventos · preparar_mensaje
             └──┬─────┬─────┬──┘
   ENTRADAS     │     │     │     ENRIQUECIMIENTO          DECISIÓN
   (lo tuyo)    │     │     │     (lo público)             (nuestro)
   Shakers MCP ─┘     │     └──── Firecrawl + Alexandria ── motor determinista (encaje, tests)
   Nova MCP           │           (cascada de proveedores)  Claude solo redacta
   Conector propio: Gmail │
   Calendar, Notion ──┘
   Luma · CSV LinkedIn
```

- **Entradas, lo que ya es tuyo, con tu permiso:**
  - Shakers y Nova por su MCP;
  - Gmail, Calendar o Notion con conectores propios: OAuth directo con cada app y solo lectura, el mismo patrón que Composio pero sin depender de él;
  - el CSV de contactos que LinkedIn te deja descargar. Son tus datos, así que no hay que scrapear.
- **Enriquecimiento, lo público:** una sola puerta, Firecrawl. Lee webs y además da acceso al catálogo Alexandria: más de 60 proveedores de personas con la misma clave (People Data Labs, Crustdata, Aviato, FullEnrich, Dropcontact…). El detalle está en FUENTES_ENRIQUECIMIENTO.md.
- **Decisión:** nuestro motor, el de `motor/sala.py`. Es determinista, tiene tests y no gasta tokens. Claude solo escribe el mensaje.

El MCP ya existe (`motor/mcp_server.py`, con `feed`, `eventos`, `preparar_mensaje` y `buscar_perfiles`). Faltan `enriquecer` y `a_quien_escribir` con objetivo.

## 3. Qué APIs y por qué

| Pieza | Elección | Por qué | Descartado |
|---|---|---|---|
| Leer webs y buscar | **Firecrawl** | ya lo usamos; búsqueda, lectura y 60+ proveedores con una clave | Tavily y Exa hacen lo mismo y no aportan nada si ya tenemos Firecrawl |
| Identidad | **People Data Labs** o **Crustdata** (vía Alexandria) | confirman que esa persona es quien creemos | — |
| Señales de «por qué ahora» | **Aviato** (rondas e inversores), **PredictLeads** y **TheirStack** (quién contrata) | dan el motivo para escribir hoy | — |
| Contacto | **FullEnrich** o **Dropcontact**, o los créditos de Nova | solo cuando el usuario decide escribir | — |
| Apps del usuario | **Conectores propios** | OAuth directo con Gmail, Calendar y Notion, solo lectura; se clona el patrón de Composio, no se usa | **Windsor.ai**: conecta datos de marketing y anuncios; no es lo nuestro |
| Scraping a escala | ninguno por ahora | **Bright Data** y **Apify** solo si una fuente pública no tiene API | scrapear LinkedIn: Proxycurl cerró en julio de 2025 tras la demanda de LinkedIn |

La regla: **una clave (Firecrawl) y una cascada.** Cuantos menos contratos con proveedores, antes llegamos.

## 4. Ingeniería inversa de los mejores

| Quién | Qué hace bien | Qué copiamos |
|---|---|---|
| **Clay** | cascada: pregunta a varios proveedores por campo hasta acertar y guarda de dónde sale cada dato. Tiene un agente que investiga cada fila en la web | nuestro motor de conectores, y la fuente en cada dato |
| **Apollo** | base propia enorme y filtros de búsqueda | lo contrario: no montamos base. Traes tu lista o tu pregunta y enriquecemos al momento |
| **Unify** | señales de intención (cambia de trabajo, levanta ronda) y solo escribe a quien ya mostró interés | el «por qué ahora» de cada tarjeta y el mensaje cálido |
| **Nova** | escribes en lenguaje natural y lo convierte en criterios; un agente por búsqueda; LinkedIn con la sesión del usuario (Unipile) | buscar con una frase («CTO con IA en Madrid que quiera socio») |
| **Shakers** | primero agentes: MCP, onboarding conversacional y % de match | la entrada y el onboarding (punto 1) |
| **Claydar** | reconoce quién visita la web y le enseña algo hecho para él | el QR: aquí la persona se identifica porque quiere, no la rastreamos |

## 5. Cómo da con esos perfiles

Por orden de prioridad, de lo más limpio a lo más caro:

1. **Listas que ya tienes:** asistentes de un evento (si eres el organizador, Luma te los da), tu CSV de LinkedIn, tus contactos de Gmail y Calendar, una shortlist de Nova. Es el caso de la demo: la lista de la sala.
2. **Una frase:** «busco CTO con IA en Madrid». El núcleo la convierte en filtros, como hace Nova, y busca en People Data Labs y Crustdata, en el directorio de YC, en GitHub por ciudad y lenguaje, y en los hilos de «Who is hiring» de Hacker News.
3. **Donde se juntan:** ponentes y organizadores de eventos de Luma, invitados de podcasts (Particle) y quien firma en prensa.
4. **Tu red a dos saltos:** quién de tus contactos conoce a quien buscas. Es lo que el dataset de Nova ya permite medir.

Después, cada perfil pasa por la cascada: primero identidad, luego señales y, solo si el usuario quiere escribir, el contacto.

## 6. Capas extra: eventos y lugares

- **Eventos (sí, ya está en la demo):** la pregunta es «dónde coincidir con esa persona esta semana». Luma ya funciona. Eventbrite y Meetup están sin comprobar.
- **Lugares (después):** coworkings y sitios donde se juntan founders, con Google Maps vía Firecrawl. Solo como contexto del evento: nunca dónde está una persona.

Las dos son capas de la ficha, no producto aparte. El pitch sigue siendo la ficha.

## 7. Riesgos que hay que llevar resueltos

- **La rúbrica pide uso real de la API de Nova.** Con el giro a enriquecimiento, Nova tiene que verse en la demo. Propuesta: usar las búsquedas, las shortlists y la trayectoria de Nova Recruiter como fuente de la cascada, solo en lectura y sin gastar créditos.
- **`linkedin_profiles.js` en el repo de Miguel** lee con un Chrome los perfiles de LinkedIn de 47 personas. Va contra las condiciones de LinkedIn y son datos personales sin consentimiento. Para la entrega: fuera del repo y con el historial limpio. En la demo, cada persona entra por el QR y acepta.
- **Ordenar candidatos para un recruiter** es selección de personal: alto riesgo según la ley europea de IA. Por eso el recruiter es canal y no el usuario principal.
- **RGPD:** interés legítimo y avisar a la persona enriquecida. Tiene que estar pensado antes del pitch.
