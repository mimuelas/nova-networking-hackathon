// ReiNet app prototype. Flow from Alex's reinet-prototipo branch (start → import → decks → draft),
// with the brand book's bridge flow (ask → the bridge answers without an account → double yes).
// Data: window.REINET, same shape as reinet/web/data.js (Alex's engine).
(function () {
  const D = window.REINET;
  const app = document.getElementById("app");
  const phone = document.querySelector(".phone");

  // ---------- helpers ----------
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const first = (n) => String(n || "").split(" ")[0];
  const initials = (n) => String(n || "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  // Photo of a real person (jury, team) if we have one; initials otherwise. Dataset people never get one.
  const FOTOS = window.REINET_FOTOS || {};
  const face = (id, nombre, cls) => {
    const url = FOTOS[id];
    const ini = esc(initials(nombre));
    return url
      ? `<span class="${cls} has-photo" data-ini="${ini}"><img src="${esc(url)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.classList.remove('has-photo');this.parentNode.textContent=this.parentNode.dataset.ini"></span>`
      : `<span class="${cls}">${ini}</span>`;
  };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const vibrate = (ms) => navigator.vibrate && navigator.vibrate(ms);
  const now = () => new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
  const SRC = { dataset: "Dataset · simulado", luma: "Luma", "perfil público": "Perfil público", preparado: "Preparado", ficticio: "Ficticio" };
  const src = (s) => SRC[s] || s || "";
  const icon = {
    back: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M10 3 5 8l5 5"/></svg>',
    chev: '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m6 3 5 5-5 5"/></svg>',
    down: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m3 6 5 5 5-5"/></svg>',
    out: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 3h7v7M13 3 4 12"/></svg>',
  };

  const DECKS = {
    reactivar: { name: "Reactivar", hint: "Gente que ya conoces y con la que no hablas hace tiempo. Solo sale si hay un motivo para escribir hoy." },
    conocer: { name: "Conocer", hint: "Quién está dentro de las empresas que quieres, y quién te lo puede presentar." },
    rutas: { name: "Rutas", hint: "Gente que ya hizo el camino que quieres, etapa a etapa." },
    eventos: { name: "Eventos", hint: "Eventos de Luma de esta semana en Madrid que encajan contigo." },
    recruiter: { name: "Perfiles", hint: "" },
    freelance: { name: "Freelance", hint: "" },
    ponentes: { name: "Ponentes", hint: "" },
  };

  const TAB_ICONS = [
    '<svg viewBox="0 0 22 22" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11a7 7 0 0 1 12.4-4.4M18 11a7 7 0 0 1-12.4 4.4"/><path d="M16.6 3v3.8h-3.8M5.4 19v-3.8h3.8"/></svg>',
    '<svg viewBox="0 0 22 22" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5" cy="11" r="2.2"/><circle cx="11" cy="11" r="2.2"/><circle cx="17" cy="11" r="2.2"/><path d="M7.2 11h1.6M13.2 11h1.6"/></svg>',
    '<svg viewBox="0 0 22 22" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5" cy="17" r="2"/><circle cx="17" cy="5" r="2"/><path d="M6.8 16C12 14.5 9 8 15.2 6"/></svg>',
    '<svg viewBox="0 0 22 22" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="15" height="13.5" rx="3"/><path d="M3.5 9.5h15M8 3v4M14 3v4"/></svg>',
  ];

  const state = { idx: {}, flows: {}, toastT: 0 };

  function toast(text) {
    let t = $(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
    t.textContent = text;
    t.classList.add("on");
    clearTimeout(state.toastT);
    state.toastT = setTimeout(() => t.classList.remove("on"), 2200);
  }

  function mount(html, mood) {
    phone.dataset.mood = mood;
    app.innerHTML = html;
    const v = app.firstElementChild;
    if (v) v.classList.add("enter");
    window.scrollTo(0, 0);
  }

  function go(hash) { location.hash = hash; }

  function feedOf(pid) { return D.feeds[pid]; }
  function cardOf(pid, cardId) {
    const f = feedOf(pid);
    for (const list of Object.values(f.barajas)) for (const c of list) if (c.id === cardId) return c;
    return null;
  }

  // ---------- 00 · splash: the wordmark fades in, then the app opens ----------
  function viewSplash() {
    mount(`
      <section class="view splash" id="splash" aria-label="ReiNet">
        <svg class="mark" viewBox="0 0 220 140" aria-hidden="true">
          <circle class="ring l" cx="72.5" cy="70" r="60"/>
          <circle class="ring r" cx="147.5" cy="70" r="60"/>
          <circle class="spark" cx="110" cy="70" r="14.5"/>
        </svg>
        <span class="wordmark">ReiNet</span>
      </section>`, "start");
    const s = $("#splash");
    let done = false;
    const leave = () => {
      if (done || !document.body.contains(s)) return;
      done = true;
      s.classList.add("out");
      setTimeout(() => go("#/entrar"), 220);
    };
    s.addEventListener("click", leave);
    setTimeout(leave, 2000);
  }

  // ---------- 01 · start: search yourself among the challenge people ----------
  const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  function people() {
    return D.selector.map((p) => ({ id: p.id, nombre: p.nombre, sub: `${p.rol} · ${p.ciudad}`, grupo: "Persona del reto" }))
      .concat(D.prep.map((p) => ({ id: p.id, nombre: p.nombre, sub: p.grupo === "jurado" ? `${p.cargo} · ${p.empresa}` : p.cargo, grupo: p.grupo === "jurado" ? "Jurado" : "Equipo" })));
  }
  // Start headline: the end of the sentence types itself, erases and changes
  const NEXT = ["tu próximo cofounder", "tu próxima compañera de trabajo", "tu próximo empleado", "tu próxima mentora", "tu próximo cliente", "tu próxima socia", "tu próximo compañero de trabajo"];
  function typewriter(el) {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, n = NEXT[0].length, dir = 0;
    const step = () => {
      if (!document.body.contains(el)) return;
      const word = NEXT[w];
      if (still) { w = (w + 1) % NEXT.length; el.textContent = NEXT[w]; return setTimeout(step, 2000); }
      if (dir === 0) { dir = -1; return setTimeout(step, 1500); }          // hold the full phrase
      n += dir;
      el.textContent = word.slice(0, n);
      if (dir < 0 && n <= 0) { w = (w + 1) % NEXT.length; dir = 1; return setTimeout(step, 260); }
      if (dir > 0 && n >= NEXT[w].length) { dir = 0; return setTimeout(step, 10); }
      setTimeout(step, dir < 0 ? 28 : 55);
    };
    el.textContent = NEXT[0];
    setTimeout(step, 900);
  }

  function viewStart() {
    const all = people();
    mount(`
      <section class="view start">
        <div class="start-c">
        <span class="wordmark">ReiNet</span>
        <h1 class="display">Haz crecer tu red.</h1>
        <p class="typer">En cuestión de segundos, te encontramos a<br><span class="tw"><span id="tw" aria-hidden="true"></span><i class="caret"></i></span><span class="sr">tu próximo cofounder, compañero de trabajo o empleado.</span></p>
        <div class="search">
          <label class="sr" for="q">Entra como alguien del reto: busca tu nombre</label>
          <div class="search-box">
            <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="9" cy="9" r="6"/><path d="m14 14 4 4"/></svg>
            <input id="q" type="search" autocomplete="off" spellcheck="false" placeholder="Busca tu nombre, rol o empresa" aria-controls="res" aria-autocomplete="list">
            <button class="clear" type="button" id="clear" aria-label="Borrar" hidden><svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8"/></svg></button>
          </div>
          <div class="dd" id="res" role="listbox" aria-label="Personas del reto" hidden></div>
        </div>
        </div>
        <p class="foot"><button class="linkish" type="button" data-go="#/generando/EMPRESA">Buscar perfiles como empresa</button></p>
        <p class="foot note">Datos del reto con respuestas simuladas. Eventos de Luma reales, consultados el 12/12.</p>
      </section>`, "start");
    typewriter($("#tw"));
    const q = $("#q"), res = $("#res"), clear = $("#clear");
    // names first (any word starting with what you type), then role or company from 3 letters
    const find = (t) => {
      const words = (x) => norm(x).split(/[\s.·,()-]+/);
      const byName = all.filter((p) => words(p.nombre).some((w) => w.startsWith(t)) || norm(p.nombre).startsWith(t));
      const byRest = t.length < 3 ? [] : all.filter((p) => !byName.includes(p) && words(`${p.sub} ${p.grupo}`).some((w) => w.startsWith(t)));
      return byName.concat(byRest).slice(0, 5);
    };
    const tag = (p) => (p.grupo === "Persona del reto" ? "" : `<span class="tag">${esc(p.grupo)}</span>`);
    const render = () => {
      const t = norm(q.value.trim());
      clear.hidden = !q.value;
      if (!t) { res.hidden = true; res.innerHTML = ""; return; }
      const hits = find(t);
      res.innerHTML = hits.length
        ? hits.map((p) => `
          <button class="dd-item" type="button" role="option" data-go="#/conectar/${esc(p.id)}">
            ${face(p.id, p.nombre, "dd-av")}
            <span class="dd-txt"><span class="dd-name">${esc(p.nombre)}</span><span class="dd-sub">${esc(p.sub)}</span></span>
            ${tag(p)}
          </button>`).join("")
        : `<p class="dd-none">Nadie con ese nombre en el reto.</p>`;
      if (res.hidden) { res.hidden = false; res.classList.remove("in"); void res.offsetWidth; res.classList.add("in"); }
    };
    q.addEventListener("input", render);
    clear.addEventListener("click", () => { q.value = ""; render(); q.focus(); });
    q.addEventListener("keydown", (e) => {
      const first_ = $(".dd-item", res);
      if (e.key === "Enter" && first_) { e.preventDefault(); first_.click(); }
      if (e.key === "ArrowDown" && first_) { e.preventDefault(); first_.focus(); }
      if (e.key === "Escape") { q.value = ""; render(); }
    });
    res.addEventListener("keydown", (e) => {
      const items = $$(".dd-item", res), i = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown" && i < items.length - 1) { e.preventDefault(); items[i + 1].focus(); }
      if (e.key === "ArrowUp") { e.preventDefault(); (i > 0 ? items[i - 1] : q).focus(); }
      if (e.key === "Escape") { q.focus(); }
    });
  }

  // ---------- 02 · connect your profile (mock) ----------
  const OPTS = [
    ["cv", "Sube tu CV", "PDF o Word", "Listo · cv.pdf", '<path d="M6 3h6l4 4v10H6z"/><path d="M12 3v4h4M9 12l2-2 2 2M11 10v5"/>'],
    ["li", "Genera tu CV desde LinkedIn", "Con tu sesión, vía Unipile", "Listo · 4 experiencias", '<rect x="3.5" y="3.5" width="13" height="13" rx="3"/><path d="M7 9v4M7 6.6v.1M10 13v-4m0 1.6c0-1 1-1.6 2-1.6s1.6.6 1.6 1.8V13"/>'],
    ["nova", "Conecta Nova o Shakers", "Tu perfil de talento, por su MCP", "Conectado", '<path d="M8 3v4M12 3v4M6 7h8v3a4 4 0 0 1-8 0zM10 14v3"/>'],
    ["ai", "Conecta tu Claude o ChatGPT", "Lo que ya sabe de ti, por MCP", "Conectado", '<path d="M10 3v14M3 10h14M5 5l10 10M15 5 5 15"/>'],
  ];
  function viewConnect(pid) {
    const f = feedOf(pid);
    if (!f) return go("#/entrar");
    const ready = new Set();
    const opt = ([k, t, d, , path]) => `
      <button class="opt" type="button" data-k="${k}" aria-pressed="false">
        <span class="ic"><svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg></span>
        <span><span class="t">${esc(t)}</span><span class="d">${esc(d)}</span></span>
        <span class="st"><span class="dot"></span><span class="sl">Añadir</span></span>
      </button>`;
    mount(`
      <section class="view connect">
        <div class="top flush"><button class="back" type="button" data-go="#/entrar" aria-label="Volver">${icon.back}</button></div>
        <h1 class="title">Hola, ${esc(first(f.quien.nombre))}. Conecta tu perfil</h1>
        <p class="sub">Elige una o varias. Es una demo: no sale nada de tu móvil.</p>
        <div class="url">
          <label class="label" for="url">Pega tu LinkedIn o tu web</label>
          <div class="search-box"><input id="url" type="url" inputmode="url" autocomplete="off" placeholder="linkedin.com/in/…"><button class="key sm" type="button" id="addUrl">Añadir</button></div>
        </div>
        <div class="opts">${OPTS.map(opt).join("")}</div>
        <div class="actions one" style="margin-left:calc(var(--pad) * -1);margin-right:calc(var(--pad) * -1)">
          <button class="key primary block" type="button" id="gen" disabled>Generar mis conexiones</button>
        </div>
      </section>`, "connect");
    const gen = $("#gen");
    const mark = (el, label) => {
      el.classList.add("wait");
      setTimeout(() => {
        el.classList.remove("wait"); el.classList.add("ok");
        el.setAttribute("aria-pressed", "true");
        $(".sl", el) && ($(".sl", el).textContent = label);
        ready.add(el.dataset.k || "url"); gen.disabled = false; vibrate(8);
      }, 320);
    };
    $$(".opt").forEach((b) => b.addEventListener("click", () => {
      if (b.classList.contains("ok") || b.classList.contains("wait")) return;
      mark(b, OPTS.find((o) => o[0] === b.dataset.k)[3]);
    }));
    $("#addUrl").addEventListener("click", () => {
      const u = $("#url");
      if (!u.value.trim()) u.value = `linkedin.com/in/${norm(first(f.quien.nombre))}`;
      const box = u.closest(".search-box");
      box.classList.add("ok");
      $("#addUrl").textContent = "Listo";
      ready.add("url"); gen.disabled = false; vibrate(8);
    });
    gen.addEventListener("click", () => { state.connected = [...ready]; go(`#/generando/${pid}`); });
  }

  // ---------- 03 · generating your connections ----------
  function viewGenerating(pid) {
    const f = feedOf(pid);
    if (!f) return go("#/entrar");
    const isCompany = pid === "EMPRESA";
    // one line under the loader, naming the tool being connected right now
    const TOOL = { url: "Leyendo tu LinkedIn", cv: "Leyendo tu CV", li: "Generando tu CV desde LinkedIn", nova: "Conectando con Nova y Shakers", ai: "Conectando con tu Claude" };
    const picked = (state.connected || []).map((k) => TOOL[k]).filter(Boolean);
    const steps = isCompany
      ? ["Conectando Claude", "Leyendo las búsquedas", "Mirando perfiles del reto", "Viendo cómo prefiere cada uno que le escriban"]
      : ["Conectando Claude", ...picked.filter((t) => t !== TOOL.ai), "Sacando tus intereses", "Buscando quién te puede presentar", "Cruzando eventos de Luma"];
    mount(`
      <section class="view gen">
        <div class="gen-in">
          <h1 class="title">${isCompany ? "Estamos preparando tu búsqueda" : "Estamos generando tus conexiones"}</h1>
          <div class="loader" role="progressbar" aria-label="Progreso" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i id="bar"></i></div>
          <p class="gen-line" id="line" aria-live="polite"></p>
        </div>
      </section>`, "connect");
    const line = $("#line"), bar = $("#bar"), pb = $(".loader");
    const STEP = 440;
    let i = 0;
    const tick = () => {
      if (!document.body.contains(bar)) return;
      const pct = Math.round(((i + 1) / steps.length) * 100);
      bar.style.width = `${pct}%`; pb.setAttribute("aria-valuenow", String(pct));
      line.classList.add("out");
      const cur = i;
      setTimeout(() => { line.textContent = `${steps[cur]}…`; line.classList.remove("out"); }, cur ? 120 : 0);
      i++;
      if (i < steps.length) setTimeout(tick, STEP);
      else setTimeout(() => go(`#/feed/${pid}/${Object.keys(f.barajas)[0]}`), STEP);
    };
    tick();
  }

  // ---------- 04 · feed ----------
  // you ── (bridge) ── person: dashed = long time without talking, dotted = cold, middle dot = two hops
  function pathSvgSafe(kind) {
    const dash = { dashed: 'stroke-dasharray="6 6"', dotted: 'stroke-dasharray="1.5 6" stroke-linecap="round"', solid: "" }[kind.line];
    return `<svg viewBox="0 0 300 22" preserveAspectRatio="none" aria-hidden="true">
      <line x1="7" y1="11" x2="293" y2="11" stroke="#111110" stroke-width="1.5" vector-effect="non-scaling-stroke" ${dash}/></svg>
      <div style="position:relative;height:0">
        <span style="position:absolute;left:0;top:-17px;width:12px;height:12px;border-radius:50%;background:#faf9f6;border:1.5px solid #111110"></span>
        ${kind.via ? '<span style="position:absolute;left:calc(50% - 6px);top:-17px;width:12px;height:12px;border-radius:50%;background:#faf9f6;border:1.5px solid #111110"></span>' : ""}
        <span style="position:absolute;right:0;top:-18px;width:14px;height:14px;border-radius:50%;background:#111110"></span>
      </div>`;
  }

  function pathFor(card, deck, isPrep) {
    const p = card.persona;
    const name = first(p.nombre);
    if (deck === "conocer") {
      if (card.camino === "dos_saltos") {
        const via = card.contexto.find((x) => x.tipo === "dos_saltos").via;
        return { line: "solid", via: true, mid: `Te presenta ${first(via.nombre)}`, end: name };
      }
      if (card.camino === "directo") return { line: "solid", mid: "Ya os conocéis", end: name };
      return { line: "dotted", mid: "En frío", end: name };
    }
    if (deck === "reactivar") {
      if (isPrep) return { line: "dashed", mid: "Coincidís en el hackathon", end: name };
      return { line: "dashed", mid: card.titular.replace(" que no habláis", " sin hablar"), end: name };
    }
    return { line: "dotted", mid: "No os conocéis", end: name };
  }

  function factsFor(card) {
    const rows = [];
    const top = card.por_que || card.titular;
    (card.motivos || []).forEach((m) => { if (m.texto !== top && !top.endsWith(m.texto.toLowerCase())) rows.push({ v: m.texto, s: src(m.fuente) }); });
    (card.contexto || []).forEach((c) => { if (c.tipo !== "dos_saltos" && c.tipo !== "frio") rows.push({ v: c.texto, s: src(c.fuente) }); });
    return rows;
  }

  function socialRows(p) {
    const s = p.social || {};
    const out = [];
    const add = (k, label) => {
      const x = s[k];
      if (!x) return;
      const val = x.valor ? (x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.valor)}</a>` : esc(x.valor)) : '<span class="muted">No lo publica</span>';
      out.push({ v: `${label}: ${val}`, s: src(x.fuente), raw: true });
    };
    add("linkedin", "LinkedIn"); add("web", "Web"); add("email", "Correo"); add("instagram", "Instagram"); add("zona", "Zona");
    (s.publica || []).forEach((x) => out.push({ v: esc(x.texto), s: src(x.fuente), raw: true }));
    (s.en_comun || []).forEach((x) => out.push({ v: `En común: ${esc(x.texto || x)}`, s: src(x.fuente), raw: true }));
    return out;
  }

  const factHtml = (r) => `<div class="fact"><span class="v">${r.raw ? r.v : esc(r.v)}</span><span class="s">${esc(r.s)}</span></div>`;

  function cardHtml(pid, deck, card, i, n) {
    const isPrep = pid.startsWith("J-") || pid.startsWith("T-");
    const counter = `<span class="label num">${i + 1} de ${n}</span>`;
    if (deck === "eventos") {
      const e = card.evento;
      const d = new Date(e.inicio);
      const mon = d.toLocaleDateString("es-ES", { month: "short", timeZone: "Europe/Madrid" }).replace(".", "");
      const day = d.toLocaleDateString("es-ES", { day: "numeric", timeZone: "Europe/Madrid" });
      const when = d.toLocaleDateString("es-ES", { weekday: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });
      return `
        <div class="card-top"><span class="label">${esc(card.por_que)}</span>${counter}</div>
        <h2 class="title">${esc(e.nombre)}</h2>
        <div class="when"><div class="cal"><div class="m">${esc(mon)}</div><div class="d num">${esc(day)}</div></div>
          <div><div class="h3" style="text-transform:capitalize">${esc(when)}</div><div class="muted small">${esc(e.lugar)}</div></div></div>
        <div class="facts">
          ${factHtml({ v: `${e.inscritos} inscritos · ${e.gratis ? "gratis" : "de pago"}${e.aprobacion ? " · con aprobación" : ""}`, s: "Luma" })}
          ${e.anfitriones && e.anfitriones.length ? factHtml({ v: `Organiza ${e.anfitriones.join(", ")}`, s: "Luma" }) : ""}
          ${(card.motivos || []).map((m) => factHtml({ v: m.texto, s: src(m.fuente) })).join("")}
        </div>`;
    }
    const p = card.persona;
    const meta = [p.rol, p.empresa, p.ciudad].filter(Boolean).join(" · ");
    let facts = factsFor(card);
    const same = facts.length && facts.every((r) => r.s === facts[0].s) ? facts[0].s : "";
    if (same) facts = facts.map((r) => ({ ...r, s: "" }));
    const visible = facts.slice(0, 3);
    const hidden = facts.slice(3).concat(socialRows(p));
    let middle = "";
    if (deck === "rutas") {
      middle = `<ol class="stages">${(card.etapas || []).map((s) => `<li><div class="p">${esc(s.puesto)}</div><div class="e num">${esc(s.empresa)} · ${esc((s.desde || "").slice(0, 4))}–${esc((s.hasta || "hoy").slice(0, 4))}</div></li>`).join("")}</ol>`;
    } else {
      const k = pathFor(card, deck, isPrep);
      middle = `<div class="path">${pathSvgSafe(k)}<div class="ends"><span>Tú</span><span class="mid">${esc(k.mid)}</span><span>${esc(k.end)}</span></div></div>`;
    }
    return `
      <div class="card-top"><span class="label">${esc(card.por_que || card.titular)}</span>${counter}</div>
      <h2 class="title">${esc(p.nombre)}</h2>
      <p class="meta">${esc(meta)}</p>
      ${middle}
      <div class="facts">${visible.map(factHtml).join("")}</div>
      ${same ? `<p class="source">Fuente: ${esc(same)}</p>` : ""}
      ${hidden.length ? `<button class="more" type="button" aria-expanded="false">Ver ficha ${icon.down}</button><div class="facts extra" hidden>${hidden.map(factHtml).join("")}</div>` : ""}`;
  }

  function primaryFor(deck, card) {
    if (deck === "eventos") return { label: "Ver en Luma", kind: "link", href: card.evento.url };
    const name = first(card.persona.nombre);
    if (deck === "conocer" && card.camino === "dos_saltos") {
      const via = card.contexto.find((x) => x.tipo === "dos_saltos").via;
      return { label: `Pedir a ${first(via.nombre)}`, kind: "ask" };
    }
    if (deck === "rutas") return { label: `Preguntar a ${name}`, kind: "draft" };
    return { label: `Escribir a ${name}`, kind: "draft" };
  }

  function viewFeed(pid, deck) {
    const f = feedOf(pid);
    if (!f) return go("#/entrar");
    const decks = Object.keys(f.barajas);
    if (!decks.includes(deck)) deck = decks[0];
    const q = f.quien;
    const isCompany = pid === "EMPRESA";
    const isPrep = pid.startsWith("J-") || pid.startsWith("T-");
    const hint = isPrep && deck === "reactivar" ? "Gente con la que coincides en el hackathon, y por qué escribirle antes." : isCompany && f.busquedas ? `Búsqueda de ejemplo: «${f.busquedas[deck].consulta}»${f.busquedas[deck].ciudad ? ` en ${f.busquedas[deck].ciudad}` : ""}. Cada perfil dice cómo prefiere que le escriban.` : DECKS[deck].hint;
    const label = (k) => (isCompany && f.busquedas ? f.busquedas[k].quien : DECKS[k].name);
    const mood = isCompany ? "conocer" : deck;
    const cur = $(".feed");
    if (cur && cur.dataset.pid === pid) {
      // same person: keep the screen, swap the deck
      phone.dataset.mood = mood;
      $(".deck-title").textContent = label(deck);
      $(".deck-hint").textContent = hint;
      $$(".tabbar button").forEach((b) => b.toggleAttribute("aria-current", b.dataset.deck === deck));
      $$(".tabbar button[aria-current]").forEach((b) => b.setAttribute("aria-current", "page"));
      window.scrollTo(0, 0);
      return renderCard(pid, deck, true);
    }
    const tabs = decks.map((k, n) => `<button type="button" data-deck="${k}"${k === deck ? ' aria-current="page"' : ""}><span class="ic">${TAB_ICONS[n % TAB_ICONS.length]}${f.barajas[k].length ? `<span class="c">${f.barajas[k].length}</span>` : ""}</span><span>${esc(label(k))}</span></button>`).join("");
    mount(`
      <section class="view feed" data-pid="${esc(pid)}" style="padding:0">
        <div class="top">
          <button class="back" type="button" data-go="#/entrar" aria-label="Volver">${icon.back}</button>
          <div class="who grow">${face(pid, q.nombre, "avatar")}<span style="min-width:0"><div class="name">${esc(q.nombre)}</div><div class="role">${esc(q.rol || q.cargo || "")}</div></span></div>
        </div>
        <div class="deck-head"><h1 class="title deck-title">${esc(label(deck))}</h1><p class="deck-hint">${esc(hint)}</p></div>
        <div class="stack" id="stack"></div>
        <div class="actions" id="acts"></div>
        <nav class="tabbar" style="--n:${decks.length}" aria-label="Barajas">${tabs}</nav>
      </section>`, mood);
    $$(".tabbar button").forEach((b) => b.addEventListener("click", () => { vibrate(6); go(`#/feed/${pid}/${b.dataset.deck}`); }));
    renderCard(pid, deck, true);
  }

  function renderCard(pid, deck, first_) {
    const list = feedOf(pid).barajas[deck];
    const key = `${pid}/${deck}`;
    const i = state.idx[key] || 0;
    const stack = $("#stack");
    const acts = $("#acts");
    if (!list.length || i >= list.length) {
      stack.innerHTML = `<div class="empty"><h2 class="title">${list.length ? `Has visto todo en ${esc(DECKS[deck].name)}.` : "Aquí no hay nada hoy."}</h2>
        <p class="body">${list.length ? "Mañana habrá más, si hay un motivo para escribir." : "Mejor nada que relleno: solo sale lo que tiene un motivo comprobable."}</p></div>`;
      acts.className = "actions one";
      acts.innerHTML = list.length ? `<button class="key block" type="button" id="again">Volver a verlas</button>` : "";
      const a = $("#again"); if (a) a.addEventListener("click", () => { state.idx[key] = 0; renderCard(pid, deck); });
      return;
    }
    const card = list[i];
    stack.innerHTML = `<article class="card in" id="card">${cardHtml(pid, deck, card, i, list.length)}</article>`;
    const pr = primaryFor(deck, card);
    acts.className = "actions";
    acts.innerHTML = `<button class="key" type="button" id="pass">Pasar</button>` +
      (pr.kind === "link"
        ? `<a class="key primary" id="primary" href="${esc(pr.href)}" target="_blank" rel="noopener">${esc(pr.label)} ${icon.out}</a>`
        : `<button class="key primary" type="button" id="primary">${esc(pr.label)}</button>`);
    const el = $("#card");
    const more = $(".more", el);
    if (more) more.addEventListener("click", () => {
      const x = $(".extra", el); x.hidden = !x.hidden; more.setAttribute("aria-expanded", String(!x.hidden));
      more.firstChild.textContent = x.hidden ? "Ver ficha " : "Ocultar ficha ";
    });
    const next = (dir) => {
      el.classList.add(dir === "right" ? "out-right" : "out-left");
      vibrate(8);
      setTimeout(() => { state.idx[key] = i + 1; renderCard(pid, deck); }, 200);
    };
    const doPrimary = () => {
      if (pr.kind === "draft") openDraft(pid, card, () => next("right"));
      if (pr.kind === "ask") openAsk(pid, card);
      if (pr.kind === "link") { window.open(pr.href, "_blank", "noopener"); next("right"); }
    };
    $("#pass").addEventListener("click", () => next("left"));
    if (pr.kind !== "link") $("#primary").addEventListener("click", doPrimary);
    else $("#primary").addEventListener("click", () => setTimeout(() => next("right"), 100));
    swipe(el, () => next("left"), doPrimary);
  }

  function swipe(el, onLeft, onRight) {
    let x0 = null, y0 = 0, dx = 0, id = null;
    el.addEventListener("pointerdown", (e) => {
      if (e.target.closest("a, button, textarea")) return;
      x0 = e.clientX; y0 = e.clientY; dx = 0; id = e.pointerId;
    });
    el.addEventListener("pointermove", (e) => {
      if (x0 === null || e.pointerId !== id) return;
      dx = e.clientX - x0;
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - y0)) return;
      el.setPointerCapture(id);
      el.classList.add("dragging");
      el.style.transform = `translateX(${dx}px) rotate(${dx / 28}deg)`;
    });
    const end = () => {
      if (x0 === null) return;
      el.classList.remove("dragging");
      const d = dx; x0 = null;
      if (d < -90) { el.style.transform = ""; onLeft(); }
      else if (d > 90) { el.style.transform = ""; onRight(); }
      else el.style.transform = "";
    };
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
  }

  // ---------- sheets ----------
  function sheet(html) {
    closeSheet(true);
    const scrim = document.createElement("div"); scrim.className = "scrim";
    const sh = document.createElement("div"); sh.className = "sheet"; sh.setAttribute("role", "dialog"); sh.setAttribute("aria-modal", "true");
    sh.innerHTML = `<div class="grab"></div>${html}`;
    document.body.append(scrim, sh);
    requestAnimationFrame(() => { scrim.classList.add("on"); sh.classList.add("on"); });
    scrim.addEventListener("click", () => closeSheet());
    return sh;
  }
  function closeSheet(instant) {
    const sh = $(".sheet"), sc = $(".scrim");
    if (!sh) return;
    if (instant) { sh.remove(); sc.remove(); return; }
    sh.classList.remove("on"); sc.classList.remove("on");
    setTimeout(() => { sh.remove(); sc.remove(); }, 450);
  }

  function openDraft(pid, card, after) {
    const p = card.persona;
    const step = card.primer_paso || {};
    const to = step.para || p.email || {};
    const sh = sheet(`
      <h2 class="title">Borrador para ${esc(first(p.nombre))}</h2>
      <p class="label">Escrito como escribes tú. Cámbialo lo que quieras.</p>
      <textarea class="field" id="draft">${esc(step.mensaje || "")}</textarea>
      <div class="to"><span>Para ${esc(to.valor || "—")}</span><span>${esc(src(to.tipo || to.fuente))}</span></div>
      <div class="actions-in"><button class="key quiet" type="button" id="keep">Seguir viendo</button><button class="key primary" type="button" id="copy">Copiar</button></div>
      <p class="note">Le llega de tu parte, no de ReiNet. Lo envías tú.</p>`);
    $("#keep", sh).addEventListener("click", () => closeSheet());
    $("#copy", sh).addEventListener("click", async () => {
      try { await navigator.clipboard.writeText($("#draft", sh).value); } catch (_) { /* clipboard blocked */ }
      toast("Copiado. Lo envías tú.");
      closeSheet();
      after && after();
    });
  }

  const REL = {
    "recruiter y candidato/a": "un proceso de selección",
    "amigos/as o conocidos/as de la ciudad": "la ciudad",
    "se conocieron en eventos o comunidades del sector": "eventos del sector",
    "excompañeros/as": "haber trabajado juntos",
    "contacto online sin trato": "internet, sin trato",
    "cliente o proveedor": "trabajar como cliente y proveedor",
    "compañeros/as de estudios": "estudiar juntos",
    "compañeros/as de trabajo ahora": "trabajar juntos",
  };
  const rel = (x) => REL[String(x).toLowerCase()] || x;
  const lowerFirst = (x) => x.charAt(0).toLowerCase() + x.slice(1);

  const OFFERS = ["Revisar su CV o perfil", "Presentarle a alguien de mi red", "Invitarle a un café"];
  const ASKS = ["Que me presente", "Que reenvíe mi mensaje"];

  function knowsFrom(card) {
    const c = card.contexto.find((x) => x.tipo === "dos_saltos");
    const m = (c.texto.match(/«([^»]+)»/g) || []).map((s) => s.slice(1, -1));
    return { via: c.via, me: rel(m[0] || ""), them: rel(m[1] || "") };
  }

  function askText(pid, card, ask, offer) {
    const me = feedOf(pid).quien;
    const k = knowsFrom(card);
    const p = card.persona;
    const what = ask === ASKS[0] ? `¿me presentarías a ${p.nombre}, de ${p.empresa}?` : `¿le reenviarías un mensaje mío a ${p.nombre}, de ${p.empresa}?`;
    return `Hola ${first(k.via.nombre)}: ${what} Me interesa ${p.empresa} y quiero hacerle dos preguntas concretas. A cambio, puedo ${lowerFirst(offer)}. Soy ${first(me.nombre)}.`;
  }

  function openAsk(pid, card) {
    const k = knowsFrom(card);
    const p = card.persona;
    const st = { ask: ASKS[0], offer: OFFERS[0], edited: false };
    const chips = (list, cur, name) => list.map((x) => `<button class="chip" type="button" data-${name}="${esc(x)}" aria-pressed="${x === cur}">${esc(x)}</button>`).join("");
    const sh = sheet(`
      <h2 class="title">Pedir a ${esc(first(k.via.nombre))} que te presente</h2>
      <p class="label">${esc(k.via.nombre)} conoce a ${esc(p.nombre)}, que está dentro de ${esc(p.empresa)}.</p>
      <div class="facts">
        ${factHtml({ v: `A ti te conoce de ${k.me}`, s: "Dataset · simulado" })}
        ${factHtml({ v: `A ${first(p.nombre)}, de ${k.them}`, s: "Dataset · simulado" })}
      </div>
      <div class="section"><span class="label">Pides</span><div class="chips" id="asks">${chips(ASKS, st.ask, "ask")}</div></div>
      <div class="section"><span class="label">Das a cambio</span><div class="chips" id="offers">${chips(OFFERS, st.offer, "offer")}</div></div>
      <textarea class="field" id="askdraft">${esc(askText(pid, card, st.ask, st.offer))}</textarea>
      <div class="actions-in"><button class="key quiet" type="button" id="cancel">Ahora no</button><button class="key primary" type="button" id="send">Enviar enlace a ${esc(first(k.via.nombre))}</button></div>
      <p class="note">Le llega un enlace y contesta sin cuenta. Si dice que no, nadie queda mal.</p>`);
    const ta = $("#askdraft", sh);
    ta.addEventListener("input", () => (st.edited = true));
    const pick = (attr, key) => (e) => {
      const b = e.target.closest(`[data-${attr}]`); if (!b) return;
      st[key] = b.dataset[attr];
      $$(`[data-${attr}]`, sh).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (!st.edited) ta.value = askText(pid, card, st.ask, st.offer);
    };
    $("#asks", sh).addEventListener("click", pick("ask", "ask"));
    $("#offers", sh).addEventListener("click", pick("offer", "offer"));
    $("#cancel", sh).addEventListener("click", () => closeSheet());
    $("#send", sh).addEventListener("click", () => {
      state.flows[card.id] = { status: "sent", sentAt: now(), offer: st.offer, ask: ta.value };
      vibrate(12);
      closeSheet();
      setTimeout(() => go(`#/espera/${pid}/${card.id}`), 250);
    });
  }

  // ---------- 03 · waiting for the bridge ----------
  function viewWait(pid, cardId) {
    const card = cardOf(pid, cardId);
    if (!card) return go("#/entrar");
    const fl = state.flows[cardId] || { status: "sent", sentAt: now() };
    const k = knowsFrom(card);
    const via = first(k.via.nombre);
    const target = first(card.persona.nombre);
    const st = fl.status;
    const steps = [
      ["Enlace enviado", fl.sentAt],
      [`${via} lo abre`, st !== "sent" ? fl.openAt : ""],
      [`${via} responde`, ["yes", "double", "later", "no"].includes(st) ? fl.answerAt : ""],
      ["Presentación enviada", ["yes", "double"].includes(st) ? fl.answerAt : ""],
      [`Doble sí con ${target}`, st === "double" ? fl.doubleAt : ""],
    ];
    const doneN = { sent: 1, yes: 4, double: 5, later: 3, no: 3 }[st] || 1;
    const li = steps.map(([t, time], i) => `<li class="${i < doneN ? (i === 4 ? "done yes" : "done") : i === doneN ? "now" : ""}"><span class="dot"></span><span>${esc(t)}</span><span class="t">${esc(time || "—")}</span></li>`).join("");
    let title = `Esperando a ${via}`, msg = "", cta = `<button class="key dark block" type="button" data-go="#/puente/${pid}/${cardId}">Ver lo que ve ${esc(via)}</button>`;
    if (st === "double") { title = "Doble sí"; msg = `<p class="body" style="margin-top:16px"><span class="led-dot"></span>${esc(target)} ha dicho que sí. Tienes su contacto y escribes tú.</p>`; cta = `<button class="key primary block" type="button" data-go="#/feed/${pid}/conocer">Volver a tu feed</button>`; }
    if (st === "later") { title = `${via} puede ${fl.when === "1 mes" ? "en un mes" : "en dos semanas"}`; msg = `<p class="body" style="margin-top:16px">Te lo recuerdo entonces. Mientras, hay más caminos.</p>`; cta = `<button class="key primary block" type="button" data-go="#/feed/${pid}/conocer">Buscar otro camino</button>`; }
    if (st === "no") { title = "Este camino no está disponible ahora"; msg = `<p class="body" style="margin-top:16px">No pasa nada. Busco otro por el que llegar a ${esc(card.persona.empresa)}.</p>`; cta = `<button class="key primary block" type="button" data-go="#/feed/${pid}/conocer">Buscar otro camino</button>`; }
    mount(`
      <section class="view">
        <div class="top flush"><button class="back" type="button" data-go="#/feed/${pid}/conocer" aria-label="Volver">${icon.back}</button><span class="grow"></span><span class="logo"><i></i><b>ReiNet</b></span></div>
        <span class="label" style="margin-top:20px">Camino a ${esc(card.persona.empresa)} · por ${esc(k.via.nombre)}</span>
        <h1 class="title" style="margin-top:6px">${esc(title)}</h1>
        ${msg}
        <ol class="steps">${li}</ol>
        <div class="actions one" style="margin:auto calc(var(--pad) * -1) -24px">${cta}</div>
      </section>`, st === "double" ? "done" : "bridge");
  }

  // ---------- 04 · what the bridge sees (no account) ----------
  function viewBridge(pid, cardId, stage) {
    const card = cardOf(pid, cardId);
    if (!card) return go("#/entrar");
    const fl = state.flows[cardId] || (state.flows[cardId] = { status: "sent", sentAt: now(), offer: OFFERS[0], ask: askText(pid, card, ASKS[0], OFFERS[0]) });
    if (!fl.openAt) fl.openAt = now();
    const me = feedOf(pid).quien;
    const k = knowsFrom(card);
    const p = card.persona;
    const head = (lbl) => `<div class="top flush"><span class="logo"><i></i><b>ReiNet</b></span><span class="grow"></span><span class="label">${esc(lbl)}</span></div>`;
    const answer = (status, extra = {}) => { Object.assign(fl, { status, answerAt: now() }, extra); };

    if (!stage) {
      mount(`
        <section class="view">
          ${head("Enlace · sin cuenta")}
          <span class="label" style="margin-top:22px">Te piden una presentación</span>
          <h1 class="title" style="margin-top:6px">${esc(first(me.nombre))} quiere llegar a ${esc(p.empresa)}</h1>
          <div class="facts">
            ${factHtml({ v: `Os conocéis de ${k.me}`, s: "" })}
            ${factHtml({ v: `<b>Pide</b> que le presentes a ${esc(p.nombre)}`, s: "", raw: true })}
            ${factHtml({ v: `<b>Por qué tú</b> conoces a ${esc(first(p.nombre))} de ${esc(k.them)}`, s: "", raw: true })}
            ${factHtml({ v: `<b>Te ofrece</b> ${esc(lowerFirst(fl.offer))}`, s: "", raw: true })}
          </div>
          <p class="quote">${esc(fl.ask)}</p>
          <div class="pad3">
            <button class="key primary" type="button" data-a="yes"><span class="n">1</span>Sí, os presento</button>
            <button class="key" type="button" data-a="later"><span class="n">2</span>Ahora no</button>
            <button class="key" type="button" data-a="no"><span class="n">3</span>No le conozco bien</button>
          </div>
          <p class="note">Si dices que no, nadie sabrá por qué. Tu correo solo se comparte si dices que sí.</p>
        </section>`, "bridge");
      const act = (a) => { vibrate(10); go(`#/puente/${pid}/${cardId}/${a}`); };
      $$("[data-a]").forEach((b) => b.addEventListener("click", () => act(b.dataset.a)));
      const onKey = (e) => { const m = { 1: "yes", 2: "later", 3: "no" }[e.key]; if (m && !e.target.matches("textarea, input")) { document.removeEventListener("keydown", onKey); act(m); } };
      document.addEventListener("keydown", onKey);
      window.addEventListener("hashchange", () => document.removeEventListener("keydown", onKey), { once: true });
      return;
    }
    if (stage === "yes") {
      const intro = `Hola ${first(p.nombre)}: te presento a ${me.nombre}, ${String(me.rol || "").toLowerCase()} en ${me.ciudad || "Madrid"}. Le interesa ${p.empresa} y quiere hacerte dos preguntas concretas. ¿Le das 15 minutos? Si te encaja, os paso el contacto.`;
      mount(`
        <section class="view">
          ${head("Enlace · sin cuenta")}
          <span class="label" style="margin-top:22px">Tu presentación</span>
          <h1 class="title" style="margin-top:6px">Escrita como escribes tú</h1>
          <textarea class="field" id="intro">${esc(intro)}</textarea>
          <p class="note">Le llega de tu parte, no de ReiNet. ${esc(first(me.nombre))} no ve el correo de ${esc(first(p.nombre))} hasta que diga que sí.</p>
          <div class="actions" style="margin:auto calc(var(--pad) * -1) -24px;grid-template-columns:1fr 1.6fr">
            <button class="key" type="button" data-go="#/puente/${pid}/${cardId}">Atrás</button>
            <button class="key primary" type="button" id="sendIntro">Enviar presentación</button>
          </div>
        </section>`, "bridge");
      $("#sendIntro").addEventListener("click", () => { fl.intro = $("#intro").value; answer("yes"); vibrate(12); go(`#/puente/${pid}/${cardId}/hecho`); });
      return;
    }
    if (stage === "hecho") {
      mount(`
        <section class="view">
          ${head("Enlace · sin cuenta")}
          <p class="big-yes">Has abierto una puerta.</p>
          <p class="body" style="margin-top:16px">${esc(first(me.nombre))} se ofreció a cambio a ${esc(lowerFirst(fl.offer))}. Te escribirá para hacerlo.</p>
          <div class="facts" style="margin-top:22px">
            ${factHtml({ v: "Guardamos lo que has dado en este enlace", s: "" })}
            ${factHtml({ v: "Si un día entras en ReiNet, cuenta para ti", s: "" })}
          </div>
          <div class="actions one" style="margin:auto calc(var(--pad) * -1) -24px">
            <button class="key dark block" type="button" data-go="#/puente/${pid}/${cardId}/destino">Ver lo que le llega a ${esc(first(p.nombre))}</button>
          </div>
        </section>`, "done");
      return;
    }
    if (stage === "destino") {
      mount(`
        <section class="view">
          ${head("Presentación recibida")}
          <span class="label" style="margin-top:22px">De parte de ${esc(k.via.nombre)}</span>
          <h1 class="title" style="margin-top:6px">${esc(first(k.via.nombre))} te presenta a ${esc(me.nombre)}</h1>
          <p class="quote">${esc(fl.intro || "")}</p>
          <div class="facts" style="margin-top:16px">
            ${factHtml({ v: `${me.nombre} · ${me.rol || ""}`, s: "" })}
            ${factHtml({ v: `Responde ${esc(k.via.nombre)}, que os conoce a los dos`, s: "", raw: true })}
          </div>
          <p class="note">Si dices que no, nadie sabrá por qué. Tu correo solo se comparte si dices que sí.</p>
          <div class="actions" style="margin:auto calc(var(--pad) * -1) -24px;grid-template-columns:1fr 1.6fr">
            <button class="key" type="button" id="dno">No, gracias</button>
            <button class="key primary" type="button" id="dyes">Acepto</button>
          </div>
        </section>`, "bridge");
      $("#dyes").addEventListener("click", () => { fl.status = "double"; fl.doubleAt = now(); vibrate([10, 60, 10]); go(`#/espera/${pid}/${cardId}`); });
      $("#dno").addEventListener("click", () => { fl.status = "no"; go(`#/espera/${pid}/${cardId}`); });
      return;
    }
    if (stage === "later") {
      mount(`
        <section class="view">
          ${head("Enlace · sin cuenta")}
          <span class="label" style="margin-top:22px">Ahora no</span>
          <h1 class="title" style="margin-top:6px">¿Cuándo te viene bien?</h1>
          <div class="chips" style="margin-top:18px"><button class="chip" type="button" aria-pressed="true" data-w="2 semanas">En dos semanas</button><button class="chip" type="button" aria-pressed="false" data-w="1 mes">En un mes</button></div>
          <p class="body" style="margin-top:18px">A ${esc(first(me.nombre))} le diremos cuándo. Nada más.</p>
          <div class="actions one" style="margin:auto calc(var(--pad) * -1) -24px"><button class="key dark block" type="button" id="ok">Confirmar</button></div>
        </section>`, "bridge");
      let w = "2 semanas";
      $$("[data-w]").forEach((b) => b.addEventListener("click", () => { w = b.dataset.w; $$("[data-w]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); }));
      $("#ok").addEventListener("click", () => { answer("later", { when: w }); go(`#/espera/${pid}/${cardId}`); });
      return;
    }
    if (stage === "no") {
      answer("no");
      mount(`
        <section class="view">
          ${head("Enlace · sin cuenta")}
          <h1 class="title" style="margin-top:40px">Gracias por decirlo.</h1>
          <p class="body" style="margin-top:12px">Presentar a alguien que no conoces bien te compromete. A ${esc(first(me.nombre))} solo le diremos que este camino no está disponible ahora.</p>
          <div class="actions one" style="margin:auto calc(var(--pad) * -1) -24px"><button class="key block" type="button" data-go="#/espera/${pid}/${cardId}">Ver la vista de ${esc(first(me.nombre))}</button></div>
        </section>`, "bridge");
    }
  }

  // ---------- router ----------
  document.addEventListener("click", (e) => {
    const g = e.target.closest("[data-go]");
    if (g) { e.preventDefault(); go(g.dataset.go); }
  });
  function route() {
    closeSheet(true);
    const [, view, a, b, c] = location.hash.split("/");
    if (view === "entrar") return viewStart();
    if (view === "conectar") return viewConnect(a);
    if (view === "generando") return viewGenerating(a);
    if (view === "feed") return viewFeed(a, b);
    if (view === "espera") return viewWait(a, b);
    if (view === "puente") return viewBridge(a, b, c);
    return viewSplash();
  }
  // Reset: back to the splash with nothing remembered (the button sits on the backdrop)
  const reset = document.createElement("button");
  reset.className = "reset"; reset.type = "button"; reset.setAttribute("aria-label", "Reiniciar la demo");
  reset.innerHTML = '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M4 10a6 6 0 1 0 1.8-4.3M4 3.5v3h3"/></svg><span>Reiniciar</span>';
  reset.addEventListener("click", () => {
    Object.keys(localStorage).filter((k) => k.startsWith("reinet")).forEach((k) => localStorage.removeItem(k));
    history.replaceState(null, "", location.pathname);
    location.reload();
  });
  document.body.appendChild(reset);
  window.addEventListener("hashchange", route);
  route();
})();
