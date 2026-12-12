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

  const HOME_ICON = '<svg viewBox="0 0 22 22" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 10 11 4l7.5 6"/><path d="M5.5 8.5V18h11V8.5"/><path d="M9 18v-4.5h4V18"/></svg>';

  // Floating bottom menu: Home (your first step) plus one entry per deck. Icons only; the current one shows its name.
  function navHtml(pid, cur, decks, label) {
    const items = (pid === "EMPRESA" ? [] : [["home", "Inicio", HOME_ICON, `#/primero/${pid}`]])
      .concat(decks.map((k, n) => [k, label(k), TAB_ICONS[n % TAB_ICONS.length], `#/feed/${pid}/${k}`]));
    return `<nav class="tabbar" aria-label="Menú">${items.map(([k, t, ic, href]) =>
      `<button type="button" data-k="${k}" data-go="${esc(href)}" aria-label="${esc(t)}"${k === cur ? ' aria-current="page"' : ""}>${ic}<span class="t" aria-hidden="true">${esc(t)}</span></button>`).join("")}</nav>`;
  }

  const state = { onb: {}, idx: {}, flows: {}, toastT: 0 };

  function toast(text) {
    let t = $(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
    t.textContent = text;
    t.classList.add("on");
    clearTimeout(state.toastT);
    state.toastT = setTimeout(() => t.classList.remove("on"), 2200);
  }

  // Changing screens fades out, then in: the old view stays on top as a fading copy (no ids, inert)
  // and the new one fades in underneath once it has gone. The swap itself stays synchronous for the code after mount().
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  function mount(html, mood) {
    phone.dataset.mood = mood;
    const old = app.firstElementChild;
    if (old && !reduceMotion.matches) {
      const r = old.getBoundingClientRect(), p = phone.getBoundingClientRect();
      old.removeAttribute("id");
      old.querySelectorAll("[id]").forEach((e) => e.removeAttribute("id"));
      old.classList.remove("enter");
      old.classList.add("ghost");
      old.inert = true;
      old.setAttribute("aria-hidden", "true");
      Object.assign(old.style, { left: `${r.left - p.left}px`, top: `${r.top - p.top}px`, width: `${r.width}px`, height: `${r.height}px` });
      phone.appendChild(old);
      setTimeout(() => old.remove(), 220);
    }
    app.innerHTML = html;
    const v = app.firstElementChild;
    if (v) v.classList.add("enter");
    window.scrollTo(0, 0);
    // move focus to the new screen's heading so screen readers announce it
    const h = v && v.querySelector("h1");
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }

  function go(hash) { location.hash = hash; }
  // for moves the person didn't ask for (splash, loaders, redirects): no new history entry
  function redirect(hash) { location.replace(hash); }

  // ---------- account (prototype) ----------
  // You sign in with Google; the Google email is the account. There is no server: what Google returns
  // (email, name, photo) stays in this browser's localStorage and is never sent anywhere.
  // "reinet:cuentas" maps email -> profile id, "reinet:sesion" is who is signed in now.
  const ACC = "reinet:cuentas", SES = "reinet:sesion";
  // Page someone asked for before signing in; opened once they are in (this tab only).
  const WANTED = "reinet:destino";
  const readJson = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const accounts = () => readJson(ACC, {});
  const session = () => readJson(SES, null);
  // Returns the profile already linked to that email, or null when the account is new.
  function signIn(who) {
    const pid = accounts()[who.email] || null;
    localStorage.setItem(SES, JSON.stringify({ email: who.email, name: who.name || "", picture: who.picture || "", pid }));
    return pid;
  }
  // Called when the signed-in person picks who they are: from then on the email opens that profile.
  function bindProfile(pid) {
    const s = session();
    if (!s || pid === "EMPRESA" || s.pid === pid) return;
    const a = accounts();
    a[s.email] = pid;
    localStorage.setItem(ACC, JSON.stringify(a));
    localStorage.setItem(SES, JSON.stringify({ ...s, pid }));
  }
  function signOut() {
    localStorage.removeItem(SES);
    // Otherwise Google would sign the same account back in without asking.
    if (window.google && google.accounts) google.accounts.id.disableAutoSelect();
  }

  function feedOf(pid) { return D.feeds[pid]; }
  function cardOf(pid, cardId) {
    const f = feedOf(pid);
    for (const list of Object.values(f.barajas)) for (const c of list) if (c.id === cardId) return c;
    return null;
  }

  // two-ring logo, shared by the splash (animated) and the start screen (still)
  const MARK = `<svg class="mark" viewBox="0 0 220 140" aria-hidden="true">
          <circle class="ring l" cx="72.5" cy="70" r="60"/>
          <circle class="ring r" cx="147.5" cy="70" r="60"/>
          <circle class="spark" cx="110" cy="70" r="14.5"/>
        </svg>`;
  // ---------- 00 · splash: the wordmark fades in, then the app opens ----------
  function viewSplash() {
    mount(`
      <section class="view splash" id="splash" aria-label="ReiNet">
        ${MARK}
        <span class="wordmark">ReiNet</span>
      </section>`, "start");
    const s = $("#splash");
    let done = false;
    const leave = () => {
      if (done || !app.contains(s)) return;
      done = true;
      s.classList.add("out");
      const me = session();
      setTimeout(() => redirect(me && me.pid && feedOf(me.pid) ? `#/primero/${me.pid}` : me ? "#/entrar" : "#/acceso"), 220);
    };
    s.addEventListener("click", leave);
    setTimeout(leave, 2000);
  }

  // ---------- 00b · login: Sign in with Google; a new Google account creates the ReiNet account ----------
  // OAuth client "ReiNet web" (Google Cloud project "reinet"). A client ID is public by design.
  const GOOGLE_CLIENT_ID = "433788673642-9mmhn19m58cjoirq88cj1g0cevrmq8vu.apps.googleusercontent.com";
  const GSI_SRC = "https://accounts.google.com/gsi/client";
  let gsiLoading = null;
  function loadGoogle() {
    if (window.google && google.accounts && google.accounts.id) return Promise.resolve();
    return (gsiLoading ||= new Promise((resolve, reject) => {
      const el = document.createElement("script");
      el.src = GSI_SRC; el.async = true;
      el.onload = resolve;
      el.onerror = () => { gsiLoading = null; el.remove(); reject(new Error("gsi")); };
      document.head.appendChild(el);
    }));
  }
  // Payload of the ID token Google hands to the page (base64url, UTF-8).
  function readIdToken(jwt) {
    const b64 = jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  function onGoogle(response) {
    let who;
    try { who = readIdToken(response.credential); } catch { who = null; }
    if (!who || !who.email) return toast("Google no ha devuelto tu cuenta. Prueba otra vez.");
    const pid = signIn({ email: String(who.email).toLowerCase(), name: who.name || who.given_name, picture: who.picture });
    vibrate(8);
    const wanted = sessionStorage.getItem(WANTED);
    sessionStorage.removeItem(WANTED);
    if (pid && feedOf(pid)) {
      toast(`Hola de nuevo, ${first(feedOf(pid).quien.nombre)}`);
      return redirect(wanted || `#/primero/${pid}`);
    }
    redirect("#/entrar");
  }
  function viewLogin() {
    mount(`
      <section class="view start login">
        <div class="start-c">
        ${MARK}
        <span class="wordmark">ReiNet</span>
        <h1 class="display">Entra en ReiNet.</h1>
        <p class="login-lede">Con tu cuenta de Google. Si es la primera vez, creamos tu cuenta de ReiNet.</p>
        <div class="gsi" id="gsi" aria-live="polite"><span class="gsi-wait">Cargando el acceso con Google…</span></div>
        </div>
        <p class="foot note">De Google solo leemos tu nombre, tu correo y tu foto, y se quedan en este dispositivo. <a class="linkish" href="../privacidad/">Privacidad</a></p>
      </section>`, "start");
    const box = $("#gsi");
    loadGoogle().then(() => {
      if (!app.contains(box)) return;
      google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: onGoogle, auto_select: false, ux_mode: "popup" });
      box.textContent = "";
      // Google draws its own button (logo, colours and text follow its brand rules); we only place it.
      google.accounts.id.renderButton(box, {
        type: "standard", theme: "outline", size: "large", shape: "pill", text: "continue_with",
        logo_alignment: "left", locale: "es", width: Math.min(400, Math.max(240, box.clientWidth)),
      });
    }).catch(() => {
      if (!app.contains(box)) return;
      box.innerHTML = `<p class="gsi-err">No se ha podido cargar el acceso con Google. Comprueba la conexión.</p>
        <button class="key block" type="button" id="gsi-retry">Reintentar</button>`;
      $("#gsi-retry").addEventListener("click", viewLogin);
    });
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
      if (!app.contains(el)) return;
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
    const acct = session();
    const all = people();
    mount(`
      <section class="view start">
        <div class="start-c">
        ${MARK}
        <span class="wordmark">ReiNet</span>
        <h1 class="display">Haz crecer tu red.</h1>
        <p class="typer">En cuestión de segundos, te encontramos a<br><span class="tw"><span id="tw" aria-hidden="true"></span><i class="caret"></i></span><span class="sr">tu próximo cofounder, compañero de trabajo o empleado.</span></p>
        <div class="search">
          <label class="sr" for="q">Entra como alguien del reto: busca tu nombre</label>
          <div class="search-box">
            <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="9" cy="9" r="6"/><path d="m14 14 4 4"/></svg>
            <input id="q" type="search" autocomplete="off" spellcheck="false" placeholder="Escribe tu nombre" role="combobox" aria-expanded="false" aria-controls="res" aria-autocomplete="list">
            <button class="clear" type="button" id="clear" aria-label="Borrar" hidden><svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8"/></svg></button>
          </div>
          <div class="dd" id="res" role="listbox" aria-label="Personas del reto" hidden></div>
        </div>
        </div>
        <p class="foot"><button class="linkish" type="button" data-go="#/generando/EMPRESA">Buscar perfiles como empresa</button></p>
        <p class="foot acct">${acct.picture ? `<img class="acct-pic" src="${esc(acct.picture)}" alt="" referrerpolicy="no-referrer">` : ""}<b>${esc(acct.email)}</b> <button class="linkish" type="button" data-go="#/salir">Cambiar</button></p>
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
      if (!t) { res.hidden = true; res.innerHTML = ""; q.setAttribute("aria-expanded", "false"); return; }
      const hits = find(t);
      res.innerHTML = hits.length
        ? hits.map((p) => `
          <button class="dd-item" type="button" role="option" data-go="#/leyendo/${esc(p.id)}">
            ${face(p.id, p.nombre, "dd-av")}
            <span class="dd-txt"><span class="dd-name">${esc(p.nombre)}</span><span class="dd-sub">${esc(p.sub)}</span></span>
            ${tag(p)}
          </button>`).join("")
        : `<p class="dd-none" role="option" aria-disabled="true">Nadie con ese nombre en el reto.</p>`;
      q.setAttribute("aria-expanded", "true");
      if (res.hidden) { res.hidden = false; res.classList.remove("in"); void res.offsetWidth; res.classList.add("in"); }
    };
    q.addEventListener("input", render);
    // Fresh account: look the person up by the first name Google gave us, so they only have to tap themselves.
    if (!acct.pid && acct.name && find(norm(first(acct.name))).length) { q.value = first(acct.name); render(); }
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

  // ---------- 02 · onboarding after picking yourself ----------
  // summary of what we know → profile you aim for → what you look for → how you like to connect
  // → thinking → "we have your first next X" with one card
  const onb = (pid) => (state.onb[pid] ||= { cv: false });
  const GOALS = [
    ["trabajo", "Trabajo", "Un puesto nuevo o un cambio de rumbo", "trabajo"],
    ["clientes", "Clientes", "Proyectos o gente que te contrate", "cliente"],
    ["inversor", "Inversor", "Financiación para lo que montas", "inversor"],
    ["network", "Network", "Gente con la que compartir y aprender", "contacto"],
    ["otro", "Otro", "Cuéntanos qué", "conexión"],
  ];
  const WAYS = [
    ["eventos", "Eventos", "Conocer gente en persona"],
    ["cafe", "Coffee talk", "Un café de 20 minutos"],
    ["mensajes", "Enviar mensajes", "Escribir y que te contesten"],
  ];
  const isPrepId = (pid) => pid.startsWith("J-") || pid.startsWith("T-");
  function suggestGoal(pid) {
    if (pid === "EMPRESA") return "clientes";
    if (isPrepId(pid)) return "network";
    return "trabajo";
  }
  // Aim suggestions: first the roles real people in your routes reached, then the usual next steps for your field.
  // Sector names (e.g. "Tecnología") end some routes but are not a profile, so they are skipped.
  const AREAS = new Set(["Ciencia e investigación", "Cultura, medios y diseño", "Educación", "Finanzas y seguros",
    "Hostelería, turismo y ocio", "Industria y energía", "Logística", "Marketing y RR. HH.", "Retail y moda", "Salud", "Tecnología"]);
  const LADDERS = [
    [/dise|ux|ui\b|producto|product/i, ["Senior product designer", "Design lead", "Head of Design", "Product manager", "Head of Product"]],
    [/datos|data|cient[ií]fic|anal[ií]tic/i, ["Senior data scientist", "Data lead", "Machine learning engineer", "Analytics manager", "Head of Data"]],
    [/ingenier|desarroll|programad|software|backend|frontend|full.?stack|devops|segur/i, ["Senior engineer", "Tech lead", "Engineering manager", "Staff engineer", "CTO"]],
    [/marketing|comunicaci|contenid|brand|publicidad|periodis/i, ["Marketing manager", "Growth lead", "Brand manager", "Content lead", "Head of Marketing"]],
    [/rr\.? ?hh|recursos humanos|talent|selecci|people/i, ["HR business partner", "Talent acquisition lead", "People manager", "Employer branding lead", "Head of People"]],
    [/venta|comercial|cuentas|account|customer/i, ["Key account manager", "Sales manager", "Customer success lead", "Partnerships manager", "Head of Sales"]],
    [/finanz|banca|audit|contab|fintech|sap/i, ["Finance manager", "Controller financiero", "FP&A lead", "Senior consultant", "CFO"]],
  ];
  const LADDER_DEFAULT = ["Team lead", "Project manager", "Product manager", "Operations manager", "Head of Operations"];
  function suggestAims(pid) {
    const f = feedOf(pid), q = f.quien || {};
    const out = [];
    const add = (r) => { if (r && !AREAS.has(r) && !out.some((x) => x.toLowerCase() === r.toLowerCase())) out.push(r); };
    (f.barajas.rutas || []).forEach((c) => {
      const m = String(c.por_que || "").match(/→\s*(.+)$/);
      if (m) add(m[1].replace(/\s*\(.*\)\s*$/, "").trim());
    });
    const me = [q.rol, q.cargo, q.area, q.sector].filter(Boolean).join(" ");
    const ladder = (LADDERS.find(([re]) => re.test(me)) || [, LADDER_DEFAULT])[1];
    ladder.forEach(add);
    return out.slice(0, 5);
  }
  const steps3 = (n) => `<div class="onb-steps"><span class="sr">Paso ${n} de 3</span>${[1, 2, 3].map((i) => `<i class="${i <= n ? "on" : ""}" aria-hidden="true"></i>`).join("")}</div>`;
  const onbTop = (back, n) => `<div class="top flush"><button class="back" type="button" data-go="${back}" aria-label="Volver">${icon.back}</button>${n ? steps3(n) : ""}</div>`;
  const CHECK = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7"/></svg>';

  const SUM_ORDER = ["Rol", "Empresa", "Ciudad", "Experiencia", "Tu red", "Sector", "Empresas que te interesan", "Trayectoria", "Temas", "Publicaciones"];
  function viewSummary(pid) {
    const f = feedOf(pid);
    if (!f) return redirect("#/entrar");
    const q = f.quien, imp = f.importado || {}, o = onb(pid);
    const role = q.rol || q.cargo || "";
    const rows = [
      ["Rol", role], ["Empresa", q.empresa], ["Sector", q.sector || q.area], ["Experiencia", q.seniority], ["Ciudad", q.ciudad],
      ["Trayectoria", imp.experiencias != null ? `${imp.experiencias} puestos` : null],
      ["Tu red", imp.contactos != null ? `${imp.contactos} contactos` : null],
      ["Empresas que te interesan", imp.empresas_objetivo != null ? imp.empresas_objetivo : null],
      ["Temas", (q.temas || []).filter((t) => !t.startsWith("(")).slice(0, 4)],
      ["Publicaciones", imp.publicaciones ? `${imp.publicaciones} recientes` : null],
    ].filter(([, v]) => v != null && v !== "" && !(Array.isArray(v) && !v.length))
      // a verification card, not a CV: the five most telling facts, in this order
      .sort((x, y) => SUM_ORDER.indexOf(x[0]) - SUM_ORDER.indexOf(y[0])).slice(0, 5);
    const missingCv = !isPrepId(pid) && pid !== "EMPRESA" && (imp.experiencias || 0) < 3;
    const srcLine = isPrepId(pid) ? "Perfil público y lo que conectaste" : "Datos del reto (simulado) y lo que conectaste";
    mount(`
      <section class="view onb">
        ${onbTop(`#/herramientas/${esc(pid)}`, 0)}
        <div class="sum-card">
          <div class="sum-id">${face(pid, q.nombre, "avatar xl")}<h1 class="title">Hola, ${esc(first(q.nombre))}</h1>
            ${missingCv ? `<p class="muted">Esto es lo que ya sabemos de ti</p>` : `<div class="sum-ok">Tenemos tu información completa</div>`}</div>
          <div class="sum-list">${rows.map(([k, v]) => Array.isArray(v)
            // topics as pills under their label: a list of tags reads better than one long line
            ? `<div class="sum-row tags"><span class="k">${esc(k)}</span><span class="v">${v.map((t) => `<span class="sum-tag" title="${esc(t)}">${esc(t.replace(/\s*\([A-Z0-9]{2,6}\)$/, ""))}</span>`).join("")}</span></div>`
            : `<div class="sum-row"><span class="k">${esc(k)}</span><span class="v">${esc(v)}</span></div>`).join("")}</div>
          ${missingCv
            ? `<div class="sum-miss ${o.cv ? "ok" : ""}" id="miss">
                 <div><b>${o.cv ? "CV añadido" : "Nos falta tu CV"}</b><span>${o.cv ? "Con él afinamos a quién escribir." : `${imp.experiencias ? `Solo vemos ${imp.experiencias} de tus puestos.` : "No vemos tus puestos."} Con el CV afinamos a quién escribir.`}</span></div>
                 <button class="key sm" type="button" id="cv">${o.cv ? CHECK + " Listo" : "Subir CV"}</button>
               </div>`
            : ""}
          <p class="sum-src">${esc(srcLine)}</p>
        </div>
        <div class="actions one onb-act">
          <button class="key primary block" type="button" data-go="#/aspira/${esc(pid)}">${missingCv && !o.cv ? "Seguir sin CV" : "Seguir"}</button>
        </div>
      </section>`, "connect");
    const cv = $("#cv");
    if (cv && !o.cv) cv.addEventListener("click", () => {
      cv.textContent = "Subiendo…"; cv.disabled = true;
      setTimeout(() => { o.cv = true; vibrate(8); if (app.contains(cv)) viewSummary(pid); }, 600);
    });
  }

  function viewAim(pid) {
    const f = feedOf(pid);
    if (!f) return redirect("#/entrar");
    const o = onb(pid), sugg = suggestAims(pid);
    if (o.aspira == null) o.aspira = sugg[0] || "";
    mount(`
      <section class="view onb">
        ${onbTop(`#/conectar/${esc(pid)}`, 1)}
        <h1 class="title">¿A qué perfil aspiras?</h1>
        <p class="sub">Lo que te gustaría ser en uno o dos años. Buscamos gente que ya hizo ese camino.</p>
        <label class="sr" for="aim">Escribe el perfil al que aspiras</label>
        <div class="search-box aim-box"><input id="aim" type="text" autocomplete="off" placeholder="Escríbelo a tu manera" value="${esc(sugg.includes(o.aspira) ? "" : o.aspira)}"></div>
        ${sugg.length ? `<div class="chips aim-pills" id="aims">${sugg.map((s) => `<button class="chip" type="button" data-v="${esc(s)}" aria-pressed="${s === o.aspira}">${esc(s)}</button>`).join("")}</div>` : ""}
        <div class="actions one onb-act"><button class="key primary block" type="button" id="next">Seguir</button></div>
      </section>`, "connect");
    const input = $("#aim"), next = $("#next");
    const sync = () => { next.disabled = !o.aspira.trim(); };
    $$("#aims .chip").forEach((b) => b.addEventListener("click", () => {
      o.aspira = b.dataset.v; input.value = "";
      $$("#aims .chip").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); sync();
    }));
    input.addEventListener("input", () => {
      o.aspira = input.value || ($("#aims .chip[aria-pressed=true]") || {}).dataset?.v || "";
      if (input.value) $$("#aims .chip").forEach((x) => x.setAttribute("aria-pressed", "false"));
      sync();
    });
    sync();
    next.addEventListener("click", () => go(`#/busca/${pid}`));
  }

  const choice = (k, t, d, on, sug) => `
    <button class="pick" type="button" data-k="${k}" aria-pressed="${on}">
      <span class="pick-t">${esc(t)}${sug ? '<span class="sug">Sugerido</span>' : ""}</span>
      <span class="pick-d">${esc(d)}</span>
      <span class="pick-c">${CHECK}</span>
    </button>`;

  function viewGoal(pid) {
    const f = feedOf(pid);
    if (!f) return redirect("#/entrar");
    const o = onb(pid), sug = suggestGoal(pid);
    // several goals can be picked; o.busca keeps the first one for the screens that name a single goal
    if (!Array.isArray(o.buscas)) o.buscas = [o.busca || sug];
    const syncGoals = () => { o.busca = o.buscas[0] || ""; };
    syncGoals();
    mount(`
      <section class="view onb">
        ${onbTop(`#/aspira/${esc(pid)}`, 2)}
        <h1 class="title">¿Qué buscas?</h1>
        <p class="sub">Te marcamos lo que encaja con tu perfil. Puedes elegir más de una.</p>
        <div class="picks" id="picks">${GOALS.map(([k, t, d]) => choice(k, t, d, o.buscas.includes(k), k === sug)).join("")}</div>
        <div class="search-box other" id="otherBox" ${o.buscas.includes("otro") ? "" : "hidden"}><input id="other" type="text" autocomplete="off" aria-label="Qué buscas" placeholder="¿Qué buscas?" value="${esc(o.otro || "")}"></div>
        <div class="actions one onb-act"><button class="key primary block" type="button" id="goalNext" data-go="#/como/${esc(pid)}">Seguir</button></div>
      </section>`, "connect");
    const next = $("#goalNext");
    next.disabled = !o.buscas.length;
    $$("#picks .pick").forEach((b) => b.addEventListener("click", () => {
      const k = b.dataset.k, on = !o.buscas.includes(k);
      o.buscas = on ? o.buscas.concat(k) : o.buscas.filter((x) => x !== k);
      syncGoals(); vibrate(6);
      b.setAttribute("aria-pressed", String(on));
      next.disabled = !o.buscas.length;
      $("#otherBox").hidden = !o.buscas.includes("otro");
      if (on && k === "otro") $("#other").focus();
    }));
    $("#other").addEventListener("input", (e) => (o.otro = e.target.value));
  }

  function viewWays(pid) {
    const f = feedOf(pid);
    if (!f) return redirect("#/entrar");
    const o = onb(pid);
    if (!o.como) o.como = ["cafe", "mensajes"];
    mount(`
      <section class="view onb">
        ${onbTop(`#/busca/${esc(pid)}`, 3)}
        <h1 class="title">¿Cómo te gusta conectar?</h1>
        <p class="sub">Elige una o varias. Así te proponemos el primer paso que más te va.</p>
        <div class="picks" id="picks">${WAYS.map(([k, t, d]) => choice(k, t, d, o.como.includes(k), false)).join("")}</div>
        <div class="actions one onb-act"><button class="key primary block" type="button" id="next">Buscar</button></div>
      </section>`, "connect");
    const next = $("#next");
    const sync = () => { next.disabled = !o.como.length; };
    $$("#picks .pick").forEach((b) => b.addEventListener("click", () => {
      const k = b.dataset.k; vibrate(6);
      o.como = o.como.includes(k) ? o.como.filter((x) => x !== k) : o.como.concat(k);
      b.setAttribute("aria-pressed", String(o.como.includes(k))); sync();
    }));
    sync();
    next.addEventListener("click", () => go(`#/generando/${pid}`));
  }

  // the first card: from the deck that fits what you look for and how you like to connect
  function pickFirst(pid) {
    const f = feedOf(pid), o = onb(pid), B = f.barajas;
    const has = (d) => B[d] && B[d].length;
    const ORDER = { trabajo: ["conocer", "rutas", "reactivar"], clientes: ["conocer", "reactivar"], inversor: ["conocer", "reactivar"], network: ["reactivar", "conocer", "eventos"], otro: ["reactivar", "conocer"] };
    const goals = (o.buscas && o.buscas.length) ? o.buscas : [o.busca];
    let order = [...new Set(goals.flatMap((g) => ORDER[g] || []))];
    if (!order.length) order = ["conocer", "reactivar"];
    if ((o.como || []).length === 1 && o.como[0] === "eventos") order = ["eventos"].concat(order);
    if (pid === "EMPRESA") order = Object.keys(B);
    const deck = order.find(has) || Object.keys(B).find(has);
    return deck ? { deck, card: B[deck][0], n: B[deck].length } : null;
  }

  function viewFirst(pid) {
    const f = feedOf(pid);
    if (!f) return redirect("#/entrar");
    const o = onb(pid), pick = pickFirst(pid);
    if (!pick) return redirect(`#/feed/${pid}`);
    const x = (GOALS.find((g) => g[0] === o.busca) || GOALS[3])[3];
    const pr = primaryFor(pick.deck, pick.card);
    const cafe = (o.como || []).includes("cafe") && pr.kind === "draft" && pick.deck !== "rutas";
    const label = cafe ? `Proponer un café a ${esc(first(pick.card.persona.nombre))}` : esc(pr.label);
    mount(`
      <section class="view first">
        <div class="top flush"><span class="wordmark sm">ReiNet</span></div>
        <h1 class="title first-h">¡Tenemos tu primer paso hacia tu siguiente ${esc(x)}!</h1>
        <div class="stack first-stack"><article class="card in" id="card">${cardHtml(pid, pick.deck, pick.card, 0, pick.n)}</article></div>
        <div class="actions first-act">
          ${pr.kind === "link"
            ? `<a class="key primary block" href="${esc(pr.href)}" target="_blank" rel="noopener">${label} ${icon.out}</a>`
            : `<button class="key primary block" type="button" id="primary">${label}</button>`}
          <button class="linkish first-more" type="button" data-go="#/feed/${esc(pid)}/${pick.deck}">Ver más</button>
        </div>
      </section>`, "done");
    const more = $(".more");
    if (more) more.addEventListener("click", () => { const e = $(".extra"); e.hidden = !e.hidden; more.setAttribute("aria-expanded", String(!e.hidden)); });
    const p = $("#primary");
    if (p) p.addEventListener("click", () => {
      if (pr.kind === "ask") return openAsk(pid, pick.card);
      openDraft(pid, pick.card, () => go(`#/feed/${pid}/${pick.deck}`), cafe);
    });
  }

  // ---------- horizontal loader: one line under the bar, changing as it goes ----------
  // The bar runs without stops (linear, one step long per phrase); each phrase fades out
  // and the next one rises in gently, so there is time to read it.
  function loader(title, steps, next, step = 2000) {
    mount(`
      <section class="view gen">
        <div class="gen-in">
          <h1 class="title">${esc(title)}</h1>
          <div class="loader" role="progressbar" aria-label="Progreso" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i id="bar" style="transition-duration:${step}ms"></i></div>
          <p class="gen-line out" id="line" aria-live="polite"></p>
        </div>
      </section>`, "connect");
    const line = $("#line"), bar = $("#bar"), pb = $(".loader");
    const FADE = 380;
    let i = 0;
    const tick = () => {
      if (!app.contains(bar)) return;
      const pct = Math.round(((i + 1) / steps.length) * 100);
      bar.style.width = `${pct}%`; pb.setAttribute("aria-valuenow", String(pct));
      const cur = i;
      line.classList.add("out");
      setTimeout(() => { line.textContent = `${steps[cur]}…`; line.classList.remove("out"); }, cur ? FADE : 0);
      i++;
      if (i < steps.length) setTimeout(tick, step);
      // a soft fade-out before the next screen
      else setTimeout(() => {
        if (!app.contains(bar)) return;
        $(".view.gen", app).classList.add("leave");
        setTimeout(() => { if (app.contains(bar)) redirect(next); }, 480);
      }, step + 250);
    };
    setTimeout(tick, 350);
  }

  // ---------- 02a · connecting your tools, before the summary ----------
  // A short history that scrolls: each tool spins, turns into a check, and the next one rises.
  const TOOLS = [["Claude", "Claude conectado"], ["Nova", "Nova conectado"], ["Shakers", "Shakers conectado"]];
  function viewReading(pid) {
    const f = feedOf(pid);
    if (!f) return redirect("#/entrar");
    const STEP = 1000, SPIN = 650, ROW = 56;
    mount(`
      <section class="view gen reading">
        <div class="gen-in">
          <h1 class="title">Creando tu perfil</h1>
          <div class="tl" id="tlw" style="--fill:${STEP - SPIN}ms">
            <ol class="tl-list" id="tl" aria-live="polite">${TOOLS.map(([t]) => `
              <li class="tl-row"><span class="tl-ic"><i class="spin"></i>${CHECK}</span><span class="tl-t" data-done="">Conectando con ${esc(t)}…</span></li>`).join("")}
            </ol>
          </div>
        </div>
      </section>`, "connect");
    const list = $("#tl"), rows = $$(".tl-row", list), pb = $("#tlw");
    let i = 0;
    const tick = () => {
      if (!app.contains(list)) return;
      rows.forEach((r, k) => r.classList.toggle("next", k === i + 1));
      rows[i].classList.add("now");
      // the active row sits at the top for the first step, then in the middle with the history above it
      list.style.transform = `translateY(${-Math.max(0, i - 1) * ROW}px)`;
      pb.classList.toggle("scrolled", i >= 2);
      const cur = i;
      setTimeout(() => {
        if (!app.contains(list)) return;
        rows[cur].classList.remove("now"); rows[cur].classList.add("ok");
        $(".tl-t", rows[cur]).textContent = TOOLS[cur][1];
        vibrate(4);
      }, SPIN);
      i++;
      if (i < rows.length) setTimeout(tick, STEP);
      else setTimeout(() => { if (app.contains(list)) redirect(`#/herramientas/${pid}`); }, STEP);
    };
    setTimeout(tick, 150);
  }

  // ---------- 02b · more tools to connect (mock), after the profile loader ----------
  const MORE_TOOLS = [
    ["grokbot", "GrokBot"],
    ["notion", "Notion"],
    ["gmail", "Gmail"],
    ["gcal", "Google Calendar"],
  ];
  const EXTRA_TOOLS = [
    ["linkedin", "LinkedIn"],
    ["slack", "Slack"],
  ];
  // Brand marks from Simple Icons (CC0, simple-icons 16.40.0), one path each in its brand colour.
  // Google Calendar and GrokBot use the images Angels supplied (tools/).
  const TOOL_LOGO = {
    notion: ["#000000", "M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.981-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.214.98l14.523-.84c.841-.046.935-.56.935-1.167V6.354c0-.606-.233-.933-.748-.887l-15.177.887c-.56.047-.747.327-.747.933zm14.337.745c.093.42 0 .84-.42.888l-.7.14v10.264c-.608.327-1.168.514-1.635.514-.748 0-.935-.234-1.495-.933l-4.577-7.186v6.952L12.21 19s0 .84-1.168.84l-3.222.186c-.093-.186 0-.653.327-.746l.84-.233V9.854L7.822 9.76c-.094-.42.14-1.026.793-1.073l3.456-.233 4.764 7.279v-6.44l-1.215-.139c-.093-.514.28-.887.747-.933zM1.936 1.035l13.31-.98c1.634-.14 2.055-.047 3.082.7l4.249 2.986c.7.513.934.653.934 1.213v16.378c0 1.026-.373 1.634-1.68 1.726l-15.458.934c-.98.047-1.448-.093-1.962-.747l-3.129-4.06c-.56-.747-.793-1.306-.793-1.96V2.667c0-.839.374-1.54 1.447-1.632z"],
    slack: ["#4A154B", "M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zM6.313 15.165a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zM8.834 6.313a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312zM18.956 8.834a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zM17.688 8.834a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.165 0a2.528 2.528 0 0 1 2.523 2.522v6.312zM15.165 18.956a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.165 24a2.527 2.527 0 0 1-2.52-2.522v-2.522h2.52zM15.165 17.688a2.527 2.527 0 0 1-2.52-2.523 2.526 2.526 0 0 1 2.52-2.52h6.313A2.527 2.527 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.523h-6.313z"],
    linkedin: ["#0A66C2", "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"],
  };
  const TOOL_IMG = { gcal: "tools/gcal.png", grokbot: "tools/grokbot.png", gmail: "tools/gmail.png" };
  function viewTools(pid) {
    const f = feedOf(pid);
    if (!f) return redirect("#/entrar");
    const o = onb(pid);
    o.tools = o.tools || [];
    // each tile is a toggle: pick the tools, then "Conectar" connects them all at once
    const row = ([k, t]) => {
      const on = o.tools.includes(k), [hex, path] = TOOL_LOGO[k] || ["#111110", ""];
      const logo = TOOL_IMG[k] ? `<img src="${TOOL_IMG[k]}" alt="" width="28" height="28">` : `<svg viewBox="0 0 24 24" width="26" height="26" fill="${hex}"><path d="${path}"/></svg>`;
      return `<button class="tool-card" type="button" data-k="${k}" aria-pressed="${on}">
        <span class="tool-logo" aria-hidden="true">${logo}</span>
        <span class="tool-tick" aria-hidden="true">${CHECK}</span>
        <span class="tool-t"><b>${esc(t)}</b></span>
      </button>`;
    };
    const showExtra = EXTRA_TOOLS.some(([k]) => o.tools.includes(k));
    mount(`
      <section class="view onb tools">
        <div class="top flush"><button class="back" type="button" data-go="#/entrar" aria-label="Volver">${icon.back}</button></div>
        <h1 class="title">Herramientas</h1>
        <p class="sub">Conecta más si quieres: cuanto más sepamos, mejor afinamos a quién escribir.</p>
        <div class="tool-list" id="tools">${MORE_TOOLS.map(row).join("")}${showExtra ? EXTRA_TOOLS.map(row).join("") : ""}</div>
        ${showExtra ? "" : `<button class="linkish tool-more" type="button" id="more">Ver más</button>`}
        <div class="actions one onb-act tool-act">
          <button class="key primary block" type="button" id="connect">Conectar</button>
          <button class="key quiet ghost block" type="button" id="skip">Seguir sin conectar</button>
        </div>
      </section>`, "connect");
    const connect = $("#connect");
    const sync = () => { connect.disabled = !o.tools.length; };
    // one delegated listener: tiles added by "Ver más" work without being wired twice
    $("#tools").addEventListener("click", (e) => {
      const c = e.target.closest(".tool-card");
      if (!c || connect.classList.contains("busy")) return;
      const k = c.dataset.k, on = !o.tools.includes(k);
      o.tools = on ? [...o.tools, k] : o.tools.filter((x) => x !== k);
      c.setAttribute("aria-pressed", String(on));
      vibrate(4); sync();
    });
    const more = $("#more");
    if (more) more.addEventListener("click", () => {
      const list = $("#tools");
      list.insertAdjacentHTML("beforeend", EXTRA_TOOLS.map(row).join(""));
      more.remove();
      $$(".tool-card", list).slice(-EXTRA_TOOLS.length).forEach((r) => r.classList.add("in"));
    });
    sync();
    connect.addEventListener("click", () => {
      if (!o.tools.length || connect.classList.contains("busy")) return;
      connect.classList.add("busy"); connect.disabled = true; connect.textContent = "Conectando…";
      setTimeout(() => {
        if (!app.contains(connect)) return;
        $$(".tool-card[aria-pressed='true']").forEach((c) => c.classList.add("ok"));
        connect.textContent = "Conectado"; vibrate(6);
        setTimeout(() => { if (app.contains(connect)) go(`#/conectar/${pid}`); }, 550);
      }, 900);
    });
    $("#skip").addEventListener("click", () => { o.tools = []; go(`#/conectar/${pid}`); });
  }

  // ---------- 03 · generating your connections ----------
  function viewGenerating(pid) {
    const f = feedOf(pid);
    if (!f) return redirect("#/entrar");
    const isCompany = pid === "EMPRESA";
    const o = onb(pid);
    const x = (GOALS.find((g) => g[0] === o.busca) || GOALS[3])[3];
    const steps = isCompany
      ? ["Conectando con Claude", "Leyendo las búsquedas", "Mirando perfiles del reto", "Viendo cómo prefiere cada uno que le escriban"]
      : ["Leyendo tus respuestas", ...(o.cv ? ["Leyendo tu CV"] : []),
         o.aspira ? `Buscando gente que ya llegó a ${o.aspira}` : "Sacando tus intereses",
         `Buscando tu siguiente ${x}`, "Viendo quién te puede presentar",
         ...((o.como || []).includes("eventos") ? ["Cruzando eventos de Luma"] : [])];
    loader(isCompany ? "Estamos preparando tu búsqueda" : "Pensando…", steps,
      isCompany ? `#/feed/${pid}/${Object.keys(f.barajas)[0]}` : `#/primero/${pid}`);
  }

  // ---------- 04 · feed ----------
  // you ── (bridge) ── person: dashed = long time without talking, dotted = cold, middle dot = two hops
  function pathSvgSafe(kind) {
    const dash = { dashed: 'stroke-dasharray="6 6"', dotted: 'stroke-dasharray="1.5 6" stroke-linecap="round"', solid: "" }[kind.line];
    return `<svg viewBox="0 0 300 22" preserveAspectRatio="none" aria-hidden="true">
      <line x1="7" y1="11" x2="293" y2="11" stroke="currentColor" stroke-width="1.5" vector-effect="non-scaling-stroke" ${dash}/></svg>
      <div class="path-dots">
        <span class="pd"></span>
        ${kind.via ? '<span class="pd mid"></span>' : ""}
        <span class="pd end"></span>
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
    // "(rellenar en …)" marks a prepared profile not filled in yet: never show it
    return rows.filter((r) => r.v && !String(r.v).startsWith("("));
  }

  // Only http(s) links from data reach an href.
  const safeUrl = (u) => (/^https?:\/\//i.test(String(u || "")) ? String(u) : "");

  function socialRows(p) {
    const s = p.social || {};
    const out = [];
    const add = (k, label) => {
      let x = s[k];
      if (!x) return;
      if (typeof x === "string") x = { valor: x.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, ""), url: x };
      const url = safeUrl(x.url);
      const val = x.valor ? (url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(x.valor)}</a>` : esc(x.valor)) : '<span class="muted">No lo publica</span>';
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
          <div><div class="h3 cap">${esc(when)}</div><div class="muted small">${esc(e.lugar)}</div></div></div>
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
      <div class="card-top"><span class="why">${esc(card.por_que || card.titular)}</span>${counter}</div>
      <div class="who">${face(p.id, p.nombre, "avatar face")}<div class="who-t"><h2 class="title">${esc(p.nombre)}</h2><p class="meta">${esc(meta)}</p></div></div>
      ${middle}
      <div class="facts">${visible.map(factHtml).join("")}</div>
      ${same ? `<p class="source">Fuente: ${esc(same)}</p>` : ""}
      ${hidden.length ? `<button class="more" type="button" aria-expanded="false">Ver ficha ${icon.down}</button><div class="facts extra" hidden>${hidden.map(factHtml).join("")}</div>` : ""}`;
  }

  function primaryFor(deck, card) {
    if (deck === "eventos") return { label: "Ver en Luma", kind: "link", href: safeUrl(card.evento.url) };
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
    if (!f) return redirect("#/entrar");
    const decks = Object.keys(f.barajas);
    if (!decks.includes(deck)) deck = decks[0];
    const q = f.quien;
    const isCompany = pid === "EMPRESA";
    const isPrep = pid.startsWith("J-") || pid.startsWith("T-");
    const hint = isPrep && deck === "reactivar" ? "Gente con la que coincides en el hackathon, y por qué escribirle antes." : isCompany && f.busquedas ? `Búsqueda de ejemplo: «${f.busquedas[deck].consulta}»${f.busquedas[deck].ciudad ? ` en ${f.busquedas[deck].ciudad}` : ""}. Cada perfil dice cómo prefiere que le escriban.` : DECKS[deck].hint;
    const label = (k) => (isCompany && f.busquedas ? f.busquedas[k].quien : DECKS[k].name);
    const mood = isCompany ? "conocer" : deck;
    const cur = $(".feed", app);
    if (cur && cur.dataset.pid === pid) {
      // same person: keep the screen, swap the deck
      phone.dataset.mood = mood;
      $(".deck-title").textContent = label(deck);
      $(".deck-hint").textContent = hint;
      $$(".tabbar button").forEach((b) => b.toggleAttribute("aria-current", b.dataset.k === deck));
      $$(".tabbar button[aria-current]").forEach((b) => b.setAttribute("aria-current", "page"));
      window.scrollTo(0, 0);
      // switching decks from the menu: the heading and the card fade in, like a screen change
      const head = $(".deck-head");
      head.classList.remove("swap"); void head.offsetWidth; head.classList.add("swap");
      renderCard(pid, deck, true);
      const c = $("#card"); if (c) c.classList.add("fade");
      return;
    }
    mount(`
      <section class="view feed" data-pid="${esc(pid)}">
        <div class="top">
          <button class="back" type="button" data-go="${isCompany ? "#/entrar" : `#/primero/${esc(pid)}`}" aria-label="Volver">${icon.back}</button>
          <div class="who grow">${face(pid, q.nombre, "avatar")}<span class="who-t"><div class="name">${esc(q.nombre)}</div><div class="role">${esc(q.rol || q.cargo || "")}</div></span></div>
        </div>
        <div class="deck-head"><h1 class="title deck-title">${esc(label(deck))}</h1><p class="deck-hint">${esc(hint)}</p></div>
        <div class="stack" id="stack"></div>
        <div class="actions" id="acts"></div>
        ${navHtml(pid, deck, decks, label)}
      </section>`, mood);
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
      state.idx[key] = i + 1;
      // only if this card is still on screen (the deck or view may have changed meanwhile)
      setTimeout(() => { if (app.contains(el)) renderCard(pid, deck); }, 200);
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
    let x0 = null, y0 = 0, dx = 0, id = null, dragging = false;
    el.addEventListener("pointerdown", (e) => {
      if (e.target.closest("a, button, textarea")) return;
      x0 = e.clientX; y0 = e.clientY; dx = 0; id = e.pointerId; dragging = false;
    });
    el.addEventListener("pointermove", (e) => {
      if (x0 === null || e.pointerId !== id) return;
      const mx = e.clientX - x0, my = e.clientY - y0;
      if (!dragging) {
        if (Math.abs(mx) < 8) return;
        if (Math.abs(mx) < Math.abs(my)) { x0 = null; return; } // a vertical gesture: leave it to scrolling
        dragging = true;
        el.setPointerCapture(id);
        el.classList.add("dragging");
      }
      dx = mx;
      el.style.transform = `translateX(${dx}px) rotate(${dx / 28}deg)`;
    });
    const reset = () => { x0 = null; dragging = false; el.classList.remove("dragging"); el.style.transform = ""; };
    el.addEventListener("pointerup", () => {
      if (x0 === null) return;
      const d = dragging ? dx : 0;
      reset();
      if (d < -90) onLeft();
      else if (d > 90) onRight();
    });
    el.addEventListener("pointercancel", reset);
  }

  // ---------- sheets ----------
  function sheet(html) {
    closeSheet(true);
    const scrim = document.createElement("div"); scrim.className = "scrim";
    const sh = document.createElement("div"); sh.className = "sheet"; sh.setAttribute("role", "dialog"); sh.setAttribute("aria-modal", "true");
    sh.innerHTML = `<div class="grab"></div>${html}`;
    const h = sh.querySelector("h2");
    if (h) { h.id = "sheet-h"; sh.setAttribute("aria-labelledby", "sheet-h"); }
    document.body.append(scrim, sh);
    // the page behind is out of reach while the sheet is open; Escape closes it
    app.inert = true;
    state.sheetFrom = document.activeElement;
    sh.tabIndex = -1;
    requestAnimationFrame(() => sh.focus({ preventScroll: true }));
    requestAnimationFrame(() => { scrim.classList.add("on"); sh.classList.add("on"); });
    scrim.addEventListener("click", () => closeSheet());
    sh.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });
    return sh;
  }
  function closeSheet(instant) {
    const sh = $(".sheet"), sc = $(".scrim");
    if (!sh) return;
    app.inert = false;
    const back = state.sheetFrom; state.sheetFrom = null;
    if (back && app.contains(back)) back.focus({ preventScroll: true });
    if (instant) { sh.remove(); sc.remove(); return; }
    sh.classList.remove("on"); sc.classList.remove("on");
    setTimeout(() => { sh.remove(); sc.remove(); }, 450);
  }

  // Team LinkedIn: real URLs from docs/investigacion/participantes.md and analisis/sala/extra.json.
  // Anyone else without a channel gets a mock one, labelled as such.
  const TEAM_LI = {
    Alex: { valor: "linkedin.com/in/alexaguirrez", url: "https://www.linkedin.com/in/alexaguirrez/", fuente: "perfil público" },
    Miguel: { valor: "linkedin.com/in/miguel-muelas-tenorio-51251a271", url: "https://www.linkedin.com/in/miguel-muelas-tenorio-51251a271/", fuente: "perfil público" },
  };
  // How the draft leaves: your email if we have theirs, else your LinkedIn session (Unipile), else a mock LinkedIn.
  function channelOf(p, step) {
    const to = step.para || p.email || {};
    if (to.valor) return { kind: "email", valor: to.valor, fuente: to.fuente || to.tipo, via: "tu correo" };
    let li = (p.social || {}).linkedin || TEAM_LI[first(p.nombre)];
    if (typeof li === "string") li = { valor: li.replace(/^https?:\/\/([a-z]+\.)?/i, "").replace(/\/$/, ""), fuente: "perfil público" };
    if (li && li.valor) return { kind: "li", valor: li.valor, fuente: li.fuente || "perfil público", via: "tu LinkedIn" };
    const slug = norm(p.nombre).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return { kind: "li", valor: `linkedin.com/in/${slug}`, fuente: "Simulado", via: "tu LinkedIn" };
  }
  // Free slots "read" from your calendar (mock): the next three weekdays, morning, lunch, evening.
  function freeSlots() {
    const hours = [["9:30", "a las 9:30"], ["13:30", "a las 13:30"], ["18:00", "a las 18:00"]];
    const out = [];
    const d = new Date(); d.setHours(12, 0, 0, 0);
    while (out.length < 3) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() === 0 || d.getDay() === 6) continue;
      const [h, says] = hours[out.length];
      const wd = d.toLocaleDateString("es-ES", { weekday: "long" });
      out.push({ chip: `${d.toLocaleDateString("es-ES", { weekday: "short" }).replace(".", "")} ${d.getDate()} · ${h}`, says: `el ${wd} ${d.getDate()} ${says}` });
    }
    return out;
  }

  function openDraft(pid, card, after, cafe) {
    const p = card.persona;
    const step = Object.assign({}, card.primer_paso || {});
    const base = step.mensaje || "";
    const isCafe = cafe || /café/i.test(base);
    const ch = channelOf(p, step);
    const slots = isCafe ? freeSlots() : [];
    const st = { slot: 0, edited: false };
    const text = () => {
      if (!isCafe) return base;
      const m = /café/i.test(base) ? base : base.replace(/\s*$/, " ¿Te apetece un café de 20 minutos?");
      return `${m} Mirando mi calendario, ¿te va bien ${slots[st.slot].says}? Si no, dime otro hueco.`;
    };
    const sh = sheet(`
      <h2 class="title">${isCafe ? "Café con" : "Borrador para"} ${esc(first(p.nombre))}</h2>
      <p class="label">Escrito como escribes tú. Cámbialo lo que quieras.</p>
      <textarea class="field" id="draft" aria-label="Mensaje">${esc(text())}</textarea>
      ${isCafe ? `<div class="section"><span class="label">Huecos libres en tu calendario</span>
        <div class="chips" id="slots">${slots.map((x, k) => `<button class="chip" type="button" data-slot="${k}" aria-pressed="${k === st.slot}">${esc(x.chip)}</button>`).join("")}</div></div>` : ""}
      <div class="to"><span>Para ${esc(ch.valor)}</span><span>${esc(src(ch.fuente))}</span></div>
      <div class="actions-in"><button class="key quiet" type="button" id="keep">Seguir viendo</button><button class="key primary" type="button" id="send">Enviar</button></div>
      <p class="note">Sale de ${ch.via}${isCafe ? ", con la invitación en tu calendario" : ""}. Le llega de tu parte, no de ReiNet.</p>`);
    const ta = $("#draft", sh);
    ta.addEventListener("input", () => (st.edited = true));
    if (isCafe) $("#slots", sh).addEventListener("click", (e) => {
      const b = e.target.closest("[data-slot]"); if (!b) return;
      const prev = slots[st.slot].says;
      st.slot = +b.dataset.slot;
      $$("[data-slot]", sh).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      // keep the person's edits: swap only the slot phrase if it is still there
      ta.value = st.edited && ta.value.includes(prev) ? ta.value.replace(prev, slots[st.slot].says) : st.edited ? ta.value : text();
    });
    $("#keep", sh).addEventListener("click", () => closeSheet());
    $("#send", sh).addEventListener("click", () => {
      if (!ta.value.trim()) { ta.focus(); return; }
      vibrate(12);
      toast(isCafe ? `Enviado por ${ch.via}, con la invitación para ${slots[st.slot].says}.` : `Enviado por ${ch.via}.`);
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
      <textarea class="field" id="askdraft" aria-label="Mensaje para pedir la presentación">${esc(askText(pid, card, st.ask, st.offer))}</textarea>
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
    if (!card || card.camino !== "dos_saltos") return redirect(card ? `#/feed/${pid}` : "#/entrar");
    const fl = state.flows[cardId] || { status: "sent", sentAt: now() };
    const k = knowsFrom(card);
    const via = first(k.via.nombre);
    const target = first(card.persona.nombre);
    const st = fl.status;
    const steps = [
      ["Enlace enviado", fl.sentAt],
      [`${via} lo abre`, st !== "sent" ? fl.openAt : ""],
      [`${via} responde`, ["yes", "double", "later", "no", "declined"].includes(st) ? fl.answerAt : ""],
      ["Presentación enviada", ["yes", "double", "declined"].includes(st) ? fl.answerAt : ""],
      [st === "declined" ? `${target} no puede ahora` : `Doble sí con ${target}`, st === "double" ? fl.doubleAt : st === "declined" ? fl.declinedAt : ""],
    ];
    // declined: the target said no after the introduction was sent (the bridge's own "no" is a different end)
    const doneN = { sent: 1, yes: 4, double: 5, later: 3, no: 3, declined: 5 }[st] || 1;
    const waiting = st === "sent" || st === "yes"; // only a live wait has a step in progress
    const li = steps.map(([t, time], i) => `<li class="${i < doneN ? (i === 4 && st === "double" ? "done yes" : "done") : i === doneN && waiting ? "now" : ""}"><span class="dot"></span><span>${esc(t)}</span><span class="t">${esc(time || "—")}</span></li>`).join("");
    let title = `Esperando a ${via}`, msg = "", cta = `<button class="key dark block" type="button" data-go="#/puente/${pid}/${cardId}">Ver lo que ve ${esc(via)}</button>`;
    if (st === "double") { title = "Doble sí"; msg = `<p class="body mt-4"><span class="led-dot"></span>${esc(target)} ha dicho que sí. Tienes su contacto y escribes tú.</p>`; cta = `<button class="key primary block" type="button" data-go="#/feed/${pid}/conocer">Volver a tu feed</button>`; }
    if (st === "later") { title = `${via} puede ${fl.when === "1 mes" ? "en un mes" : "en dos semanas"}`; msg = `<p class="body mt-4">Te lo recordamos entonces. Mientras, hay más caminos.</p>`; cta = `<button class="key primary block" type="button" data-go="#/feed/${pid}/conocer">Buscar otro camino</button>`; }
    if (st === "declined") { title = `${target} no puede ahora`; msg = `<p class="body mt-4">${esc(via)} te presentó y ${esc(target)} ha dicho que no. Nadie queda mal. Hay más caminos a ${esc(card.persona.empresa)}.</p>`; cta = `<button class="key primary block" type="button" data-go="#/feed/${pid}/conocer">Buscar otro camino</button>`; }
    if (st === "no") { title = "Este camino no está disponible ahora"; msg = `<p class="body mt-4">No pasa nada. Buscamos otro por el que llegar a ${esc(card.persona.empresa)}.</p>`; cta = `<button class="key primary block" type="button" data-go="#/feed/${pid}/conocer">Buscar otro camino</button>`; }
    mount(`
      <section class="view">
        <div class="top flush"><button class="back" type="button" data-go="#/feed/${pid}/conocer" aria-label="Volver">${icon.back}</button><span class="grow"></span><span class="logo"><i></i><b>ReiNet</b></span></div>
        <span class="label kicker">Camino a ${esc(card.persona.empresa)} · por ${esc(k.via.nombre)}</span>
        <h1 class="title">${esc(title)}</h1>
        ${msg}
        <ol class="steps">${li}</ol>
        <div class="actions one end">${cta}</div>
      </section>`, st === "double" ? "done" : "bridge");
  }

  // ---------- 04 · what the bridge sees (no account) ----------
  function viewBridge(pid, cardId, stage) {
    const card = cardOf(pid, cardId);
    if (!card || card.camino !== "dos_saltos") return redirect(card ? `#/feed/${pid}` : "#/entrar");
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
          <span class="label kicker">Te piden una presentación</span>
          <h1 class="title">${esc(first(me.nombre))} quiere llegar a ${esc(p.empresa)}</h1>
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
      const intro = `Hola ${first(p.nombre)}: te presento a ${me.nombre}, ${lowerFirst(String(me.rol || ""))} en ${me.ciudad || "Madrid"}. Le interesa ${p.empresa} y quiere hacerte dos preguntas concretas. ¿Le das 15 minutos? Si te encaja, os paso el contacto.`;
      mount(`
        <section class="view">
          ${head("Enlace · sin cuenta")}
          <span class="label kicker">Tu presentación</span>
          <h1 class="title">Escrita como escribes tú</h1>
          <textarea class="field" id="intro" aria-label="Texto de la presentación">${esc(intro)}</textarea>
          <p class="note">Le llega de tu parte, no de ReiNet. ${esc(first(me.nombre))} no ve el correo de ${esc(first(p.nombre))} hasta que diga que sí.</p>
          <div class="actions end pair">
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
          <p class="body mt-4">${esc(first(me.nombre))} se ofreció a cambio a ${esc(lowerFirst(fl.offer))}. Te escribirá para hacerlo.</p>
          <div class="facts mt-6">
            ${factHtml({ v: "Guardamos lo que has dado en este enlace", s: "" })}
            ${factHtml({ v: "Si un día entras en ReiNet, cuenta para ti", s: "" })}
          </div>
          <div class="actions one end">
            <button class="key dark block" type="button" data-go="#/puente/${pid}/${cardId}/destino">Ver lo que le llega a ${esc(first(p.nombre))}</button>
          </div>
        </section>`, "done");
      return;
    }
    if (stage === "destino") {
      mount(`
        <section class="view">
          ${head("Presentación recibida")}
          <span class="label kicker">De parte de ${esc(k.via.nombre)}</span>
          <h1 class="title">${esc(first(k.via.nombre))} te presenta a ${esc(me.nombre)}</h1>
          <p class="quote">${esc(fl.intro || "")}</p>
          <div class="facts">
            ${factHtml({ v: `${me.nombre} · ${me.rol || ""}`, s: "" })}
            ${factHtml({ v: `Responde ${esc(k.via.nombre)}, que os conoce a los dos`, s: "", raw: true })}
          </div>
          <p class="note">Si dices que no, nadie sabrá por qué. Tu correo solo se comparte si dices que sí.</p>
          <div class="actions end pair">
            <button class="key" type="button" id="dno">No, gracias</button>
            <button class="key primary" type="button" id="dyes">Acepto</button>
          </div>
        </section>`, "bridge");
      $("#dyes").addEventListener("click", () => { fl.status = "double"; fl.doubleAt = now(); vibrate([10, 60, 10]); go(`#/espera/${pid}/${cardId}`); });
      $("#dno").addEventListener("click", () => { fl.status = "declined"; fl.declinedAt = now(); go(`#/espera/${pid}/${cardId}`); });
      return;
    }
    if (stage === "later") {
      mount(`
        <section class="view">
          ${head("Enlace · sin cuenta")}
          <span class="label kicker">Ahora no</span>
          <h1 class="title">¿Cuándo te viene bien?</h1>
          <div class="chips mt-4"><button class="chip" type="button" aria-pressed="true" data-w="2 semanas">En dos semanas</button><button class="chip" type="button" aria-pressed="false" data-w="1 mes">En un mes</button></div>
          <p class="body mt-4">A ${esc(first(me.nombre))} le diremos cuándo. Nada más.</p>
          <div class="actions one end"><button class="key dark block" type="button" id="ok">Confirmar</button></div>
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
          <h1 class="title mt-10">Gracias por decirlo.</h1>
          <p class="body mt-3">Presentar a alguien que no conoces bien te compromete. A ${esc(first(me.nombre))} solo le diremos que este camino no está disponible ahora.</p>
          <div class="actions one end"><button class="key block" type="button" data-go="#/espera/${pid}/${cardId}">Ver la vista de ${esc(first(me.nombre))}</button></div>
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
    // Nothing in the app opens without a signed-in account. Only the splash and the sign-in screen are public.
    if (view && view !== "acceso" && view !== "salir" && !session()) {
      sessionStorage.setItem(WANTED, location.hash);
      return redirect("#/acceso");
    }
    if (view === "acceso") return session() ? redirect(session().pid && feedOf(session().pid) ? `#/primero/${session().pid}` : "#/entrar") : viewLogin();
    if (view === "salir") { signOut(); return redirect("#/acceso"); }
    if (view === "entrar") return viewStart();
    if (view === "leyendo") { bindProfile(a); return viewReading(a); }
    if (view === "herramientas") return viewTools(a);
    if (view === "conectar") return viewSummary(a);
    if (view === "aspira") return viewAim(a);
    if (view === "busca") return viewGoal(a);
    if (view === "como") return viewWays(a);
    if (view === "primero") return viewFirst(a);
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
