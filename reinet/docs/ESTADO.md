# ReiNet · en qué punto estamos (12-dic-2026)

Resumen: **la lógica funciona y tiene tests. Las conexiones son simuladas. El diseño ya tiene dirección propia (ver `docs/DISENO.md`).** Sirve para enseñar la idea en la demo. Todavía no es un producto.

## Lo que funciona (probado)

- **Motor determinista** (`motor/motor.py`). Cuatro barajas para personas (Reactivar, Conocer, Rutas, Eventos) y la búsqueda de perfiles para empresas. Cada tarjeta trae su motivo, la fuente de cada dato y el % de encaje.
- **Web móvil** (`web/`). Incluye:
  - portada con la idea y el selector de quién eres;
  - pantalla de conexión;
  - feed para deslizar;
  - ficha de cada persona;
  - hoja con el primer mensaje;
  - modo empresa;
  - QR para abrirla en el móvil de los jueces, en la misma wifi.
- **MCP local** (`motor/mcp_server.py`). Usa el mismo motor que la web, va por stdio y no tiene dependencias. Sus 9 herramientas, `buscar_perfiles` entre ellas, se pueden usar desde Claude Code.
- **Tests:** `python -I tests/test_reinet.py` da 34 ok. Cubren las cifras, las reglas del motor, las fuentes de datos, que la web y el MCP devuelvan lo mismo, y los errores.
- **Datos:** el kit de la organización (simulado) y 11 eventos reales de Luma del 12-dic. Del jurado, solo información profesional pública con su enlace.

## Lo que está simulado (y lo dice en pantalla)

- Todas las conexiones: Nova, Shakers, LinkedIn vía Unipile, Firecrawl, Apify, ContactOut y tu IA. La animación avisa de que es simulada.
- Las personas: son las 200 del dataset (simuladas), el jurado (con datos públicos) y huecos del equipo.
- La redacción con Claude: está apagada (`CLAUDE_ENABLED = False`). El mensaje sale de una plantilla.
- El modo empresa en la web: enseña 3 búsquedas fijas de ejemplo. La búsqueda libre solo funciona por el MCP.

## Lo que falta, por prioridad

1. **Diseño: hecho a medias.** Ya tiene dirección propia: señalética de metro (cada baraja es una línea de color, cada tarjeta dibuja el trayecto de ti a la persona). Falta: probarlo en un móvil de verdad por el QR, quitar más texto de las tarjetas largas y animar el deslizado de tarjetas. Capturas nuevas en `capturas/`.
2. **Un conector real de punta a punta.** El candidato natural es Nova o Shakers, que ya tienen MCP: leer el perfil real del usuario y meterlo en el motor. Con uno que funcione de verdad, la demo deja de ser una maqueta.
3. **Perfil propio.** Hoy eliges a alguien de una lista. Falta que entres tú y se cree tu perfil.
4. **La IA redactando.** Activar Claude en `preparar_mensaje` con la clave en el servidor, nunca en el navegador.
5. **Guardar estado.** Ahora no se guarda nada: qué deslizaste ni a quién escribiste. Tampoco hay recordatorios de seguimiento.
6. **Despliegue.** Hoy solo corre en la wifi local, y `web/data.js` pesa 4 MB porque lleva todos los feeds dentro. En producción tiene que ser una API.
7. **Privacidad y consentimiento** con datos de terceros: qué se guarda, quién lo ve y cómo se borra.
8. **Seguridad.** Alex está recuperando piezas de otros proyectos (carpeta SEGURIDAD, en otra sesión) para reutilizarlas aquí: auth, escaneo de secretos y MCP de solo lectura.

## Temas abiertos

- **Qué cifra usar en el pitch.** Si cuenta solo quien trabaja **hoy** en la empresa, son 31 personas con alguien dentro (5 directo, 9 a dos saltos). Si cuenta quien trabajó **alguna vez**, son 70 (21 directo, 13 a dos saltos). El «11 a dos saltos» del brief no sale con ninguna de las dos.
- **Negocio:** quién paga y cuánto (ver `IDEA.md`).
- **El QR no se ha escaneado con un móvil.** Hay que probarlo antes de la demo.

## El Portero (descartado)

En `archivo/portero/` está el primer prototipo, un filtro de mensajes entrantes. El equipo lo descartó por ReiNet. Se guarda por si sirve alguna pieza: su motor de reglas tiene 30 tests.
