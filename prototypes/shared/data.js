// Demo data for the ReiNet prototypes.
// Source: challenge kit dataset (kit/csv), checked on 2026-12-12. Survey answers are simulated.
// Items marked provisional: true stand in for what will come from the events/jobs API.
window.REINET = {
  me: {
    id: "R097",
    name: "Claudia G.",
    role: "Programadora de videojuegos",
    detail: "Unreal · media jornada en Estudio Cadelo + encargos freelance",
    city: "Madrid",
    seniority: "Junior",
    years: 8,
    goal: "Un puesto a jornada completa en un estudio más grande",
    offers: ["Revisar CV, portfolio o perfil", "Mentoría: programar videojuegos sin carrera, viniendo de hostelería"],
    asks: ["Gente de dentro de estudios de Madrid", "Preparar la prueba técnica", "Mentora senior de Unreal"],
  },

  // Claudia's 9 declared relations (relaciones.csv) with momentum signals (respuestas.csv)
  contacts: [
    { id: "R076", name: "Sergio T.", role: "Jefe de producción audiovisual", rel: "Eventos del sector", since: 2019, last: "Este mes", ring: 0, closeness: "Media", trust: "Sí",
      momentum: ["Aviso de disponible activado", "Colabora en Estudio Linmovia desde 2022"], inbox: "1-5 / mes",
      answers: "«Que sea del gremio y vaya al grano: qué necesita y para cuándo.»" },
    { id: "R171", name: "Pilar C.", role: "Directora comercial, consultora jurídica", rel: "Amigos de la ciudad", since: 2024, last: "Este mes", ring: 0, closeness: "Media", trust: "Sí",
      momentum: ["Su empresa probablemente se venda", "Piensa en ir por libre"], inbox: "21-50 / mes" },
    { id: "R081", name: "Joaquín G.", role: "Responsable de comunicación, fundación", rel: "Eventos del sector", since: 2020, last: "Hace 1-6 meses", ring: 1, closeness: "Débil", trust: "Quizá",
      momentum: ["Puesto nuevo (abr 2026)"], inbox: "6-20 / mes",
      answers: "«Dos líneas, qué quieren y por qué yo.»" },
    { id: "R026", name: "Lucía P.", role: "Consultora de estrategia", rel: "Amigos de la ciudad", since: 2024, last: "Hace 1-6 meses", ring: 1, closeness: "Débil", trust: "No",
      momentum: ["Volvió a Madrid a finales de 2025"], inbox: "1-5 / mes" },
    { id: "R095", name: "Adrián L.", role: "Cofundador de estudio indie (Quarnovia)", rel: "Eventos del sector", since: 2023, last: "Hace 6-12 meses", ring: 2, closeness: "Débil", trust: "Quizá",
      momentum: ["Contrata en los próximos 6 meses", "Terminando su primer juego"], inbox: "6-20 / mes",
      answers: "«Si es otro dev indie, siempre, aunque tarde un poco.»" },
    { id: "R006", name: "Rubén L.", role: "Desarrollador backend", rel: "Amigos de la ciudad", since: 2014, last: "Hace 6-12 meses", ring: 2, closeness: "Débil", trust: "No",
      momentum: ["Abierto a oportunidades", "Dos procesos con grandes tecnológicas en 2026"], inbox: "6-20 / mes" },
    { id: "R082", name: "Lucía V.", role: "Redactora freelance", rel: "Eventos del sector", since: 2019, last: "Hace 6-12 meses", ring: 2, closeness: "Débil", trust: "No",
      momentum: ["Duda entre prensa y comunicación corporativa"], inbox: "6-20 / mes" },
    { id: "R041", name: "Rocío M.", role: "Asesora financiera", rel: "Contacto online", since: 2023, last: "Hace 6-12 meses", ring: 2, closeness: "Débil", trust: "No",
      momentum: ["Más responsabilidad en una asociación de emprendedores"], inbox: "6-20 / mes" },
    { id: "R197", name: "Iván O.", role: "Sin empleo (antes, tienda de telefonía)", rel: "Contacto online", since: 2024, last: "Hace 1-3 años", ring: 3, closeness: "Débil", trust: "No",
      momentum: ["Cerraron su tienda en octubre"], inbox: "1-5 / mes" },
  ],

  targets: [
    { id: "E235", name: "Estudio Linmovia", desc: "Estudio de audio y podcasts", size: "< 50", city: "Madrid", mine: true },
    { id: "E045", name: "Pléyade Games", desc: "Estudio de videojuegos mediano", size: "50-250", city: "Varias ciudades", mine: true },
  ],

  // Paths found in relaciones.csv + historial_laboral.csv
  paths: {
    E235: [
      { hops: ["Claudia", "Sergio T."], bridge: "R076", insider: "Sergio T. — colaborador desde 2022",
        trust: ["Sí"], last: "Este mes", heat: 5,
        why: "Os visteis este mes y te ayudaría (confianza: sí). Colabora en Linmovia: sabe quién decide.",
        momentum: "Tiene el aviso de disponible activado: le viene bien que le revisen el portfolio." },
      { hops: ["Claudia", "Joaquín G.", "Sergio T."], bridge: "R081", insider: "Sergio T. — colaborador desde 2022",
        trust: ["Quizá", "Sí"], last: "Hace 1-6 meses", heat: 3,
        why: "Joaquín y Sergio se tienen confianza. Contigo es «quizá»: pide poco y concreto.",
        momentum: "Estrena puesto (abr 2026): mejor algo corto." },
      { hops: ["Claudia", "Adrián L.", "Sergio T."], bridge: "R095", insider: "Sergio T. — colaborador desde 2022",
        trust: ["Quizá", "Sí"], last: "Hace 6-12 meses", heat: 2,
        why: "Adrián es dev indie como tú y conoce bien a Sergio. Hace casi un año que no habláis.",
        momentum: "Contrata en 6 meses: retomar el contacto te sirve dos veces." },
    ],
    E045: [],
  },

  // "Al momento": 2 connections, 2 events, 3 jobs
  drop: {
    connections: [
      { id: "R095", name: "Adrián L.", line: "Cofundador de estudio indie · Madrid", why: "Contrata en 6 meses. Os conocéis de eventos del sector (2023).", act: "Retomar" },
      { id: "R006", name: "Rubén L.", line: "Desarrollador backend · Madrid", why: "Ha pasado dos pruebas técnicas de grandes tecnológicas este año. Ofrece preparar entrevistas.", act: "Pedir 20 min" },
    ],
    events: [
      { name: "Encuentro de Cultura, medios y diseño", where: "Madrid", why: "Es donde conociste a Sergio, Joaquín, Adrián y Lucía V.", provisional: true },
      { name: "Asociación de mujeres en la industria del videojuego", where: "Madrid", why: "Ya eres socia. Sergio y Adrián van a eventos del sector.", provisional: true },
    ],
    jobs: [
      { company: "Estudio Quarnovia", role: "Programación de videojuegos", when: "Próximos 6 meses", via: "Adrián L., cofundador · 1 salto", provisional: true },
      { company: "Bransera", role: "Equipo de ingeniería", when: "Ahora", via: "Diego F., CTO · 3 saltos", provisional: true },
      { company: "Pléyade Games", role: "Tu empresa objetivo", when: "Sin datos", via: "Pendiente de la API", provisional: true },
    ],
  },

  ledger: [
    { what: "Revisaste el portfolio de una chica que empieza en Unreal", pts: 10, kind: "dado", when: "nov" },
    { what: "Rubén L. te pasó una prueba técnica de ejemplo", pts: 0, kind: "recibido", when: "sep" },
    { what: "Fuiste al encuentro de mujeres en videojuegos", pts: 10, kind: "hecho", when: "oct" },
  ],
};
