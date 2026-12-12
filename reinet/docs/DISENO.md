# Diseño de la web

La idea: **señalética de transporte**. ReiNet te dice a quién escribir y por qué camino llegas a esa persona, así que la web se lee como un plano de metro.

## Las piezas

- **Cada baraja es una línea de color.** Va con su insignia de letra, como una línea de metro.

  | Baraja | Color | Letra |
  |---|---|---|
  | Reactivar | naranja `#E8590C` | R |
  | Conocer | azul `#1D4ED8` | C |
  | Rutas | verde `#0A8754` | T |
  | Eventos | magenta `#B5179E` | E |

  En modo empresa: Recruiter `#0B1F3A`, Freelance `#00838F` y Ponentes `#6D28D9`.
- **Cada tarjeta dibuja el trayecto de Tú a la persona.**
  - Línea discontinua: hace años que no habláis.
  - Línea continua: contacto directo.
  - Con una parada en medio: os conecta alguien (dos saltos).
  - Punteada: escribes en frío.
- **La pantalla de conexión es un plano de línea.** Las paradas se encienden una a una: arriba lo que el usuario ya tiene («ya conectado»), abajo lo que añade ReiNet, y al final la estación «Tu feed».
- **En escritorio, el panel lateral es un tablero de salidas.** Fondo azul marino `#0B1F3A`, cifras en amarillo `#FFC93C` y el QR.

## Tipografía y color

- Overpass, la letra de la señalización de carreteras, para todo el texto. Overpass Mono solo para las cifras (el % de encaje y el tablero). Se cargan de Google Fonts.
- Fondo blanco frío y texto azul marino. El color de cada línea solo aparece en su baraja.
- Iconos en SVG dibujados a mano, sin emoji.

## Lo que no se usa

Degradados, glass, la etiqueta pequeña encima del titular, emoji como iconos y tarjetas iguales con icono, titular y texto.

## Pendiente

- Probarlo en un móvil de verdad escaneando el QR.
- Recortar texto en las tarjetas largas: el modo empresa y las personas reales.
- Animar el gesto de pasar tarjeta. Ahora la tarjeta cambia sin transición.
