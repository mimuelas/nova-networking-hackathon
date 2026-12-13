# ReiNet: cómo queda el producto y qué falta por construir

Acordado con Miguel el 13/12/2026 de madrugada, en la sesión del chat del agente. Es el plan para las sesiones que terminen la implementación. Entrega: domingo 13/12 a las 15:30. La demo la monta Miguel a mano sobre la app: aquí se trata de que **la app funcione de verdad con cualquier persona**.

## El norte

ReiNet no es otra red social: es tu agente sobre las redes que ya usas. Te dice a quién escribir hoy y por qué, con la fuente de cada dato; habla con los agentes de los demás por ti; y al final habláis vosotros, por vuestro canal de siempre. **ReiNet no tiene mensajería entre personas** y el agente **nunca envía nada solo**.

## El recorrido, de principio a fin

1. **Entras y te identificas.** Escribes tu nombre, eliges cuál de los perfiles públicos que coinciden eres (o pegas tu LinkedIn) y la app te lee en vivo y te guarda. Hay un solo tipo de perfil para todos: «jurado», «equipo» o «participante» no son categorías del producto, solo dicen de dónde salió cada dato.
2. **Dices qué buscas y cómo quieres que te contacten.** Lo que buscas ya está en el onboarding. Lo nuevo: tu **canal preferido** (LinkedIn, correo, teléfono o WhatsApp) con su dato.
3. **Tu agente busca.** Candidatos entre quien ya está en ReiNet y gente de fuera (Nova Recruiter y los scrapers de búsqueda web).
4. **Embudo de agentes.** Tu agente habla con muchos agentes a la vez y va descartando hasta dejar unos pocos finalistas (ver «Embudo»).
5. **Finalistas, uno a uno.** Te salen como tarjetas para deslizar: quién es, su trayectoria, por qué ha sido elegido, qué le interesaría y cómo acercarte. Pasas o haces match.
6. **Match.** Si la otra persona es usuaria, su agente le avisa por su herramienta («X quiere hablar contigo por esto, ¿aceptas?»); si acepta, recibes el botón directo a su canal preferido. Si no es usuaria, recibes lo que tiene público, se dice que aún no está en ReiNet y se le puede invitar a reclamar su agente.
7. **No vuelves a abrir la app salvo para cambiar de rumbo.** Novedades, solicitudes y respuestas te llegan a tu herramienta (Telegram hoy; Grok Bot por MCP; WhatsApp más adelante) con un enlace a la pantalla exacta. El chat de la app es ese mismo agente dentro de la aplicación: informa, explica y te lleva al sitio.

Dos cosas distintas que no hay que mezclar: **el canal por el que te contactan** (perfil: LinkedIn, correo, teléfono, WhatsApp) y **la herramienta por la que te avisa tu agente** (Configuración › Herramientas: Telegram, Grok Bot…). Las herramientas son un extra opcional.

## Decisiones de Miguel (13/12)

- **Fuera el dataset de la app.** Las 200 personas simuladas sirvieron para entender el problema; los ejemplos tienen que ser con datos reales. Se quitan de la vista: tarjetas, perfiles para entrar, modo empresa y herramientas del agente que tiran de él. En el pitch quedan sus cifras (el criterio del jurado «uso real del dataset» está en `docs/informe.md`, sección 0).
- **Tiene que funcionar con muy pocos usuarios.** Propuesta de Claude, pendiente del visto bueno de Miguel: la oferta no depende de cuántos usuarios haya, porque sale de la web pública y de Nova Recruiter. A quien se encuentra fuera se le crea en el momento un **agente provisional** con sus datos públicos, marcado «aún no está en ReiNet»; los usuarios registrados van primero y con más peso, porque su agente sí conoce lo que quieren y pueden aceptar de verdad.
- **Buscarte por nombre no puede devolver a otra persona.** Se arregla (elegir entre los perfiles que coinciden o pegar el LinkedIn) o se quita. En marcha en la sesión `hackathon · búsqueda por nombre`.
- **Herramientas**: se quedan las que hay; no se añaden más por ahora.
- **Demo**: la prepara Miguel. No se construye nada solo para la demo.

## Embudo (propuesta, pendiente del visto bueno de Miguel)

Hoy la ronda consulta hasta 8 agentes a la vez (6 en 3,5 s, medido en producción). Lo que se quiere es un embudo que se vea:

1. **Filtro del motor, sin modelo**: de todos los candidatos (usuarios, sala y los que devuelvan Nova Recruiter y la búsqueda web) se queda con los 20-30 mejores por las reglas que ya tiene. Rápido y gratis.
2. **Ronda de agentes** con esos 20-30 en paralelo, usando lo que ya se sabe de cada uno (para los de fuera, el resultado de la búsqueda, sin leer su perfil entero). Cada agente contesta sí, quizá o no, con su motivo.
3. **Lectura a fondo solo de los finalistas** (los 5 mejores «sí»): ahí sí se lee el perfil completo de quien venga de fuera (6-9 s cada uno, en paralelo).
4. **Tarjetas de finalistas** para deslizar, con el recuento a la vista: «24 agentes consultados · 19 descartados · 5 finalistas», y el motivo de cada descarte al alcance.

Así el coste y la espera crecen con los finalistas, no con todos los candidatos.

## Lectura del perfil en dos tiempos (propuesta)

Hoy, al identificarte, se lee tu LinkedIn (perfil y publicaciones, por Apify) y se buscan menciones tuyas en la web (GitHub, X, YouTube, artículos, Crunchbase, Instagram), pero esas páginas no se abren. Propuesta: una primera lectura rápida para entrar (como ahora) y una segunda en segundo plano que abre las mejores menciones (GitHub, web personal, charlas, prensa) y busca a la persona en Nova Recruiter; cuando termina, tu agente te avisa de lo que ha añadido. Cada dato, con su fuente.

## Estado a 13/12, 01:00

Hecho y publicado en https://reinet-blond.vercel.app:
- Lectura en vivo de cualquiera y guardado en Supabase; flujo completo de la app para esa persona.
- Chat con tu agente (`api/chat.js`, `api/_agent.js`, `prototypes/app/chat.js`): herramientas del motor, borradores que nunca se envían solos, consulta al agente de una persona y **ronda de hasta 8 agentes en paralelo** con tarjeta en directo.
- Gmail real (buscar en tu correo, guardar borradores), bot de Telegram @ReiNeters_bot (contesta cuando le escribes; sin probar con un Telegram real) y ReiNet como servidor MCP para Grok Bot, Claude o ChatGPT (sin probar dentro de Grok Bot).

En marcha: elegir tu perfil al buscarte por nombre.

## Lo que falta, por piezas

Cada pieza se puede publicar sola. Orden propuesto:

1. **Quitar el dataset de la app.** `prototypes/app/build_data.py` y `data.js` (personas R…, modo empresa), barajas de `reinet/motor/vivo.py` que caen al dataset, y en el agente las herramientas `reactivar`, `conocer`, `rutas`, `buscar_perfiles` (`api/_gen_engine_tools.py`, texto del sistema de `api/_agent.js`, `api/mcp.js`). Qué queda en cada baraja cuando no hay dataset hay que decidirlo al hacerlo.
2. **Canal preferido y botones de contacto.** Campo en el perfil y en el onboarding; columna en `accounts` (Supabase). Botones: correo (`mailto:` con asunto y texto ya escritos), WhatsApp (`https://wa.me/<número>?text=…`), teléfono (`tel:`), LinkedIn (abre el perfil; no admite texto puesto). De quien no es usuario, lo público, dicho como tal.
3. **Embudo y finalistas para deslizar.** Ampliar `ronda_de_agentes` (más candidatos, de fuera también, lectura a fondo solo de finalistas) y llevar los finalistas a un mazo de tarjetas con match o pasar (la app ya tiene el mazo deslizable del primer paso).
4. **Match con doble sí.** Tabla de solicitudes en Supabase, aviso al otro por Telegram con «acepto / ahora no», entrada «Solicitudes» en la app y, al aceptar, los botones del canal preferido. Para quien no es usuario: enlace de invitación a reclamar su agente.
5. **Avisos por su cuenta.** Que el agente escriba por Telegram cuando hay algo nuevo (un match, una respuesta, un finalista nuevo), con enlace a la pantalla. En el plan gratuito de Vercel solo hay una tarea programada al día: los avisos de match y respuesta salen en el momento, desde la propia acción.
6. **Lectura del perfil en dos tiempos.**
7. **Roadmap hacia tu objetivo**: el agente propone un plan de 3-4 pasos y lo actualiza. Lo último: es lo que menos se ve.

Fuera de alcance antes de la entrega: WhatsApp como herramienta de avisos (alta con Meta), enviar por LinkedIn, crear reuniones en Google Calendar, aplicar automáticamente a ofertas.

## Avisos para quien lo implemente

- Varias sesiones trabajan en la misma carpeta a la vez: `git fetch && git status -sb` antes de commitear, `git add` archivo a archivo, y no tocar archivos con cambios sin commitear de otra sesión.
- `npx vercel dev` no arranca en la torre: `npm run dev:local` (puerto 4173; los cambios en `api/_*.js` piden reiniciarlo). Producción: `npm run deploy`, mirando antes que el árbol esté limpio.
- Los representantes de la ronda no ven correos personales (un representante recomendó escribir al correo privado de un participante).
- Al conectar Gmail, Google enseña «no ha verificado esta aplicación» y hay que marcar las dos casillas; tope de 100 usuarios.
- Claves en Bitwarden: `env/ANTHROPIC_API_KEY`, `env/REINET_TELEGRAM_BOT_TOKEN`, `env/REINET_TELEGRAM_WEBHOOK_SECRET`, `env/REINET_SUPABASE_*`.
