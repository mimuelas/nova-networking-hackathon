# Repos del equipo ganador de Talky Labs: qué hicieron y qué reutilizar

Fecha del análisis: 2026-12-11. Fuente: `gh` y lectura de un clon superficial (solo lectura, nada ejecutado). Autor de ambos repos: Alfonso Mayoral (`alfonsomayoral`).

## 0. Lo primero que hay que saber

1. **Los dos repos no son de networking.** Son de contabilidad: cierre mensual (repo 1) y conciliación bancaria (repo 2). No hay nada de grafos, encuestas ni LinkedIn. Lo reutilizable es el método, no el producto.
2. **Solo el repo 1 declara premio.** Su README y su descripción de GitHub dicen «1.º premio». El repo 2 (el Claude Code Hackathon «Close the Books», Madrid, 7 nov 2026) no dice cuánto quedó. Dato duro: FINAL oficial 94,35 (`docs/STATUS.md`, línea de las 18:56). No puedo afirmar que ganara.
3. **El repo 2 es el mismo reto que tienes en `C:\Users\alexe\Documents\hackathon-close-the-books`** (Grupo Valtermia, `bankrec`, mismo evaluador, mismos 20 envíos LIVE y 1 FINAL). Puede que ese repo del equipo de Alex sea la versión de otro equipo del mismo evento. Convendría comparar su puntuación con la de ellos (LIVE 93,02, FINAL 94,35).
4. **Cuidado con las fechas del repo 1.** 423 de 425 commits llevan fecha del 2026-10-03 (07:43 a 17:20 UTC), con PRs numerados hasta #296 y mensajes que citan issues #175, #280. Eso no cabe en 10 horas de trabajo humano: o hay historial importado de un repo privado, o fue muy agéntico. No lo puedo distinguir desde fuera. Para cronología fiable, usa el repo 2.

## 1. Repo 1: `talky-labs-hackathon` (Kalmora Close, 1.er premio)

### 1.1 Reto y producto
- Reto: «Reto Cierre Kalmora» de Talky Labs. Grupo sintético de 7 sociedades (ES, PT, MX) a fin de mes: bandeja de proveedores (305 documentos), facturación, cobros, bancos, intragrupo y asientos de cierre. Se entregan 6 JSONL.
- Puntuación del reto: AP 30 %, bancos 20 %, cobros 15 %, facturación 10 %, cierre 10 %, balance 10 %, intragrupo 5 %. Evaluador oficial `score.py`.
- Lo que construyeron: **Kalmora Close**, un agente que cierra el mes y explica cada decisión con regla y evidencia, más una app de revisión (React) con bandeja «Atención» (lo que necesita a una persona), actividad, panel por partida, comparación con golden y un asistente de chat.
- Cifras que enseñan (README): nota 97,79/100 en julio, 91,6 % de autonomía (666 de 727 partidas), 54 partidas en atención, 2 min 13 s de ejecución, 0,00 US$ de modelos en el cierre.

### 1.2 Arquitectura y uso de LLM
- Backend Python 3.12 + FastAPI (`/v1`) + servidor **MCP con 32 herramientas de solo lectura**; front React 19 + Vite + TypeScript; Web Worker para parsear N43, CAMT, Facturae, CFDI en el navegador.
- Principio central: **las reglas deterministas deciden, los modelos solo leen** (ADR 0002). El LLM (OpenAI `gpt-6-luna` vía PydanticAI, no Claude) solo extrae datos de documentos difíciles y devuelve datos tipados con evidencia.
- **Grabación y reproducción** de cada llamada al modelo con huella: reejecutar no paga otra vez ni cambia el resultado.
- Trazabilidad: cada partida tiene `<tarea>:<clave>` y una traza de eventos (`EXTRACT`, `CHECK`, `MATCH`, `DECIDE`, `POST`) con referencia a la política y evidencia.
- Asistente de chat (`kalmora chat`): proceso separado, solo lectura, habla con el backend por MCP, modos Rápido (4 llamadas) y Profundo (12), tope de coste por turno. **ADR 0008: toda cifra de la respuesta tiene que aparecer en el resultado de una herramienta**, y cada cita «§x.y» se comprueba (guardas). Hay `evals/assistant/` con pass^k, pass@k, latencia, coste, test de inyección de prompts y búsqueda de secretos.
- Aislamiento del golden: solo el paquete `evaluation/` lo lee, a través del `score.py` oficial con sha256, y una comprobación estática impide que el solver lo importe.
- Multiagente: no es un enjambre en runtime. El multiagente está en el **desarrollo** (ramas `codex/m4-01…m23-60`, un agente por hito, informes `docs/verification/m23-*.md`). Usaron Codex y OpenAI, no Claude Code.

### 1.3 Organización del trabajo
- Raíz: `AGENTS.md` (fuente única para agentes: descubrir, modelar, diseñar, implementar, revisar, entregar; precedencia de fuentes), `CONTEXT.md` (vocabulario), `PROBLEM.md` (el reto reescrito, §1-§11), `knowledge/` (mapa de contexto por tarea, playbook, resumen del curso), `docs/adr/`, `docs/design/` (un documento por decisión), `docs/verification/` (una prueba por hito), `docs/coverage.md` y `docs/discrepancies.md`.
- `app/` con su propio `AGENTS.md`, `PLAN.md`, `CONTRACT.md` (contrato backend-front), `STATUS.md` (tablero de paquetes: sesión, rama, worktree, puerto, estado, dependencias) y `app/status/<rama>.md` por sesión.
- Tests: unas 1.400 pruebas de backend (126 ficheros) y unas 355 de front (57 ficheros); CI de GitHub Actions por hito (`m5-validation`, `m6-validation`).
- Cronología (fechas con la salvedad del apartado 0, punto 4): 425 commits, 261 de Alfonso Mayoral, 89 de Juan José Fernández, 74 de Daniel Orlando Ortiz Pacheco; 36 merges de PR. Horas UTC con más actividad: 10 a 14. 29 ramas (`codex/*`, `backend*`, `KPI-1_*`).
- Equipo de tres, con reparto claro: Alfonso front y orquestación; Daniel y Juan José backend (AP, facturación, documentos, API/MCP).

### 1.4 Presentación
- README muy trabajado: banner, insignias (premio, stack, «32 herramientas MCP», nota), tabla «En pocas cifras» arriba, índice, diagramas Mermaid (flujo de tareas, arquitectura, secuencias), 7 capturas WebP de la propia app (resumen, atención, actividad, panel de partida, bancos, asistente, ejecución en vivo, comparar), tabla de resultados por tarea, sección «Limitaciones conocidas».
- Metieron «1.º premio» en README y descripción el 5 de octubre, dos días después (commits `docs: rewrite the README…` y `docs: lead the README with the hackathon first prize`).
- Honestidad medida: distinguen la nota oficial de julio (con golden) de la de septiembre (referencia «predicha», aclaran que no es la oficial).
- No encontré slides ni vídeo en el repo.

### 1.5 Qué creo que les hizo ganar (evidencia)
1. **Producto completo y visible, no un script.** Un puesto de mando con 16 pantallas, cierre en vivo con sondeo cada 2 s, panel por partida con la cascada de la política. (README §6, `app/PLAN.md`).
2. **Explicabilidad por defecto.** Cada decisión con regla + evidencia + sección de política. Es lo que un jurado de finanzas quiere ver (README §5 «Todo deja rastro»).
3. **Nota alta y medible con el evaluador oficial** (97,79) y coste 0 US$, 133 s.
4. **Sabe que no sabe.** Bandeja «Atención» con prioridad y la regla; la corrección humana se exporta aparte y no toca la entrega.
5. **Disciplina de ingeniería visible:** ADRs, contratos, pruebas, evals del asistente, CI.
6. Hipótesis mía, sin prueba directa: el volumen de documentación pudo pesar en un jurado técnico.

## 2. Repo 2: `talky-labs-hackathon-close-books` (Close the Books)

### 2.1 Reto y producto
- Reto: para cada movimiento bancario de un grupo de 17 sociedades, 12 divisas, 13 bancos (~203.000 en LIVE), decir qué facturas liquida y por qué importe, o qué es. Puntuación `100 × (0,5·F1 de pares + 0,3·exactitud + 0,2·macro-F1 de excepciones)`. Hay TRAIN con golden, LIVE (20 envíos al día) y FINAL (un envío).
- Construyeron: un **pipeline determinista** (`backend/`: Python 3.12, Polars, DuckDB, FastAPI) y una **plataforma operativa** (`app/`, 9 pantallas): Resumen, «Te necesitan» (preguntas, correos, marcar gestionado), Conciliación, Cobros, Proveedores, Cuentas, Explorador, Memoria y reglas, Ejecuciones.
- Patrón que repiten: **caso, decisión humana, memoria**. Cuando una regla no decide, no fuerza: emite una pregunta con opciones y la regla de memoria que resultaría; la siguiente ejecución la aplica. Los correos a clientes y proveedores se redactan, se revisan y se «envían» a un registro (`outbox.jsonl`), no salen de verdad.
- Resultado medido: LIVE oficial de 90,69 (10:45) a 93,02 (16:16) en 9 envíos, FINAL 94,35. 203.083 movimientos en ~2 min, 87 % cerrados sin intervención, 0 llamadas a modelo, 0 US$.

### 2.2 Cómo usaron Claude
- **Claude Code como método**, con tres sesiones en bucle: Orquestadora, Backend, Frontend. Las sesiones no se hablan: todo pasa por la orquestadora (`SendMessage`), y su punto de encuentro es el contrato escrito `CONTRACT.md` (la carpeta de ejecución). Cada hito va con `/goal` o `/loop` con criterio medible.
- Briefs escritos para cada sesión (`docs/briefs/backend.md`, `frontend.md`, `n_to_m.md`, `residuals.md`, `segments_audit.md`), con: qué leer y en qué orden, entorno, fases con hora y hito medible (p. ej. «P2 hasta 05:30: TRAIN ≈ 75-80»), guardarraíles y formato del mensaje horario `ESTADO be HH:MM · main … · en curso … · PRs abiertas…`.
- Reparto de modelos: subagentes `sonnet` para implementar y `haiku` para medir y buscar; `/code-review` en nivel medio; «agentes sin ociosidad: nacen con un bloque y mueren con su PR».
- Dentro del producto: **0 llamadas a modelo en la ejecución final**. Diseñaron la extracción con `claude-haiku-5-5` (proveedor API o `claude -p` bajo suscripción, con caché versionada por hash de fichero) pero no hizo falta. Los borradores de correo son plantillas en 6 idiomas, no LLM.
- `CLAUDE.md` con 9 secciones (piensa antes de programar, simplicidad, cambios quirúrgicos, objetivo verificable con TDD, reglas de dominio, frontend, comandos, git, al terminar). Convenciones: rama `KPI-<n>_<descripcion>`, commit `[KPI-n] type: subject`, sin atribución a IA, PR con plantilla «Resumen / Cómo se ha comprobado / Sin verificar».

### 2.3 Organización y cronología
- 398 commits entre el 2026-11-06 11:45 UTC y el 11-07 18:21 UTC (~31 h, con noche entera). 70 el viernes, 328 el sábado. 86 merges de PR. Autores: Alfonso Mayoral 375, Pablo González Madroño (varias identidades) 18, Lorenzo Redolfi 5. Hay commits a las 23:00-00:00 UTC y 06:00 UTC: trabajaron de noche.
- Unas 35 ramas de la forma `KPI-n_*`, una por frente (KPI-5 análisis/puntuación, KPI-6 backend, KPI-7 frontend, KPI-8 rendimiento y entrega, KPI-9 precisión, KPI-12 a KPI-15 reglas de la tarde).
- Un «tablero» (`docs/STATUS.md`) que la orquestadora actualiza cada hora con: nota en main, nota en holdout, estado de backend y frontend, PRs fusionadas, decisiones. Se ven los accidentes: el Mac se reinició dos veces (00:10 y 07:45) por un proceso Python de 97 GB; el WIP estaba en worktrees y se recuperó.
- Banco de pruebas propio: `sample/` (segundos), TRAIN, un **holdout pseudo-FINAL** construido desde TRAIN con las partidas abiertas al inicio, y un **holdout mutado con drift** (sociedad nueva, banco que cambia de formato, clientes renombrados). Esperaban el holdout 2-5 puntos por debajo del LIVE (PLAN §5); midieron holdout 91,37 frente a LIVE oficial 90,69, es decir, 0,7 por encima.
- Puerta de merge: «una regla que sube la nota total entra; la tabla por segmento diagnostica, no veta».
- Plan para FINAL: `FINAL_RUNBOOK.md` (guion de 18:00 a 19:30), `FINAL_REHEARSAL.md`, `scripts/final_check.py` (compara FINAL con la última LIVE y avisa de lo que se mueve; no decide nada), `submit.py`. FINAL oficial enviado a las 18:54.
- Escribieron en las propias reglas que el envío lo hace una persona, nunca un agente.

### 2.4 Presentación
- README de plataforma con tabla de pantallas y capturas finales en oscuro (`docs/screenshots/final/`, 104 ficheros de capturas).
- **Guion de vídeo de 5 minutos** (`docs/DEMO.md`): ocho pasos con tiempo, ruta de la app, acción y frase a decir; marcadores `<auto>`, `<decisiones>`… que se rellenan con `node app/mock/figures.mjs` desde la ejecución real; variante B por si falta un dato; «no se dice una cifra que no esté en pantalla»; checklist de qué comprobar antes de grabar; script de grabación con Playwright (`record.mjs`).
- `docs/SUBMISSION.md`: borrador de la descripción al jurado con «Ideas clave», «Stack y modelos», «Qué haríamos después» y «Equipo», con cifras marcadas «ninguna cifra se da por buena hasta que esté medida».
- Servidor mock (`app/mock/`) con una ejecución sintética para trabajar el front sin datos ni backend.

### 2.5 Qué creo que les valió (evidencia) y fallos
- Valió: nota alta medida con el evaluador oficial, mejora continua con LIVE como termómetro, plataforma creíble sobre datos reales a escala (203 k movimientos, <1,1 s por pantalla), narrativa «las reglas deciden, el modelo solo lee», transparencia con 0 llamadas a modelo.
- Fallos que se ven en sus propios documentos: dos reinicios del portátil, un arreglo de grabación de vídeo sin aplicar (commit `928ea6e`), el botón «Preparar correo» daba 501 sin generador, `serve` tarda 1 minuto en arrancar y ocupa 4 GB, SUBMISSION.md con `<S>` y `<F>` sin rellenar y la sección «Equipo» vacía.

## 3. Qué es reutilizable para el hackathon de networking (48 h; 50 % MVP en vivo, 25 % negocio, 25 % pitch)

La puntuación es distinta: ellos tenían una nota objetiva; vosotros tenéis un jurado. Eso cambia el peso de cada cosa. Los criterios de MVP (profundidad técnica, buen uso de Claude, uso real de los datos) premian justo lo que ellos hicieron mejor.

### 3.1 Cópialo tal cual
1. **Contrato escrito antes de dividir el trabajo** (`CONTRACT.md`): qué produce el backend (ficheros o API), qué lee el front. Dos personas pueden avanzar sin pisarse. Con un mock de la API y datos sintéticos en `app/mock/`, el front no depende del backend.
2. **`CLAUDE.md` + `PROBLEM.md` + `CONTRACT.md` + `docs/PLAN.md` el primer día**, en español para el equipo. Incluye la regla «lo que dicen los datos / lo que dice una regla / lo que infieres tú» y «ninguna cifra sin haberla leído».
3. **Un tablero horario** (`STATUS.md`) y mensajes de estado con formato fijo. Sirve también como bitácora para el pitch.
4. **Guion de demo con marcadores** rellenados desde la ejecución real (`figures.mjs`) y una variante B. En vivo, esto evita el «¿y si falla?».
5. **Regla anti-invención:** toda cifra de pantalla viene de una herramienta o del dato (ADR 0008 del repo 1). Con un jurado, una cifra falsa te cuesta más que una cifra ausente.
6. **«Sabe que no sabe»:** cuando la confianza es baja, preguntar a una persona con opciones, y guardar la respuesta como memoria. Muy vendible en networking (ej. «¿es la misma persona?»).
7. **Plantilla de PR** con «Resumen / Cómo se ha comprobado / Sin verificar» y convención de commits `[KPI-n] type: subject`.
8. **Subagentes por modelo:** Sonnet implementa, Haiku mide y busca, el modelo grande orquesta (ya lo tienes en tu CLAUDE.md global).
9. **README con cifras primero**, capturas reales (no mockups), diagrama Mermaid de arquitectura y tabla «Limitaciones conocidas».

### 3.2 Adáptalo
- **Reglas deterministas + modelo solo para lo ambiguo.** En networking sirve para el grafo: cálculo de camino, solapes de empresas/historial, centralidad, puentes entre comunidades por código; Claude solo para razonar, explicar y redactar. Pero **a diferencia de ellos, aquí el jurado puntúa «buen uso de Claude»**: ellos mostraron 0 llamadas a modelo y eso les funcionó porque su nota era el evaluador. Vosotros tenéis que enseñar Claude trabajando en vivo y de forma visible (herramientas, MCP, razonamiento con evidencia).
- **MCP de solo lectura sobre el dataset** (como sus 32 herramientas): `get_person`, `shared_employers`, `shortest_path`, `survey_answers`, `companies_of`. Un asistente que llama a esas herramientas y cita el dato de origen cubre «profundidad técnica» y «uso real de los datos» a la vez.
- **Evidencia por recomendación:** «te conviene hablar con X porque coincidisteis en Y de 2019 a 2022 y respondió Z en la encuesta». Es su «regla + evidencia» trasladado.
- **Holdout propio:** con 200 encuestas, reserva 30-40 para medir (p. ej. ¿predice el sistema la respuesta «con quién quiero conectar»?). Una métrica honesta en el pitch vale mucho.
- **Cola «Te necesitan»** → «Para ti hoy»: acciones sugeridas con borrador de mensaje (no enviado), que el usuario revisa. Igual que sus correos que no salen.

### 3.3 No lo copies
- La escala y la densidad de documentación (más de 100 documentos en el repo 1). En 48 h, 6-8 documentos útiles bastan.
- Las 9-16 pantallas. Para 25 % de negocio y 25 % de pitch, 3-4 pantallas con un recorrido pulido valen más.
- El proceso nocturno con tres sesiones sin supervisión: les costó dos reinicios y trabajo sin commit. Limitad paralelismo (máx. 3 agentes), commit WIP frecuente y una medición pesada a la vez.
- Nada de negocio en sus repos: no hay propuesta de valor, precio ni mercado. El 25 % de negocio hay que construirlo aparte (ver sección 4).

## 4. Plan de 48 h inspirado en ellos (propuesta mía, no sale de los repos)
- **H0-H3:** leer el reto y el dataset; escribir `PROBLEM.md`, `CONTRACT.md`, `CLAUDE.md` y `STATUS.md`; decidir la métrica honesta (holdout) y el «momento wow» de la demo. Montar el repo con CI mínimo y mock de la API.
- **H3-H20:** backend de datos (carga, grafo, reglas) + MCP de solo lectura + front en paralelo contra el contrato. Primera demo extremo a extremo antes de H16, aunque sea fea.
- **H20-H32:** integrar Claude (razonamiento con herramientas, explicaciones citadas, borradores), caso «no sé, pregunto». Medir contra el holdout.
- **H32-H40:** pulido de 3-4 pantallas, capturas reales, guion de demo con marcadores, variante B.
- **H40-H48:** congelar reglas (como su `freeze-final`), ensayo cronometrado, README con cifras primero, guion de pitch (problema, usuario, demo, negocio, equipo). Una persona ensaya la demo sin tocar código.
- **Negocio (25 %):** una página de 1 pantalla con usuario, dolor, precio, canal y por qué ahora; cifras solo con fuente. **Pitch (25 %):** estructura del `DEMO.md` (8 pasos con tiempo y frase).

## 5. Lecturas concretas del repo para copiar plantillas
- Repo 2: `CLAUDE.md`, `docs/briefs/backend.md`, `docs/PLAN.md` (§0, §2.1, §3), `docs/STATUS.md`, `docs/DEMO.md`, `docs/SUBMISSION.md`, `docs/FINAL_RUNBOOK.md`, `.github/pull_request_template.md`.
- Repo 1: `README.md` (estructura de presentación), `app/CONTRACT.md`, `docs/adr/0007` y `0008` (asistente de solo lectura y cifras copiadas), `docs/design/chat-agent*.md`, `evals/assistant/README.md`, `AGENTS.md` raíz.

## 6. Límites de este análisis
- No he ejecutado ningún código ni medido nada: todas las cifras salen de los README y STATUS de los propios repos.
- No he visto slides ni vídeo del pitch (no están en los repos). No sé qué dijeron en el escenario ni cómo puntuó el jurado.
- El puesto del repo 2 no está confirmado.
- Los repos son de un equipo que usó Codex/OpenAI en el repo 1 y Claude Code en el repo 2; no es una comparación controlada.
