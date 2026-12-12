# ReiNet · la idea

> **MCP habla con MCP, agente con agente; al final, humano con humano.**

## En una frase

ReiNet es un MCP que se conecta a lo que ya usas y pagas (Nova, Shakers, LinkedIn, Luma, tu Claude o ChatGPT), recoge todo lo tuyo y te dice a quién escribir hoy y por qué.

No sustituye a esas plataformas. Las complementa:
- Shakers te da proyectos, dentro de su marketplace.
- Nova da candidatos a los recruiters.
- ReiNet lee de los dos y suma lo que ninguno hace: **personas, eventos y contactos que reactivar, en todas partes**.

## El problema (cifras del kit, recalculadas en `motor.cifras()`)

- 143 de 415 relaciones llevan más de un año sin hablarse.
- El canal que más ayuda no es LinkedIn: son los antiguos compañeros, 63 frente a 20.
- 31 de los 76 que buscan trabajo tienen hoy a alguien del dataset dentro de una empresa que quieren (70 si cuenta haber trabajado ahí alguna vez).

Lo difícil no es encontrar a alguien. Es atreverse a escribir después de dos años, y saber a quién.

## Cómo funciona

1. **Conectas lo que ya tienes en un paso.** ReiNet habla con los MCP que ya usas. En la pantalla salen como «ya conectado», y debajo lo que ReiNet añade: el dataset, Luma, webs y perfiles públicos.
2. **Te enseña un feed de tarjetas**, no un texto. Cada tarjeta es una persona o un evento, con su motivo, sus pruebas y un % de encaje que calcula el código.
3. **Deslizas a la derecha y el agente prepara el primer paso.** Lo envías tú. Siempre.

Cuatro barajas para la persona:
- **Reactivar:** gente que ya conoces y con la que no hablas hace tiempo, con un motivo para escribir hoy.
- **Conocer:** quién está dentro de tu empresa objetivo y quién te lo presenta.
- **Rutas:** gente que ya hizo el camino que quieres, etapa a etapa.
- **Eventos:** eventos reales de Luma que encajan contigo.

## Para quién

- **Personas:** freelancers, quien busca trabajo y quien quiere conocer gente.
- **Empresas, recruiters y organizadores de eventos:** buscan perfiles, con el motivo y cómo prefiere cada uno que le escriban.

## Reglas que no se tocan

- **El código decide; la IA solo redacta.** Qué tarjeta sale y por qué es determinista y tiene tests. Claude o ChatGPT solo reescriben el mensaje con tu tono.
- **Cada dato lleva su fuente** al lado: dataset, Luma, perfil público…
- **De una persona real, solo lo que ella publica.** Si no lo publica, sale «no lo publica». La ubicación va como mucho por ciudad.
- **Lo envías tú.** El agente nunca escribe en tu nombre.

## Qué tomamos de Shakers

Shakers ya funciona así, agent-first. Su llms.txt dice que el talento conecta su asistente por MCP (`mcp.shakersworks.com/mcp`) o con el paquete npm `shakers-cli`. Copiamos dos cosas:
- importar el perfil en un paso;
- enseñar el % de encaje en cada tarjeta.

La diferencia: Shakers te conecta con proyectos dentro de su marketplace. ReiNet te conecta con personas, en todas partes, y además lee de Shakers.

## Negocio (sin cerrar)

- **Persona:** gratis con las barajas básicas. De pago (5-10 €/mes) por más fuentes conectadas y por la IA redactando con su voz.
- **Empresa:** licencia por equipo. Paga por la red de su gente: reactivar a antiguos empleados y referidos, y rutas hacia sus puestos.
- **Recruiters y organizadores:** pagan por buscar perfiles. Falta decidir si se cobra por búsqueda, por contacto aceptado o dentro de la licencia.
