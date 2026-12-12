# ReiNet

> **MCP habla con MCP, agente con agente; al final, humano con humano.**

ReiNet es un MCP que se conecta a lo que ya usas (Nova, Shakers, LinkedIn, Luma, tu Claude o ChatGPT) y te dice a quién escribir hoy y por qué. Te lo enseña como un feed de tarjetas: deslizas, el agente prepara el primer mensaje y lo envías tú.

**Miguel y Angie: para enchufar vuestra parte al motor, empezad por [`docs/INTEGRACION.md`](docs/INTEGRACION.md).** El encargo listo para pegar a vuestro agente: [`ENCARGO_MIGUEL.md`](docs/integracion/ENCARGO_MIGUEL.md) y [`ENCARGO_ANGIE.md`](docs/integracion/ENCARGO_ANGIE.md).

Prototipo para el hackathon Claude Community × Nova «Reinventing Networking» (Madrid, 13-dic-2026). Equipo: Alex, Miguel y Angie.

**Estado:** la lógica funciona y tiene tests (118 ok). Antes de los resultados hay un onboarding en cuatro pasos (ver `docs/ONBOARDING.md`). La demo y el pitch están en inglés. Las 47 personas del hackathon están precargadas con su ficha enriquecida: bio de BuilderBase, LinkedIn completo con foto, investigación web de Miguel (GitHub, proyectos, hackathons) y coincidencias de universidad o empresa; más de 1.000 datos con fuente. Nova entra como fuente de solo lectura (empresas, y la trayectoria del jurado y de 12 participantes); Shakers sigue simulado en la web. El diseño ya tiene dirección propia: señalética de metro. Detalle en [`docs/ESTADO.md`](docs/ESTADO.md). El MCP (sala, lectura de publicaciones y vigía que avisa por correo) y los precios, en [`docs/AGENTE_Y_PRECIOS.md`](docs/AGENTE_Y_PRECIOS.md). Hay dos páginas nuevas con la marca de Angels (brand book v1), móvil primero: `web/live.html`, el prototipo conectado al motor (conexión, primeras personas, vigía y registro de llamadas), y `web/how.html`, la propuesta de valor y la arquitectura; las dos se abren con `python -I scripts/serve.py`. El informe para revisar el proyecto con un agente está en [`docs/INFORME_AGENTE.md`](docs/INFORME_AGENTE.md).

## Para diseño: abrir sin instalar nada

Rama `reinet-prototipo`. Abre `reinet/web/index.html` con doble clic en Chrome o Edge: no hace falta Python ni servidor, porque `web/data.js` ya va en el repo con los datos construidos.

- Estilos: `web/app.css`. Estructura: `web/index.html`. Textos y pantallas: `web/app.js` (todo en inglés).
- Dirección visual y decisiones: [`docs/DISENO.md`](docs/DISENO.md).
- Para ver el móvil: DevTools (F12) → modo dispositivo → 375 × 812.
- Atajos: `index.html?p=S-629745d0` abre la ficha de una persona de la sala; `?p=EMPRESA`, el modo empresa.
- Fotos: unas vienen de internet y 5 están en `web/fotos/`. Sin conexión salen las iniciales.
- Si alguien cambia los datos o el motor, se regenera `data.js` con `python -I scripts\build.py` y se vuelve a subir.

## Arrancar

Necesitas Python 3.10 o superior, sin dependencias. Desde esta carpeta:

```powershell
python -I scripts\doctor.py
```

```powershell
python -I scripts\serve.py --local
```

El primero crea `reinet/.env` si no existe y dice qué está conectado, sin enseñar ninguna clave. El segundo sirve la web en http://127.0.0.1:8766. La demo que llama al motor es `/live.html`.

**Sin ninguna clave funciona todo lo de la sala** (elegir persona, recomendaciones con motivo y fuente, vigía, MCP). Las claves solo abren lo de fuera de la sala:

| Clave en `reinet/.env` | Abre | Sin ella |
|---|---|---|
| `FIRECRAWL_API_KEY` | Buscar gente fuera de la sala | «not connected» |
| `ANTHROPIC_API_KEY` y `pip install -r requirements.txt` | Claude redacta el primer mensaje | «not connected» |
| `UNIPILE_API_KEY` | Experiencia y publicaciones de LinkedIn | Usa solo lo que enseña el buscador |
| `APIFY_TOKEN` | Anuncios activos de una marca | «not connected» |

- Cada uno pone sus claves en su `.env`. Git lo ignora: no se sube, no se pega en el chat y no sale en capturas ni en el vídeo.
- La de Claude es personal: cada uno usa la de sus créditos del hackathon.
- La de Unipile no se comparte. Va unida al LinkedIn de quien la creó y cada perfil leído es una visita desde esa cuenta.
- Si una clave se escapa, se revoca en el panel del proveedor y se crea otra.

Sin `--local` el servidor escucha en la red y saca un QR para abrirlo desde el móvil.


- Tests: `python -I tests\test_reinet.py`
- Atajo de demo: `http://<url>/?p=R004` (persona) y `?p=EMPRESA` (modo empresa).
- MCP en Claude Code: `claude mcp add reinet -- python -I <ruta>\reinet\motor\mcp_server.py`

## Qué leer

| Si quieres… | Lee |
|---|---|
| Entender la idea en 3 minutos | [`docs/IDEA.md`](docs/IDEA.md) |
| Saber qué funciona, qué es simulado y qué falta | [`docs/ESTADO.md`](docs/ESTADO.md) |
| Entender el diseño (líneas de color, trayecto, tipografía) | [`docs/DISENO.md`](docs/DISENO.md) |
| El pitch nuevo: enriquecimiento para una persona, fuentes y límites | [`docs/ENRIQUECIMIENTO.md`](docs/ENRIQUECIMIENTO.md) |
| El pitch y el guion de la demo, en inglés | [`docs/PITCH_EN.md`](docs/PITCH_EN.md) |
| El onboarding: conectar, confirmar, tres preguntas; lo de Apollo y el RGPD | [`docs/ONBOARDING.md`](docs/ONBOARDING.md) |
| Hacer la demo | [`docs/DEMO.md`](docs/DEMO.md) |
| Ver cómo funciona por dentro | [`docs/TECNICO.md`](docs/TECNICO.md) |
| La investigación de origen (reto, dataset, Nova, jurado, Luma) | [`docs/investigacion/`](docs/investigacion/) |
| Ver cómo se ve | [`capturas/`](capturas/) |

## Carpetas

```
reinet/
├── motor/        motor.py (decide las tarjetas) y mcp_server.py (MCP por stdio)
├── web/          la web móvil (HTML, CSS y JS sin frameworks); data.js se genera
├── scripts/      build.py (genera web/data.js) y serve.py (build + servidor + QR)
├── tests/        test_reinet.py
├── data/         kit/ (dataset simulado de la organización), eventos de Luma, perfiles del jurado y del equipo
├── docs/         idea, estado, demo, técnico e investigación
├── capturas/     pantallas en móvil y escritorio
└── archivo/      portero/: primer prototipo, descartado
```

## Reglas del proyecto

- El código decide qué tarjeta sale y por qué. La IA solo redacta.
- Cada dato lleva su fuente al lado. De personas reales, solo lo que publican ellas.
- Nada de claves ni `.env` en el repo. No se suben HAR.
