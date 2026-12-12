# Personas de la sala: información pública profesional

Base de datos de partida para la demo de ReiNet (cada persona del hackathon ve su propio agente) y referencia con la que comparar el scraper que monta el compañero. Recogida el 12/12/2026, de 16:30 a 16:57.

Todo es información profesional pública. No hay correos, teléfonos, direcciones ni redes personales (comprobado: ningún correo en `analisis/sala/web/`).

## Qué hay y dónde

| Archivo | Qué tiene | De dónde sale |
|---|---|---|
| `analisis/sala/personas.json` | Las 47 personas (43 participantes y 4 jueces): nombre, equipo, LinkedIn, GitHub, bio | BuilderBase (`build_people.py`) |
| `analisis/sala/linkedin/raw/<id>.json` | Texto visible del perfil de LinkedIn, entero (46 de 46) | `linkedin_profiles.js`, con la cuenta de Miguel, en serie y despacio |
| `analisis/sala/linkedin/perfiles.json` | Perfil estructurado por persona: titular, ubicación, acerca de, experiencia (empresa, puesto, fechas, lugar, descripción), estudios, certificaciones, proyectos, premios, idiomas, aptitudes, enlaces, contactos en común que enseña LinkedIn | `parse_linkedin.py` a partir del texto en bruto |
| `analisis/sala/linkedin/actividad.json` | Las 5 últimas publicaciones de cada uno, recortadas a 700 caracteres | `parse_linkedin.py` |
| `analisis/sala/web/<id>.json` | Fuera de LinkedIn: web personal, GitHub (repos y lenguajes), publicaciones, charlas, proyectos, prensa, hackathons, premios, otros perfiles profesionales y una línea por empresa y universidad. Cada dato con su URL y con por qué se sabe que es esa persona; lo dudoso, en `doubtful` | 7 agentes en paralelo (búsqueda web, páginas públicas y la API de GitHub), con el titular y las empresas de LinkedIn para no confundir homónimos |
| `analisis/sala/cobertura.json` | Qué tiene cada persona y los totales | `coverage.py` |
| `analisis/sala/coincidencias.json` | Quién coincidió con quién en una empresa, universidad o hackathon, deducido de sus propios datos | `coverage.py` |

Para regenerar: `python -I analisis/scripts/sala/parse_linkedin.py analisis/sala` y después `python -I analisis/scripts/sala/coverage.py analisis/sala`.

## Cobertura

Fuente: `analisis/sala/cobertura.json`, 12/12 a las 16:57.

| Dato | Personas (de 47) |
|---|---|
| Perfil de LinkedIn leído entero | 46 (falta Maytee, que no dio enlace) |
| Experiencia | 46 |
| Estudios | 45 |
| Certificaciones | 36 |
| Publicaciones recientes en LinkedIn | 45 |
| Contactos en común que enseña LinkedIn | 22 |
| Ficha web (solo participantes) | 43 de 43 |
| GitHub confirmado | 32 |
| Proyectos propios fuera de LinkedIn | 38 |
| Hackathons anteriores | 25 |
| Premios | 16 |
| Web personal o portfolio | 15 |
| Publicaciones (papers, artículos) | 12 |
| Charlas | 5 |
| Prensa | 3 |

**Huella fuera de LinkedIn** (cuántas de estas cinco cosas tiene: GitHub, web propia, publicaciones/charlas/prensa, proyectos, hackathons/premios): rica (4-5) 19, media (2-3) 19, pobre (0-1) 9.

**Quién queda pobre:**
- Los 4 jueces: no se les buscó fuera de LinkedIn porque ya tienen dossier en `jurado.md`.
- Maytee (RecIprocA): solo se sabe el nombre y el equipo. Sin LinkedIn ni bio, y ninguna búsqueda la identifica; no se ha supuesto apellido.
- Leticia Ramos (su app Trova en el App Store), Miguel Sánchez Velo, Luis García Castro y Angels: casi todo lo que hay sale de su LinkedIn.

Con huella media, pero apoyada sobre todo en LinkedIn porque el nombre es muy común: Sergio González, Juan González Magdalena, Enrique Cortina, Iván Dmitriev.

## Coincidencias entre personas de la sala

Deducidas solo de los datos de cada uno (`coincidencias.json`); no se ha sacado la lista de contactos de nadie.

- **Universidades**: Comillas ICAI-ICADE 7 (Javier Milagro, Pablo Tuñón, Luis García, Njegos Jankovic, Juan González, Edu Labrador y el juez Ramón Rodrigáñez); UC3M 5; Politécnica de Madrid 4; Valladolid 4; Complutense 3; Francisco de Vitoria 3 (con el juez Javier Sánchez Vadillo); Rey Juan Carlos 3; 42 2.
- **Empresas** (de equipos distintos): Management Solutions (Juan González y Edu Labrador), Minsait (Héctor Moyano y Mario Castro), Shakers (Álvaro Torró y el juez Eduardo García-Garzón), EDIBS (Antonio Rivero y Ángel Martín). Caudals y laaabs. son compañeros de equipo.
- **Hackathons**: Héctor Moyano y Paula Romero estuvieron en el de Claude Community Madrid de octubre; Enrique Aldama e Ignacio Caamaño, en HackSpain 2026 con equipos distintos (lo dicen sus fichas web; el script no lo empareja porque cada uno lo escribe distinto).

## Límites, para comparar con el scraper

- **LinkedIn solo enseña en el perfil los primeros elementos de cada lista** (unos 5 puestos, 2 o 3 estudios, aptitudes destacadas). Lo completo está en las subpáginas `details/`, que no se han abierto para no multiplicar las visitas con la cuenta de Miguel.
- **El perfil carga experiencia y estudios al hacer scroll dentro de la página**, no de la ventana. Un scraper que no lo haga se queda con la cabecera y la actividad: les pasó a los 18 primeros, que hubo que volver a leer.
- **El parser es heurístico**: ancla cada puesto en su línea de fechas, y los puestos agrupados bajo una empresa heredan esa empresa. Revisado a mano en una docena de perfiles; el texto en bruto sigue siendo la fuente.
- **Los enlaces `lnkd.in` no están resueltos.**
- **Lo que solo dice el propio LinkedIn** (premios, puestos de hackathon) va marcado así en la ficha web. Varios tamaños y sedes de empresas grandes son aproximados («aprox.») y salen de conocimiento general, con la web oficial como enlace.
- **InfoJobs y Shakers** no han dado ninguna página pública de nadie en búsquedas normales. De plataformas de freelance solo salen un perfil de Twine (Angels) y uno de Malt (Ramses, visto en resultados; la página responde 403).
