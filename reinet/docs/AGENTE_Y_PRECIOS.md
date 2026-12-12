# El agente que sigue trabajando y cómo se cobra

Documento interno del equipo. Los precios son propuesta, no un dato validado.

## La idea en tres frases

1. La primera búsqueda es gratis y ya da valor: tu ficha, 8 personas con su motivo y el primer mensaje.
2. Después del onboarding, un vigía sigue mirando por ti y solo te escribe cuando hay algo nuevo.
3. Todo se usa desde donde ya trabajas: la web, tu correo o tu Claude, ChatGPT o Cursor por MCP.

## Qué está hecho (en el PR, con tests)

| Pieza | Dónde | Estado |
|---|---|---|
| MCP con 16 herramientas y un prompt | `motor/mcp_server.py` | Funciona por stdio y por HTTP. 85 tests ok en todo el proyecto |
| Sala del hackathon por MCP | `sala_buscar`, `sala_ficha`, `sala_recomendaciones` | Real: las 47 personas |
| Lectura de publicaciones | `leer_publicaciones`, `motor/social.py` | Sala: real, con los posts ya leídos. Instagram/LinkedIn externos: solo con `APIFY_TOKEN`, sin probar en vivo |
| Vigía | `vigia_activar`, `vigia_novedades`, `vigia_desactivar`, `scripts/vigia.py` | Funciona. Deja el correo como borrador; envía solo con `--enviar` y SMTP |
| Prompt `reinet_hoy` | MCP | «¿A quién escribo hoy?» en una frase, desde Claude |

Conectarlo:

```
claude mcp add reinet -- python -I reinet/motor/mcp_server.py      # Claude Code (ya está en .mcp.json del repo)
python -I reinet/motor/mcp_server.py --http 8767                    # conector remoto; con REINET_MCP_TOKEN exige Bearer
```

## El vigía: parece 24/7 y no lo es

No hay un agente encendido todo el día. Hay una tarea programada que despierta, mira y se vuelve a dormir:

- **Cada mañana a las 8** (o cada hora en el plan alto) corre una ronda para cada persona suscrita.
- **Compara con lo ya avisado.** Solo cuenta lo nuevo: alguien que encaja, un evento de Luma en los próximos 10 días o un contacto tuyo que acaba de publicar.
- **Máximo 5 cosas por correo.** Si no hay nada nuevo, no hay correo. Así no se convierte en spam y la gente no se da de baja.
- **Cada novedad lleva su motivo, su fuente y el mensaje ya redactado.** El correo nunca escribe a nadie por ti.
- **Baja en un clic** (responder STOP) y el email vive fuera de git.

Coste: una ronda es código determinista sin IA, así que cuesta casi cero. La IA solo entra cuando el usuario pide reescribir un mensaje con su voz, y eso lo paga su propio Claude por MCP.

Probado en local: la primera ronda manda 5 novedades, la segunda no manda nada y, cuando aparece algo nuevo, sale solo eso.

## Lo que le da el toque humano

`leer_publicaciones` lee lo que la persona publica y devuelve tres cosas:

- **De qué habla:** agentes de IA, hackathons, producto…
- **Qué le pasa en la vida:** una graduación, su primer hackathon, un premio, deporte. Solo se felicita lo que se felicita.
- **El gancho para el primer mensaje**, con su fuente. Solo vale un post de los últimos 60 días. Si no lo hay, tira de un proyecto o un artículo suyo, y si tampoco hay nada, no inventa.

En la sala sale gancho para 39 de 47 personas.

Para Instagram o LinkedIn de fuera de la sala hace falta un proveedor (Apify) y una persona concreta. Se analiza bajo demanda y no se guarda nada. De Instagram solo devuelve **cuántos** seguidores tiene, nunca **quiénes**. Y siempre con el aviso del RGPD art. 14: dile dónde viste lo que cuentas y para si te lo pide.

## Cómo se comparte el agente

Hay un solo servidor MCP y cada cliente se conecta a él con su token:

- **Claude** (Code, Desktop o conector personalizado en claude.ai), **Cursor** y cualquier cliente que hable MCP remoto. ChatGPT y Grok, según lo que soporte cada uno hoy; está sin comprobar.
- **Plataformas** (Nova, Shakers): MCP con MCP. Su agente pide la ficha o las recomendaciones al nuestro dentro de sus créditos.
- **Siguiente paso técnico:** OAuth 2.1 por usuario, como pide la especificación para servidores remotos, en vez del token único de la demo.

## Precios (propuesta)

| Plan | Qué incluye | Propuesta |
|---|---|---|
| **Gratis** | Onboarding, tu ficha, la primera búsqueda (8 personas con motivo y mensaje) y el MCP en tu Claude | 0 € |
| **Pro** | Vigía diario por correo, lectura de publicaciones para personalizar, objetivos (contratar, vender, socio, inversión), 200 fichas al mes | unos 29 €/mes (lo que ya teníamos en `PROPUESTA_VALOR.md`) |
| **Por resultado** | Pagas por conversación que arranca: la otra persona responde | precio por respuesta, por definir |
| **Plataformas y eventos** | La sala enriquecida de un evento; la ficha por MCP dentro de sus créditos | por evento o reparto de ingresos |

Pago por resultado, la parte delicada:

- **Hay que poder medir la respuesta.** Eso exige conectar su bandeja (Unipile, el mismo que usa Nova) o que marque «me respondió». Sin eso, no se puede cobrar por resultado.
- **Se cobra la respuesta, no el envío.** Si cobráramos por mensaje enviado, empujaríamos al spam, que es justo lo contrario del producto.
- **Recomendación:** salir con Gratis + Pro y probar el pago por resultado con los primeros 20 usuarios antes de ponerle precio.

## Para el pitch (una línea)

«La primera búsqueda es gratis. Luego ReiNet sigue mirando por ti y solo te escribe cuando hay alguien nuevo con quien merece la pena hablar, y te da el mensaje ya preparado.»
