# Encargo para el agente de Angie: lo de fuera de la sala en `prototypes/app/`

Este fichero es un encargo completo. Se puede pegar tal cual a Claude Code abierto en la raíz del repo.

## Objetivo

Que el prototipo (`prototypes/app/`) tenga, en la ficha o en el feed, un bloque para pedir gente **de fuera de la sala** y un borrador del primer mensaje. Los datos de la sala siguen saliendo de `data.js`, como ahora. Solo esto es en vivo.

## Hecho cuando

- Hay un botón «Buscar fuera de la sala». Al pulsarlo salen hasta 5 personas con su motivo, la fuente de cada dato y el enlace.
- En cada una, «Escribir un primer mensaje» enseña el borrador, los datos usados y el aviso.
- Con el motor apagado, el bloque lo dice y explica cómo arrancarlo. No enseña datos de ejemplo.
- Nada de «score», «match» ni porcentajes en pantalla.

## Pasos

1. Trae el motor: `git fetch origin` y `git checkout origin/reinet-prototipo -- reinet`.
2. Arráncalo: `python -I reinet/scripts/doctor.py` y luego `python -I reinet/scripts/serve.py --local`. Sin claves arranca igual y responde «not connected».
3. Copia `reinet/docs/integracion/motor.js` a `prototypes/app/motor.js` y cárgalo en `index.html` antes de `app.js`.
4. Llama al motor con el id de la persona, que es el mismo `S-…` de `data.js`:

```js
const fuera = await ReiNetMotor.tool('buscar_fuera', { persona: yo.id, objetivo: 'vender', limite: 5 });
if (!ReiNetMotor.isLive(fuera)) { /* enseña fuera.nota */ }
// fuera.gente[i]: nombre, titular, por_que, motivos[{dato, fuente}], url

const b = await ReiNetMotor.tool('redactar_mensaje', { persona: yo.id, url: fuera.gente[0].url, idioma: 'es' });
// b.mensaje, b.datos_usados[], b.aviso. Si b.mensaje es null, enseña b.nota
```

`objetivo` es opcional: `contratar`, `vender`, `socio` o `inversion`.

## Reglas

- Las claves no van en el front. Viven en `reinet/.env` de quien arranca el motor.
- `motor.js` es para el motor en este ordenador. No lo apuntes a una dirección pública: no lleva token.
- No guardes en `localStorage` ni en ningún fichero lo que devuelve el motor sobre gente de fuera.
- Los textos de tiempo real: buscar tarda entre 1 y 15 s y redactar entre 4 y 7 s. Pon un estado de carga.
- Cada «Escribir un primer mensaje» sobre una persona nueva es una visita a su perfil desde el LinkedIn de quien puso la clave. Que sea un botón, nunca automático.

## Referencia

Una pantalla que ya lo hace, para copiar el comportamiento: `reinet/web/live.js`, bloque «Beyond this room». Todos los campos: `reinet/docs/INTEGRACION.md`.
