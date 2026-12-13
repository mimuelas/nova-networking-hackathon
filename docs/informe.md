# Claude Community × Nova Hackathon — «Reinventing Networking»

Madrid, viernes 11/12 18:00 → domingo 13/12 18:30. Informe del 11/12 a las 15:30; secciones 0, 1, 2 y 3 actualizadas a las 19:58 con el kit del reto y BuilderBase (lo confirmado manda sobre lo que se suponía por la mañana); jurado, premios y wifi de la sección 0, a las 20:40.

## 0. Lo confirmado el viernes por la tarde

- **Reto**: «Build AI solutions that help people connect professionally». Abierto: redes sociales con IA («LinkedIn is broken»), eventos nuevos, comunidades, agentes que conectan o aconsejan, mentoría, redes dentro de empresas, otras formas de encontrar trabajo (becarios, oficios) o idea propia. Piden empezar por los problemas reales de la gente y valoran la creatividad.
- **Entrega, domingo 15:30** (en BuilderBase › Hand in; exige equipo de 2 a 4): enlace al repo (público o compartido con el jurado, con README de instalación), deck en PDF de 5 diapositivas como máximo (problema, usuario, producto, negocio, siguientes pasos) y vídeo de 1 minuto del producto funcionando por si falla la demo. Opcional: «How you built it with Claude Code». Confirmado el 13/12 a las 15:04 en el diálogo «Pitch deck» de Hand in (captura de Angels): se sube un PDF de 5 diapositivas como máximo (problema, usuario, producto, negocio, siguientes pasos), se puede reemplazar hasta las 15:30 GMT+1. El deck que se entrega es `docs/pitch/alex/pitch.pdf` (5 páginas: la portada, el logo animado, el badge «Live demo» y el cierre en negro solo salen al presentar).
- **Demo**: 5 minutos + 3 de preguntas, en directo.
- **Criterios** (1 a 5 cada uno): **MVP 50 %** (funciona en directo, profundidad técnica, buen uso de Claude, uso real del dataset y de la API de Nova), **Negocio 25 %** (problema y usuario claros, quién paga y por qué, por qué ahora), **Pitch 25 %** (historia clara, demo en directo y no el vídeo, en tiempo).
- **Jurado**: Javier Vadillo (Karumi), Ramón Rodrigáñez (Nova), Eduardo García Garzón (Claude Community Madrid) y Cristian García Fernández (Nova, el de los datos). En BuilderBase figuran como jueces los otros tres, no Eduardo (`investigacion/builderbase.md`).
- **Premios**: 1.º 1.000 € y membresía Lifetime de Nova, 2.º 500 € y membresía Annual, 3.º un año de membresía de Nova (detalle de BuilderBase, 11/12 20:20).
- **Equipos**: de 2 a 4. A las 19:55 había 11 equipos y 42 personas en BuilderBase, 5 equipos con hueco. **Miguel aún no figura en ninguno.**
- **Créditos**: 100 $ de API de Claude por persona (solo API, no Claude.ai). Solicitados; Anthropic confirmó por correo el primer tramo abonado, y el siguiente se desbloquea al gastar.
- **Kit de datos** (`kit_hackathon_networking.zip`, en BuilderBase › Resources): 200 perfiles reales anonimizados de profesionales en España con respuestas simuladas a 26 preguntas sobre networking, 788 etapas de historial laboral, 655 empresas ficticias y 415 relaciones (quién conoce a quién, cercanía, si se atrevería a pedir ayuda). En Excel, CSV y JSON; en español. 80 personas «aceptan entrevista»: se las entrevista pidiendo a Claude que haga de ellas con su fila (`prompt_entrevista.txt`). Aviso del LEEME: es punto de partida, no validación; las cifras se dan como «80 de 200» y lo que diga una entrevista simulada es hipótesis.
- **Nova Recruiter** (buscador de Nova sobre más de 800 M de perfiles públicos, con MCP para Claude): cuenta en `recruiter-staging.novatalent.com/login` → Settings › MCP → plan Growth → pago en Stripe en modo test con la tarjeta de prueba que da la diapositiva 6 → copiar la URL del servidor MCP y añadirla a Claude como conector. Es entorno de pruebas: no cobra.
- **Dudas**: de datos, Cristian; de lo demás, BuilderBase › Help (organizadores y mentores por mensaje).
- **Wifi**: las claves de las tres redes de la oficina están en el aviso fijado de BuilderBase › Overview.
- Todo lo que dice el panel de BuilderBase, campo a campo: `investigacion/builderbase.md`. Lo comprobado al conectar el MCP de Nova Recruiter: `investigacion/nova-mcp.md`.

## 1. Lo práctico

- **Dónde**: Calle de Aranjuez 2, planta baja, 28039 Madrid (la «Nova House», oficina de Nova Talent). Confirmado por Ramón por correo hoy a las 9:35. [Abrir en Maps](https://www.google.com/maps/search/?api=1&query=Calle+de+Aranjuez+2+28039+Madrid)
- **Metro**: Estrecho (L1) parece el más cercano, a unos 5 min andando (dato de Moovit para el código postal, no para el portal: míralo en Maps).
- **Tu plaza**: Luma dice «Ya tienes plaza» (aprobada el 9/12) y BuilderBase te mandó «You're all set» el 10/12. Entrada de Luma: [Mi entrada](https://luma.com/claude-xmxw) (sesión con muelastenoriomiguel).
- **BuilderBase**: la plataforma del hackathon (la lleva Pitchless, de Geoffrey). Su [página del evento](https://builderbase.com/event/claude-community-nova-hackathon-reinventing-networking) solo se ve con cuenta: entra desde el móvil con tu correo profesional («Email code»). Lo normal es que equipos y entregas vayan por ahí.
- **Contacto**: Ramón Rodrigáñez, +34 682 133 166 (firma de su correo).
- **Llevar**: portátil y cargador (lo único que piden).
- **Comida y bebida**: incluidas todo el finde; ya tienen tus alergias (ninguna).
- **Créditos de Claude**: 100 $ de API por persona, ya solicitados (ver sección 0).
- **Dormir**: allí no. La oficina cierra el viernes a las 23:00 y el sábado a las 22:00.

## 2. Itinerario

Horario de la diapositiva 8 del reto. BuilderBase abre el check-in de sábado y domingo a las 7:00; las puertas, según la diapositiva, a las 9:00. Hay check-in cada día (llevas 1 de 3).

**Viernes 11**
- 18:00 puertas · 18:30 apertura · 19:00 Claude y créditos · 19:15 presentación del reto
- 19:45 se forman los equipos y empieza a contar
- 21:00 cena (pizza) · 23:00 cierra la oficina

**Sábado 12**
- 9:00 puertas y desayuno
- 12:00 charla de Karumi
- 13:30 comida (paella)
- 15:30 charla de Cristian (Nova)
- 20:00 cena (hamburguesas) · 22:00 cierra la oficina

**Domingo 13**
- 9:00 puertas
- 12:00 charla de Eduardo
- 13:00 comida (wraps)
- **15:30 se deja de construir y se entrega**
- 15:30 demos (5 min + 3 de preguntas)
- 18:00 delibera el jurado · 18:30 premios y bebidas

El domingo hay 6 horas y media útiles y con una charla y la comida en medio: el producto tiene que funcionar el sábado por la noche y el domingo es para deck, vídeo y ensayo.

## 3. Formato y normas

Lo confirmado está en la sección 0. De lo que se suponía por la mañana cambia esto: los equipos **no los asignan**, se forman entre los participantes en BuilderBase (2 a 4 personas); el dataset no es solo de perfiles, es una encuesta de problemas de networking con su grafo de relaciones; y la «API de Nova» es el MCP de Nova Recruiter.

- **Gente**: unas 50 plazas, elegidas entre más de 250 solicitudes (correo de Nova del 04/12); 42 personas en BuilderBase a las 19:55.
- Pista de octubre que sigue valiendo: ganó el equipo con la arquitectura más completa y mejor pitch, no el primero del marcador.

## 4. Con quién hablar

**Organización y jurado**
- **[Ramón Rodrigáñez Riesco](https://www.linkedin.com/in/ramonrodriganez/)** — CEO y cofundador de Nova, ex-BCG, profesor en ICAI. **Está en el jurado** y es quien te escribió. Salúdale pronto: ya le suena tu nombre por los correos. El reto es su negocio (una red de talento), así que le importa que la idea sirva a Nova.
- **[Geoffrey Rolin Jacquemyns](https://www.linkedin.com/in/geoffreyrolinjacquemyns/)** — Claude Ambassador en Madrid, EMEA Program Manager en Plug and Play y fundador de Pitchless (comunidad de founders: hackathons, hacker houses, intros a inversores). Monta todos los hackathons de Claude en Madrid: es la puerta al siguiente y a la comunidad.
- **[Eduardo García Garzón, PhD](https://www.linkedin.com/in/eduardogarciagarzon/)** — Head of AI en Shakers (talento freelance) y embajador de Claude Community Madrid en HR Tech. Trabaja en cómo medir lo bien que alguien construye con IA: tu harness y tus métricas de sesiones son justo ese tema.

**Patrocinadores** (los agradecen Ramón y los participantes; si mandan mentores o jurado no está publicado)
- **Karumi (YC F25)** — agente de IA que hace demos de producto 24/7. Cofundador: [Toni López](https://www.linkedin.com/in/tonilopezmr/). Contratan ingenieros.
- **Prosper AI** — agentes de voz para sanidad; Serie A de 30 M$ con a16z en junio; tienen ofertas de AI Engineer en Madrid.

**Del equipo de Nova**
- [Celia Rico Sánchez-Mateos](https://www.linkedin.com/in/celia-rico-sanchez-mateos/) — producto y growth en Nova Recruiter; estuvo en el de octubre y lo contó en LinkedIn.

**Jurado confirmado**: Javier Vadillo (Karumi), Ramón, Eduardo y Cristian (Nova; lleva los datos del reto y da charla el sábado a las 15:30). Dos de cuatro son de Nova: la idea tiene que servirle a Nova.

**Mentores y ponentes**: charlas de Karumi (sábado 12:00), Cristian (sábado 15:30) y Eduardo (domingo 12:00); a los mentores se les escribe desde BuilderBase › Help. En octubre dieron charla Maex Ament e Ignacio Moreno Pubul.

**Participantes que ya lo han anunciado** (hoy, en LinkedIn)
- [Mario Castro](https://www.linkedin.com/in/mario-castro-uc3m/) — estudiante de Ingeniería Industrial en la UC3M; montó Open uc3m, una red social con más de 4.000 usuarios. Sabe de producto social: buen compañero para este reto.
- [Jorge Asenjo](https://www.linkedin.com/in/jorge-asenjo/) — founder, «Claude Certified Architect», arquitectura de agentes; estudia Business Analytics en la UFV. Perfil parecido al tuyo en agentes.
- [Ivan Dmitriev](https://www.linkedin.com/in/ivan-dmitriev-uc3m/) — Derecho, ADE e Informática en la UC3M. Ya ha hablado con Geoffrey y llega con una idea: formar equipos por lo que mueve a cada persona, no por el CV.

**Ganadores de octubre** (por si repiten): [Ángel Martín](https://www.linkedin.com/in/aaangelmartin/) (Causa Prima), [Daniel Suárez Mayorga](https://www.linkedin.com/in/daniel-suarez-mayorga/) y Luca Mininno.

No hay lista pública de asistentes: Luma no la enseña y BuilderBase pide entrar con cuenta.

## 5. Qué pasó en octubre (primera edición)

- Reto «The Bazaar», montado con Causa Prima: cada equipo programaba un agente que negociaba cromos con vendedores con IA y con los agentes de los otros equipos, con marcador en directo.
- Casi 500 solicitudes, 54 personas, 18 equipos, 3 charlas, puestos con doble pantalla.
- Ganó «Cerebro»: segundos en el marcador, primeros tras el pitch. Su regla: «el modelo propone y el código dispone» (raíles en código que vetan malas decisiones), más grabación de todo para depurar y un panel para seguir cada decisión.
- Lo que aprendió el ganador: los mejores tratos salieron al levantarse a hablar con otros equipos.

Para ti: el jurado premia arquitectura sólida, humano en el bucle y una demo que se entienda. Es tu terreno.

## 6. Ideas de proyecto

Escritas por la mañana del viernes, antes de conocer el reto y el dataset.

Las cuatro usan el dataset y la API de Nova, y aprovechan lo tuyo: datos, agentes y medir resultados.

1. **La intro que merece la pena.** Dices tu objetivo; un agente busca en la API a 3 personas, explica por qué os conviene hablar a los dos y redacta la presentación para que ambos acepten antes. Lo distinto: puntuar el beneficio mutuo, no el parecido de perfiles, y enseñar esa nota.
2. **Networking de esta sala.** Cargas a los 50 del hackathon y la app le dice a cada uno con quién hablar hoy y de qué. La demo se hace con el jurado y el público delante, usándola en directo.
3. **Tu agente habla con el mío.** Cada persona tiene un agente con sus objetivos privados; los agentes negocian entre sí y solo te avisan cuando hay encaje, sin enseñar tus datos. Enlaza con el reto de octubre (agentes que negocian), que a los organizadores les gustó.
4. **Memoria de relaciones por MCP.** Un servidor MCP que conectas a tu Claude: guarda con quién hablaste y de qué, y te propone a quién escribir y a quién presentar entre sí. La comunidad celebra hoy los dos años de MCP.

Sea cual sea: decide el viernes una demo de 2 minutos y construye hacia ella; deja algo que mida si los emparejamientos son buenos (es lo que te diferencia) y un panel sencillo para enseñarlo.

## Fuentes

- BuilderBase (11/12, 19:55, sesión de muelastenoriomiguel): Overview, Brief, My team, Hand in, Help y Resources (`Nova_Hackathon_The_Challenge.pdf`, `kit_hackathon_networking.zip` con su `LEEME.md`, y el PDF de créditos)
- Correo de Anthropic «Claude API Credits» (11/12) en muelastenoriomiguel@gmail.com
- Página del evento: https://luma.com/claude-xmxw
- Correos de Nova en muelastenoriomiguel@gmail.com: «Miguel, you're in!» (4/12), «address» (11/12), BuilderBase (10/12), Luma (9 y 10/12)
- LinkedIn: posts de Ramón Rodrigáñez, Geoffrey Rolin, Nova, Celia Rico y Ángel Martín sobre las dos ediciones; posts de hoy de Mario Castro, Jorge Asenjo e Ivan Dmitriev
- Patrocinadores: ycombinator.com/companies/karumi, thenextweb.com (ronda de Prosper AI)
