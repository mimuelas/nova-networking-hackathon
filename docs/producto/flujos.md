# ReiNet: usuarios, flujos y prototipos

12/12/2026, tarde. Decisiones de Angels en el chat de diseño de esa tarde; lo que no decidió ella está marcado como **propuesta** para iterar. Parte de la propuesta del equipo (`../investigacion/propuesta-equipo.md`).

## Qué es

Plataforma para quien sabe a quién quiere llegar pero no cómo. Convierte la red débil en presentaciones cálidas hechas por personas, no por bots. Quien ayuda gana puntos y visibilidad.

## Decisiones

| Tema | Decisión |
|---|---|
| Prototipos | Tres variantes del mismo producto, una por usuario: RUTA, PUENTE y RADAR. La Mesa queda fuera |
| Usuario de la demo | Una candidata con el perfil ya cargado. No hay alta en la demo |
| Quién paga | El negocio (autónomos, fundadores, programas de recolocación, Nova). Sin recruiters |
| Nova Recruiter | No se usa en el front por ahora. **Aviso**: el criterio MVP (50 %) pide «uso real del dataset y de la API de Nova» (`../informe.md`, sección 0) |
| Qué se ofrece | Al momento, cada vez que entras: **2 conexiones, 2 eventos, 3 empleos**. Quien hace o presenta gana **puntos y visibilidad** |
| Eventos y empleos | Vendrán de una API. Hasta entonces, el prototipo los saca del dataset y los marca como provisionales |
| Quien presenta | **No necesita cuenta**: le llega un enlace y responde desde el móvil |
| Momentum | Cambio de trabajo reciente, si contrata o busca, cuántos mensajes recibe al mes, cuánto hace que no habláis. Todo sale del dataset |
| Estilo | Mezcla: ficha técnica plana (pares etiqueta/valor, monoespaciada, gris aluminio y un acento naranja) con un control físico por variante |
| Plataforma | Web móvil primero, instalable como PWA. Prototipos en HTML sin servidor, vistos en localhost; Vercel más adelante |

**Propuestas sin decidir**: qué da la visibilidad (salir antes en las sugerencias de otros y que tus peticiones lleguen primero) y la tabla de puntos (presentar +40, doble sí +20, hacer algo de la oferta +10).

## Usuarios

| Rol | Quién es | Qué quiere | Qué gana |
|---|---|---|---|
| Quien busca | Candidata con poco tiempo (en la demo); autónomos y fundadores (quienes pagan) | Llegar a una empresa o persona sin escribir en frío | Una presentación de alguien de confianza |
| Quien presenta (puente) | El conocido o excompañero que está dentro o cerca | Ayudar sin perder tiempo ni quedar mal | Algo concreto a cambio, puntos y visibilidad |
| Quien recibe (destino) | Quien decide en la empresa, saturado de mensajes | Que solo le llegue lo que vale la pena | Filtro humano y doble sí |

## Caso de demo (dataset del kit)

**Claudia G. (R097)**, programadora de videojuegos junior en Madrid, a media jornada. Viene de la hostelería y no tiene carrera, y busca un puesto a jornada completa en un estudio más grande. Sus empresas objetivo son Pléyade Games (E045) y Estudio Linmovia (E235). Tiene 9 relaciones.

- **Estudio Linmovia**: 3 caminos, todos hasta Sergio T. (R076), que colabora allí desde 2022.
  - 01, directo: Claudia y Sergio se conocieron en eventos del sector en 2019, hablaron este mes, cercanía media y confianza «Sí».
  - 02: Claudia → Joaquín G. (R081, confianza «Quizá») → Sergio (confianza «Sí»).
  - 03: Claudia → Adrián L. (R095, «Quizá», hace 6-12 meses) → Sergio («Sí»).
- **Pléyade Games**: nadie de los 200 trabaja ni trabajó allí. Es el caso «sin camino en tu red», donde entraría la API.
- **Momentum**:
  - Sergio tiene activado el aviso de disponible.
  - Joaquín estrena puesto (abril de 2026).
  - Adrián contrata en los próximos 6 meses.
  - Rubén L. (R006) ha pasado dos procesos con grandes tecnológicas este año.
- **Oferta al momento** (provisional):
  - 2 conexiones: Adrián L. y Rubén L.
  - 2 eventos:
    - el de Cultura, medios y diseño en Madrid: es donde conoció a 4 de sus 9 relaciones (`relaciones.csv`);
    - su asociación de mujeres en la industria del videojuego (su P07).
  - 3 empleos:
    - Estudio Quarnovia (Adrián, contrata en 6 meses);
    - Bransera (Diego F., R022, contrata ahora);
    - Pléyade Games, pendiente de la API.

Comprobado con `kit/csv` el 12/12. Las respuestas del dataset son simuladas.

## Flujos

Cada pantalla lleva un número; las mismas cifras aparecen en los prototipos.

### A · Alta (no entra en la demo)

`01` bienvenida → `02` «cuéntame»: audio de 30 s o CV → `03` la app propone qué das y qué pides, y la persona lo confirma → `04` su red.

### B · Pedir un camino (RUTA)

1. `10` **Destino**: a quién o a qué empresa quieres llegar.
2. `11` **Buscando**: lee tu red y la de tus contactos y cuenta los caminos. Si no hay ninguno, lo dice y propone buscar fuera (la API).
3. `12` **Caminos**: el dial recorre de 1 a 3 caminos. Cada uno muestra:
   - el puente y los saltos;
   - la confianza y cuándo hablasteis por última vez;
   - su momentum;
   - por qué ese camino.
4. `13` **Petición**:
   - qué pides y qué ofreces a cambio, sacado de lo que tú puedes dar (P22);
   - los puntos que gana el puente;
   - un borrador en tu voz y con el estilo que el puente dice que contesta (su P25). Lo editas tú.
5. `14` **Enviado**: la línea de estados es enlace enviado → visto → el puente responde → presentación enviada → doble sí.
   - Si el puente dice «ahora no» o «no le conozco bien», el agente recalcula y propone el siguiente camino.

### C · El puente responde (PUENTE, sin cuenta)

1. `20` **Enlace**: quién pide qué, a quién, por qué tú y qué te ofrece. Tres teclas: **1 Sí**, **2 Ahora no**, **3 No la conozco bien**.
2. `21` **Presentación**: borrador en tu voz; lo editas y eliges canal (correo, WhatsApp o copiar).
3. `22` **Hecho**: puntos guardados aunque no tengas cuenta, con la opción de crearla.
4. Si dice «Ahora no», elige cuándo (2 semanas o 1 mes). Si dice «No la conozco bien», da las gracias y quien busca recibe otro camino.

### D · Doble sí (en PUENTE, vista del destino)

`30` presentación recibida → **Acepto / No** → `31` contacto compartido. Sin su sí no se comparte nada.

### E · Radar (RADAR, rutina)

1. `40` **Al momento**: las 2 conexiones, los 2 eventos y los 3 empleos, con tus puntos y tu nivel de visibilidad.
2. `41` **Radar**: tu red en anillos según el último contacto, con marcas de momentum. Al tocar a alguien se ve su ficha y una línea para retomar el contacto.
3. `42` **REC**: 30 s de voz contando qué ha cambiado. La app propone qué añadir al perfil.
4. `43` **Saldo**: lo que has dado y lo que has recibido.

## Prototipos

En `prototypes/`, con portada en `prototypes/index.html`.

| Variante | Usuario | Flujos | Control físico |
|---|---|---|---|
| RUTA | Quien busca | B | Dial con topes que recorre los caminos |
| PUENTE | Quien presenta, y quien recibe | C y D | Tres teclas grandes numeradas |
| RADAR | Quien busca, en su rutina | E | Botón REC y barrido del radar |
