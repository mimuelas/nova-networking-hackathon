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
  // Simulated (dataset) people get an illustrative Unsplash portrait that fits them: woman or man by
  // first name, older-looking for Senior, Mánager and C-level. Real people (jury, team) never do:
  // only their own photo, or initials.
  const UNS = (id, w = 240) => `https://images.unsplash.com/photo-${id}?w=${w}&h=${w}&fit=crop&crop=faces&q=70`;
  const STOCK = {
    fy: ["1494790108377-be9c29b29330", "1544005313-94ddf0286df2", "1531123897727-8f129e1688ce", "1488426862026-3ee34a7d66df", "1554151228-14d9def656e4", "1546961329-78bef0414d7c", "1548142813-c348350df52b", "1611432579699-484f7990b127", "1569913486515-b74bf7751574", "1618835962148-cf177563c6c0"],
    fs: ["1573496359142-b8d87734a5a2", "1508214751196-bcfd4ca60f91", "1567532939604-b6b5b0db2604", "1573497019940-1c28c88b4f3e", "1619895862022-09114b41f16f", "1580489944761-15a19d654956", "1607746882042-944635dfe10e", "1438761681033-6461ffad8d80"],
    my: ["1506794778202-cad84cf45f1d", "1599566150163-29194dcaad36", "1557862921-37829c790f19", "1564564321837-a57b7070ac4f", "1580518337843-f959e992563b", "1566492031773-4f4e44671857", "1531427186611-ecfd6d936c79", "1542909168-82c3e7fdca5c", "1527980965255-d3b416303d12", "1563237023-b1e970526dcb", "1584999734482-0361aecad844", "1633332755192-727a05c4013d", "1541577141970-eebc83ebe30e"],
    ms: ["1500648767791-00dcc994a43e", "1472099645785-5658abf4ff4e", "1560250097-0b93528c311a", "1519085360753-af0119f7cbe7", "1552058544-f2b08422138a", "1590086782957-93c06ef21604", "1545167622-3a6ac756afa4", "1601455763557-db1bea8a9a5a", "1507003211169-0a1dd7228f2d", "1570295999919-56ceb5ecca61"],
  };
  const SHE = new Set("Natalia Begoña Beatriz Camille Elisa Clara Claudia Ainhoa Montse Iryna Agustina Lucía Noa Yanelis Irene Mercedes Nerea Florencia Ona Hannah Rocío Valeria Samira Juliana".split(" "));
  const STOCK_OF = {};
  (function assignStock() {
    const people = new Map();
    Object.values((window.REINET || {}).feeds || {}).forEach((f) => Object.values(f.barajas || {}).forEach((l) => l.forEach((c) => {
      if (c.persona && c.persona.fuente === "dataset") people.set(c.persona.id, c.persona);
    })));
    const turn = { fy: 0, fs: 0, my: 0, ms: 0 };
    [...people.values()].sort((a, b) => a.id.localeCompare(b.id)).forEach((p) => {
      const fn = first(p.nombre);
      const g = SHE.has(fn) || (/a$/.test(fn) && fn !== "Toni") ? "f" : "m";
      const k = g + (/Senior|Mánager|C-level/.test(p.seniority || "") ? "s" : "y");
      STOCK_OF[p.id] = STOCK[k][turn[k]++ % STOCK[k].length];
    });
  })();
  const photoOf = (id, w) => FOTOS[id] || (STOCK_OF[id] ? UNS(STOCK_OF[id], w) : "");
  const face = (id, nombre, cls) => {
    const url = photoOf(id);
    const ini = esc(initials(nombre));
    return url
      ? `<span class="${cls} has-photo" data-ini="${ini}"><img src="${esc(url)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.classList.remove('has-photo');this.parentNode.textContent=this.parentNode.dataset.ini"></span>`
      : `<span class="${cls}">${ini}</span>`;
  };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const vibrate = (ms) => navigator.vibrate && navigator.vibrate(ms);
  const now = () => new Date().toLocaleTimeString(REINET_LOCALE, { hour: "2-digit", minute: "2-digit" });
  const SRC = { dataset: "Dataset · simulado", luma: "Luma", "perfil público": "Perfil público", preparado: "Preparado", ficticio: "Ficticio" };
  const src = (s) => SRC[s] || s || "";
  // Lucide icons (icons.js) everywhere; only brand logos, the ReiNet mark and the card path are drawn here
  const LU = window.LUCIDE || {};
  const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname); // working on the app on this computer
  const lu = (n, size = 20, w = 1.75) => `<svg class="lu" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LU[n] || ""}</svg>`;
  const icon = { back: lu("chevron-left", 22), down: lu("chevron-down", 16), out: lu("arrow-up-right", 16) };

  const DECKS = {
    reactivar: { name: "Reactivar", hint: "Gente que ya conoces y con la que no hablas hace tiempo. Solo sale si hay un motivo para escribir hoy." },
    conocer: { name: "Conocer", hint: "Quién está dentro de las empresas que quieres, y quién te lo puede presentar." },
    rutas: { name: "Rutas", hint: "Gente que ya hizo el camino que quieres, etapa a etapa." },
    eventos: { name: "Eventos", hint: "Eventos de Luma de esta semana en Madrid que encajan contigo." },
    recruiter: { name: "Perfiles", hint: "" },
    freelance: { name: "Freelance", hint: "" },
    ponentes: { name: "Ponentes", hint: "" },
  };

  const DECK_ICON = { reactivar: "refresh-ccw", conocer: "users", rutas: "route", eventos: "calendar", recruiter: "user-search", freelance: "briefcase", ponentes: "mic" };

  // Floating bottom menu: Inicio plus one entry per deck. Icons only; the current one shows its name.
  function navHtml(pid, cur, decks, label) {
    const items = (pid === "EMPRESA" ? [] : [["home", "Inicio", "house", `#/inicio/${pid}`]])
      .concat(decks.map((k) => [k, label(k), DECK_ICON[k] || "users", `#/feed/${pid}/${k}`]));
    return `<div class="navrow"><nav class="tabbar" aria-label="Menú">${items.map(([k, t, ic, href]) =>
      `<button type="button" data-k="${k}" data-go="${esc(href)}" aria-label="${esc(t)}"${k === cur ? ' aria-current="page"' : ""}>${lu(ic, 22)}<span class="t" aria-hidden="true">${esc(t)}</span></button>`).join("")}</nav>` +
      // your agent: a round floating key with the ReiNet mark, right next to the menu, the two centred together (it used to be a sparkles icon up top)
      (pid === "EMPRESA" ? "" : `<button class="agent-fab" type="button" data-go="#/chat/${esc(pid)}" aria-label="Tu agente">${MARK}</button>`) + "</div>";
  }
  // In-app header: the module's name and the settings key (no back arrow, no profile)
  const appTop = (pid, title, cls = "") => `<div class="app-top"><h1 class="title ${cls}">${esc(title)}</h1><span class="top-keys">${pid === "EMPRESA" ? "" : `<button class="icon-btn" type="button" data-go="#/solicitudes/${esc(pid)}" aria-label="Solicitudes">${lu("inbox", 22)}</button>`}<button class="icon-btn" type="button" data-go="#/ajustes/${esc(pid)}" aria-label="Configuración">${lu("settings", 22)}</button></span></div>`;

  const state = { onb: {}, idx: {}, flows: {}, sent: [], toastT: 0 };

  // toast: a line of text, or (with an icon) a small card with a title and a detail, from the top
  function toast(text, sub, ic) {
    let t = $(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.innerHTML = `${ic ? `<span class="toast-ic">${lu(ic, 16, 2.4)}</span>` : ""}<span class="toast-t"><b>${esc(text)}</b>${sub ? `<span>${esc(sub)}</span>` : ""}</span>`;
    t.classList.toggle("rich", !!ic);
    // toasts come up from the bottom (Angels, 13/12): just above the keys or the tab bar of the screen, never over them
    // (the keys in the lower part of the visible screen, the tab bar or an open sheet: the toast rises above the highest one)
    const ph = ($(".phone") || document.body).getBoundingClientRect(), floor = Math.min(innerHeight, ph.bottom), from = floor - 0.4 * (floor - Math.max(0, ph.top));
    const bars = $$("main#app .view:not([inert]) .key, main#app .view:not([inert]) .tabbar").map((b) => b.getBoundingClientRect())
      .filter((r) => r.height && r.top >= from && r.bottom <= floor + 1);
    const sh = $(".sheet.on"); if (sh) bars.push(sh.getBoundingClientRect());
    t.style.bottom = bars.length ? `${innerHeight - Math.min(...bars.map((r) => r.top)) + 12}px` : "calc(24px + env(safe-area-inset-bottom))";
    t.classList.remove("on"); void t.offsetWidth; t.classList.add("on");
    clearTimeout(state.toastT);
    state.toastT = setTimeout(() => t.classList.remove("on"), ic ? 3200 : 2400);
  }

  // Changing screens fades out, then in: the old view stays on top as a fading copy (no ids, inert)
  // and the new one fades in underneath once it has gone. The swap itself stays synchronous for the code after mount().
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  function mount(html, mood) {
    phone.dataset.mood = mood;
    const old = app.firstElementChild;
    // the menu entry that was open, to carry the menu over to the next screen
    const fromK = old && ($(".tabbar button[aria-current]", old) || {}).dataset?.k;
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
    // Home and the modules share the menu: it stays on top, without fading, and the dark pill
    // slides from the entry you left to the one you opened (the rest of the screen fades as usual)
    const nav = v && $(".tabbar", v), toB = nav && $("button[aria-current]", nav);
    if (fromK && toB && !reduceMotion.matches) {
      v.classList.add("carry");
      const setCur = (k) => $$("button", nav).forEach((b) => (b.dataset.k === k ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")));
      if (toB.dataset.k !== fromK && $(`button[data-k="${fromK}"]`, nav)) {
        const toK = toB.dataset.k;
        setCur(fromK);
        requestAnimationFrame(() => requestAnimationFrame(() => setCur(toK)));
      }
    }
    window.scrollTo(0, 0);
    // move focus to the new screen's heading so screen readers announce it
    const h = v && v.querySelector("h1");
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }

  // Every history entry remembers the screen it came from (history.state.from), so "Volver" is the
  // browser's back: it never adds an entry, and a loader or redirect hands its own origin on.
  let move = "push", here = null;
  function go(hash) { move = "push"; location.hash = hash; }
  // for moves the person didn't ask for (splash, loaders, redirects): no new history entry
  function redirect(hash) { move = "replace"; location.replace(hash); }
  // "Volver": the previous screen if this one was opened from inside the app, else the given parent
  function goBack(fallback) { const st = history.state; if (st && st.from) history.back(); else redirect(fallback); }
  function stamp() {
    const st = history.state;
    if (st && "from" in st) here = { hash: location.hash, from: st.from };
    else {
      here = { hash: location.hash, from: move === "replace" ? (here && here.from) || null : (here && here.hash) || null };
      history.replaceState({ from: here.from }, "");
    }
    move = "push";
  }

  // ---------- account ----------
  // You sign in with Google and the account lives in Supabase (db.js, table accounts): email, name, photo,
  // the profile you chose, onboarding, progress and sent messages. localStorage only keeps a copy so the
  // screens can read it at once: "reinet:cuentas" maps email -> profile id, "reinet:sesion" is who is signed in.
  const DB = window.ReiNetDB;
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
    if (s.email) { const a = accounts(); a[s.email] = pid; localStorage.setItem(ACC, JSON.stringify(a)); }
    localStorage.setItem(SES, JSON.stringify({ ...s, pid }));
    DB.bind(pid);
  }
  // Entering by picking your name (no Google): a session without email, on an anonymous account.
  // Picking another name before finishing onboarding (back to the start, a different person) makes the
  // anonymous session that person: new name, no profile until they choose one, same account.
  function ensureSession(name) {
    const s = session();
    if (s && s.email) return;
    if (s) {
      if (s.name !== name) { localStorage.setItem(SES, JSON.stringify({ ...s, name: name || "", pid: null })); DB.rename(name); }
      if (DB.account()) return;
    } else localStorage.setItem(SES, JSON.stringify({ email: "", name: name || "", picture: "", pid: null }));
    DB.anonymous(name).then(() => { const now = session(); if (now && now.pid) DB.bind(now.pid); });
  }
  // What the database holds for the signed-in account replaces what this browser remembered.
  function restore(snap) {
    if (!snap || !snap.account) return false;
    const a = snap.account, progress = a.progress || {};
    localStorage.setItem(SES, JSON.stringify({ email: a.email || "", name: a.name || "", picture: a.picture || "", pid: a.app_pid || null }));
    if (a.email && a.app_pid) { const m = accounts(); m[a.email] = a.app_pid; localStorage.setItem(ACC, JSON.stringify(m)); }
    state.onb = a.onboarding || {};
    state.idx = progress.idx || {};
    state.flows = progress.flows || {};
    state.sent = snap.messages || [];
    localStorage.setItem(TIPS, JSON.stringify(a.tips || {}));
    return true;
  }
  // Keeps the account in the database up to date: db.js writes only what changed.
  function sync() {
    if (session()) DB.save({ onboarding: state.onb, progress: { idx: state.idx, flows: state.flows }, tips: readJson(TIPS, {}) }, state.sent);
  }
  function signOut() {
    sync();
    DB.signOut();
    localStorage.removeItem(SES);
    Object.assign(state, { onb: {}, idx: {}, flows: {}, sent: [] });
    // Otherwise Google would sign the same account back in without asking.
    if (window.google && google.accounts) google.accounts.id.disableAutoSelect();
  }

  function feedOf(pid) { return D.feeds[pid]; }

  // Nobody is left without events: when the engine matched none to someone (the team, for one),
  // they get this week's real Luma events in Madrid, sorted by date, with no claim that they fit.
  (function fillEvents() {
    const pool = new Map();
    Object.values(D.feeds).forEach((f) => (f.barajas.eventos || []).forEach((c) => { if (c.evento && !pool.has(c.evento.url)) pool.set(c.evento.url, c); }));
    const general = [...pool.values()].sort((a, b) => a.evento.inicio.localeCompare(b.evento.inicio)).slice(0, 3);
    Object.entries(D.feeds).forEach(([pid, f]) => {
      if (pid === "EMPRESA" || !("eventos" in f.barajas) || f.barajas.eventos.length) return;
      f.barajas.eventos = general.map((c) => Object.assign({}, c, {
        id: `eve-${pid}-${c.evento.url.split("/").pop()}`,
        motivos: [{ texto: "Evento abierto de esta semana en Madrid", fuente: "luma", campo: c.evento.url }],
        por_que: "Evento real de esta semana en Madrid",
      }));
    });
  })();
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
      setTimeout(() => redirect(me && onboarded(me.pid) ? `#/inicio/${me.pid}` : me ? "#/entrar" : "#/acceso"), 220);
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
  let gsiNonce = null;
  async function onGoogle(response) {
    let who;
    try { who = readIdToken(response.credential); } catch { who = null; }
    if (!who || !who.email) return toast("Google no ha devuelto tu cuenta. Prueba otra vez.");
    toast("Entrando…");
    // The account is opened in Supabase with Google's token; if that fails, the session stays in this browser.
    const snap = await DB.google(response.credential, gsiNonce && gsiNonce.raw).catch(() => null);
    const pid = restore(snap) ? session().pid : signIn({ email: String(who.email).toLowerCase(), name: who.name || who.given_name, picture: who.picture });
    // someone found live (V-… or S-…): their cards come back from the server before deciding where to go
    await window.ReiNetVivo.restore(session());
    vibrate(8);
    const wanted = sessionStorage.getItem(WANTED);
    sessionStorage.removeItem(WANTED);
    if (pid && feedOf(pid)) {
      toast(`Hola de nuevo, ${first(feedOf(pid).quien.nombre)}`);
      return redirect(wanted || `#/inicio/${pid}`);
    }
    redirect("#/entrar");
  }
  function viewLogin() { viewStart(true); }
  // Brand marks for the social sign-in (not Lucide: they are logos)
  const GOOGLE_G = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>';
  const APPLE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="#000" aria-hidden="true"><path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>';

  // ---------- 01 · start: type your name and surname, the engine looks you up live ----------
  const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  // Start headline: the end of the sentence types itself, erases and changes
  // typed letter by letter, so translated here and not on screen (in English some come out the same: kept once)
  const NEXT = [...new Set(["tu próximo cofounder", "tu próxima compañera de trabajo", "tu próximo empleado", "tu próxima mentora", "tu próximo cliente", "tu próxima socia", "tu próximo compañero de trabajo"].map(T))];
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

  function viewStart(login) {
    const acct = session() || {};
    // someone halfway through onboarding (profile already read) can carry on from here
    const mine = acct.pid && feedOf(acct.pid) && feedOf(acct.pid).quien ? feedOf(acct.pid) : null;
    mount(`
      <section class="view start">
        <div class="start-c">
        ${MARK}
        <span class="wordmark">ReiNet</span>
        <h1 class="display">Haz crecer tu red.</h1>
        <p class="typer">En cuestión de segundos, te encontramos a<br><span class="tw"><span id="tw" aria-hidden="true"></span><i class="caret"></i></span><span class="sr">tu próximo cofounder, compañero de trabajo o empleado.</span></p>
        <form class="search" id="qf" role="search">
          <label class="sr" for="q">Busca tu perfil: escribe tu nombre y apellidos</label>
          <div class="search-box">
            ${lu("search", 20)}
            <input id="q" type="text" enterkeyhint="search" autocomplete="name" spellcheck="false" placeholder="Escribe tu nombre y apellidos">
            <button class="go" type="submit" id="go" aria-label="Buscarme" hidden>${lu("arrow-right", 20, 2)}</button>
          </div>
          <p class="search-help" id="qHelp" role="alert" hidden>Para buscarte necesitamos al menos un apellido</p>
        </form>
        </div>
        ${login ? `
        <div class="social">
          <span class="or">o conéctate con</span>
          <div class="social-row">
            <div class="soc-slot"><button class="key soc" type="button" id="gsiFallback" aria-label="Continuar con Google">${GOOGLE_G}<span>Google</span></button><div class="gsi-over" id="gsi"></div></div>
            <button class="key soc" type="button" data-soc="Apple" aria-label="Continuar con Apple">${APPLE}<span>Apple</span></button>
            <button class="key soc" type="button" data-soc="LinkedIn" aria-label="Continuar con LinkedIn"><svg viewBox="0 0 24 24" width="18" height="18" fill="${TOOL_LOGO.linkedin[0]}" aria-hidden="true"><path d="${TOOL_LOGO.linkedin[1]}"/></svg><span>LinkedIn</span></button>
          </div>
        </div>` : ""}
        <!-- signed in: who you are is the search field's value; erase it with backspace to look someone else up -->
        <div class="start-foot">
          <button class="lang-key" type="button" id="langKey" aria-haspopup="dialog" aria-label="${window.ReiNetI18n.lang === "en" ? "Language: English" : "Idioma: español"}" data-no-i18n>${lu("globe", 20)}</button>
          <p class="foot note">De Google solo leemos tu nombre, tu correo y tu foto, y los guardamos en tu cuenta de ReiNet. <a class="linkish" href="../privacidad/">Privacidad</a></p>
        </div>
      </section>`, "start");
    typewriter($("#tw"));
    $("#langKey").addEventListener("click", langSheet);
    const q = $("#q"), goBtn = $("#go");
    // no list to pick from: with a first name and a surname the engine's real tools look the person up live (vivo.js)
    const typed = () => q.value.trim().replace(/\s+/g, " ");
    const me = (mine ? mine.quien.nombre : acct.name || "").trim().replace(/\s+/g, " ");
    const ready = () => typed().split(" ").length >= 2;
    // the arrow shows only once there is a name and a surname; Enter without a surname says what is missing
    const help = $("#qHelp");
    const render = () => { goBtn.hidden = !ready(); if (ready()) help.hidden = true; };
    q.addEventListener("input", render);
    // looking yourself up is enough to enter the demo: it opens a session without Google if there is none
    $("#qf").addEventListener("submit", (e) => {
      e.preventDefault();
      if (!ready()) { help.hidden = !typed(); return q.focus(); }
      // halfway through onboarding and still yourself: carry on where you left it
      if (mine && typed() === me) return go(`#/conectar/${encodeURIComponent(acct.pid)}`);
      ensureSession(typed());
      go(`#/vivo/${encodeURIComponent(typed())}`);
    });
    if (login) {
      $$(".soc[data-soc]").forEach((b) => b.addEventListener("click", () =>
        toast(`Entrar con ${b.dataset.soc} llegará pronto`, "De momento, busca tu nombre o entra con Google.", "clock")));
      const slot = $("#gsi");
      let gsi = "loading";
      $("#gsiFallback").addEventListener("click", () => toast(gsi === "error" ? "No se ha podido cargar Google. Comprueba la conexión." : "Cargando el acceso con Google…"));
      // Google's own button (it handles the sign-in) sits invisibly over our Google key, same size,
      // so the key keeps the project's look and the click still goes to Google; until it loads, our key toasts
      Promise.all([loadGoogle(), DB.nonce()]).then(([, nonce]) => {
        if (!app.contains(slot)) return;
        gsiNonce = nonce;
        google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: onGoogle, nonce: nonce.hashed, auto_select: false, ux_mode: "popup" });
        slot.innerHTML = "";
        google.accounts.id.renderButton(slot, { type: "standard", shape: "pill", theme: "outline", size: "large", text: "continue_with", locale: window.ReiNetI18n.lang, width: Math.round(slot.getBoundingClientRect().width) || 120 });
        slot.classList.add("on");
      }).catch(() => { gsi = "error"; });
    }
    // Signed in: your name is already typed (the one Google gave, or the person you were reading), so you only
    // tap the arrow. Not you: erase it with backspace and type yours (no clear button, decided by Angels).
    if (!login && me) { q.value = me; render(); }
    // On a phone, typing (keyboard up): the typing line folds away and the field rises right under the headline, so
    // it is already in sight and Safari doesn't push the whole screen up. Done on touchstart, before the keyboard opens.
    if (matchMedia("(pointer: coarse)").matches) {
      const view = $(".view.start", app); let off = 0;
      const lift = () => { clearTimeout(off); view.classList.add("typing"); };
      q.addEventListener("touchstart", lift, { passive: true });
      q.addEventListener("focus", () => { lift(); requestAnimationFrame(() => window.scrollTo(0, 0)); });
      // a short wait on blur, so a tap on the arrow lands before the layout moves back
      q.addEventListener("blur", () => { off = setTimeout(() => view.classList.remove("typing"), 180); });
    }
  }

  // Language sheet (globe key on the start screen): Español / English, each in its own language, the current one checked
  function langSheet() {
    const cur = window.ReiNetI18n.lang;
    const sh = sheet(`<h2 class="title" data-no-i18n>${cur === "en" ? "Language" : "Idioma"}</h2>
      <div class="lang-opts" data-no-i18n>${[["es", "Español"], ["en", "English"]].map(([k, t]) =>
        `<button class="lang-opt" type="button" lang="${k}" data-l="${k}" aria-pressed="${k === cur}"><span>${t}</span>${k === cur ? CHECK : ""}</button>`).join("")}</div>`);
    $$(".lang-opt", sh).forEach((b) => b.addEventListener("click", () => (b.dataset.l === cur ? closeSheet() : window.ReiNetI18n.set(b.dataset.l))));
  }

  // ---------- 02 · onboarding after picking yourself ----------
  // summary of what we know → profile you aim for → what you look for → how you like to connect
  // → thinking → "we have your first next X" with one card
  const onb = (pid) => (state.onb[pid] ||= { cv: false });
  // Inicio is home only once onboarding is over; before that the start screen lets you pick another person.
  // Accounts from before the `hecho` mark count as done if they already moved through a deck.
  const onboarded = (pid) => !!(pid && feedOf(pid) && ((state.onb[pid] || {}).hecho || Object.keys(state.idx).some((k) => k.startsWith(`${pid}/`))));
  const GOALS = [
    ["trabajo", "Trabajo", "Un puesto nuevo o un cambio de rumbo", "trabajo"],
    ["clientes", "Clientes", "Proyectos o gente que te contrate", "cliente"],
    ["inversor", "Inversor", "Financiación para lo que montas", "inversor"],
    ["network", "Network", "Gente con la que compartir y aprender", "contacto"],
    ["otro", "Otro", "Cuéntanos qué", "conexión"],
  ];
  const WAYS = [
    ["eventos", "Eventos", "Conocer gente en persona"],
    ["cafe", "Café virtual", "Un café de 20 minutos"],
    ["mensajes", "Enviar mensajes", "Escribir y que te contesten"],
  ];
  const GOAL_ICON = { trabajo: "briefcase", clientes: "handshake", inversor: "trending-up", network: "network", otro: "sparkles" };
  const WAY_ICON = { eventos: "calendar-days", cafe: "coffee", mensajes: "message-circle" };

  // Onboarding art: a super-soft preview of what you will get. A white mini card floats on a peach
  // wash under the logo; its line says what the answer brings and its icons light up as you pick.
  const ART_LINE = {
    eventos: "Un evento esta semana en Madrid",
    cafe: "Un café de 20 min con tu red",
    mensajes: "Un mensaje ya escrito, de tu parte",
    trabajo: "Gente dentro de tus empresas",
    clientes: "Gente que puede contratarte",
    inversor: "Gente que invierte en lo tuyo",
    network: "Gente con la que compartir y aprender",
    otro: "Gente para lo que nos cuentes",
  };
  const ART_AIM = [["user", "user"], ["route", "route"], ["aim", "briefcase"]];
  function artHtml(icons, on, line) {
    return `<div class="onb-art" aria-hidden="true"><div class="art">
      <div class="art-mark">${MARK}</div>
      <div class="art-card">
        <div class="art-bar"><span id="artLine">${esc(line)}</span></div>
        <div class="art-ics">${icons.map(([k, ic]) => `<span data-k="${k}" class="${on.includes(k) ? "on" : ""}">${lu(ic, 26, 1.6)}</span>`).join("")}</div>
      </div></div></div>`;
  }
  function setArt(on, line) {
    $$(".art-ics [data-k]", app).forEach((s) => s.classList.toggle("on", on.includes(s.dataset.k)));
    const l = $("#artLine", app);
    if (!l || l.textContent === line || l.textContent === T(line)) return; // on screen it may already be in English
    l.classList.add("swap");
    setTimeout(() => { l.textContent = line; l.classList.remove("swap"); }, 160);
  }
  const lineFor = (picked, fallback) => (picked.length ? ART_LINE[picked[0]] : fallback);
  // J- jury and T- team (prepared), V- someone read live and S- someone of the room (feed built on the spot, vivo.js): real people
  const isPrepId = (pid) => /^(J|T|V|S)-/.test(pid);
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
  // four steps: Cuéntanos · aspira · cómo conectar · por dónde te escriben (match.js draws the last one with this same header)
  const ONB_STEPS = 4;
  const onbSteps = (n) => `<div class="onb-steps"><span class="sr">Paso ${n} de ${ONB_STEPS}</span>${Array.from({ length: ONB_STEPS }, (_, i) => `<i class="${i < n ? "on" : ""}" aria-hidden="true"></i>`).join("")}</div>`;
  const onbTop = (back, n) => `<div class="top flush"><button class="back" type="button" data-go="${back}" aria-label="Volver">${icon.back}</button>${n ? onbSteps(n) : ""}</div>`;
  const CHECK = lu("check", 14, 2.6);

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
    // a live read needs no source line (asked by Angels); simulated people keep theirs so it never passes as real
    const srcLine = imp.en_vivo ? "" : isPrepId(pid) ? "Perfil público y lo que conectaste" : "Datos del reto (simulado) y lo que conectaste";
    mount(`
      <section class="view onb">
        ${onbTop("#/entrar", 0)}
        <div class="sum-card">
          <div class="sum-id">${face(pid, q.nombre, "avatar xl")}<h1 class="title">Hola, ${esc(first(q.nombre))}</h1>
            <p class="muted">Esto es lo que hemos leído de ti.</p></div>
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
          ${srcLine ? `<p class="sum-src">${esc(srcLine)}</p>` : ""}
        </div>
        <div class="actions one onb-act">
          <button class="key primary block" type="button" data-go="#/cuentanos/${esc(pid)}">${missingCv && !o.cv ? "Seguir sin CV" : "Seguir"}</button>
        </div>
      </section>`, "connect");
    const cv = $("#cv");
    if (cv && !o.cv) cv.addEventListener("click", () => {
      cv.textContent = "Subiendo…"; cv.disabled = true;
      setTimeout(() => { o.cv = true; vibrate(8); if (app.contains(cv)) viewSummary(pid); }, 600);
    });
  }

  // ---------- Claude reads what you write (POST /api/intencion) ----------
  // Your own words ("Cuéntanos", the answer to Claude's question, any "Otro") become an intent profile that is kept in
  // the account (onboarding[pid].intencion, Supabase) and read by the chat, the round of agents and the search outside.
  const STEPS = ["aspira", "como"]; // what you look for is asked on "Cuéntanos qué buscas" itself
  const secs = (ms) => `${(ms / 1000).toFixed(1).replace(".", ",")} s`;
  const todo = (o) => (o.intencion ? STEPS.filter((s) => (o.intencion.falta || []).includes(s)) : STEPS);
  const nextStep = (pid, cur) => { const t = todo(onb(pid)), i = cur ? t.indexOf(cur) : -1; return t[i + 1] ? `#/${t[i + 1]}/${pid}` : `#/contacto/${pid}/onb`; };
  const prevStep = (pid, cur) => { const t = todo(onb(pid)), i = t.indexOf(cur); return i > 0 ? `#/${t[i - 1]}/${pid}` : `#/cuentanos/${pid}`; };
  function profileFor(pid) {
    const q = feedOf(pid).quien || {};
    return { nombre: q.nombre, titular: q.titular, rol: q.rol || q.cargo, empresa: q.empresa, sector: q.sector || q.area, seniority: q.seniority, ciudad: q.ciudad, temas: (q.temas || []).slice(0, 8) };
  }
  // apply = false: Claude's reading is kept but the tiles, aim and ways you chose stay as they are
  async function readIntent(pid, textos, apply = true) {
    const o = onb(pid), t = await DB.token();
    const r = await fetch("/api/intencion", { method: "POST", headers: { "Content-Type": "application/json", ...(t ? { Authorization: `Bearer ${t}` } : {}) },
      body: JSON.stringify({ perfil: profileFor(pid), textos, lang: window.ReiNetI18n.lang, ...(o.intencion ? { previo: o.intencion } : {}) }), signal: AbortSignal.timeout(60000) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.intencion) throw new Error(d.error || `El servidor contestó ${r.status}`);
    o.intencion = { ...d.intencion, ms: d.ms };
    // what Claude understood pre-fills the questions that follow, so none of them starts from zero
    if (!apply) { sync(); return o.intencion; }
    if (o.intencion.busca.length) { o.buscas = o.intencion.busca.slice(); o.busca = o.buscas[0]; }
    if (o.intencion.roles.length && !o.aspiraMano) o.aspira = o.intencion.roles[0];
    if (o.intencion.como.length) o.como = o.intencion.como.slice();
    sync();
    return o.intencion;
  }
  const said = (o, pregunta, respuesta) => { o.textos = (o.textos || []).concat({ pregunta, respuesta }); return o.textos; };
  const thinking = (btn, text) => { btn.disabled = true; btn.classList.add("busy"); btn.innerHTML = `<i class="vivo-spin"></i> ${esc(text)}`; };

  // ---------- people for your goal: your agent searches with what Claude understood ----------
  // The engine's own decks only find people who share a sector it reads in your headline, so many people got events
  // only. Here the search uses Claude's reading of your words (a_quien, busqueda) through buscar_fuera; what comes back
  // is kept in the account (onboarding[pid].gente) and shown in Inicio with "Pasar" / "Match".
  const GOAL_OBJ = { clientes: "vender", trabajo: "vender", inversor: "inversion", network: null };
  const DECIDERS = '("founder" OR "CEO" OR "CTO" OR "head of" OR "director")';
  const searching = {};
  function findPeople(pid) {
    if (searching[pid]) return searching[pid];
    const o = onb(pid), it = o.intencion || {}, q = feedOf(pid).quien || {};
    // a paying goal wins over the suggested «Network» tile, whatever order they were picked in
    const objetivo = GOAL_OBJ[["clientes", "trabajo", "inversor"].find((k) => (o.buscas || []).includes(k))] ?? null;
    const words = it.busqueda || [].concat(it.roles || [], it.sectores || []).slice(0, 3).join(" ") || o.aspira || q.cargo || "";
    const consulta = words ? (objetivo === "vender" ? `${DECIDERS} ${words}` : objetivo === "inversion" ? `("investor" OR "business angel") ${words}` : words) : undefined;
    const vistos = (o.gente || []).map((g) => g.url);
    const args = { objetivo, limite: 8, pais: "es", ...(consulta ? { consulta } : {}),
      perfil: { nombre: q.nombre, rol: q.cargo || q.rol, empresa: q.empresa, ciudad: q.ciudad || "Madrid", busca: [].concat(it.roles || [], it.palabras_clave || []).slice(0, 8), texto: [it.entiendo, q.titular].filter(Boolean).join(" ") } };
    o.buscando = true;
    searching[pid] = window.ReiNetVivo.tool("buscar_fuera", args).then((r) => {
      const why = { vender: "puede contratar lo que ofreces", inversion: "invierte en proyectos como el tuyo" }[objetivo] || "encaja con lo que buscas";
      const nuevos = (r.gente || []).filter((g) => !vistos.includes(g.url)).map((g) => ({ nombre: g.nombre, titular: g.titular || "", url: g.url, ...(g.foto ? { foto: g.foto } : {}), motivo: `${first(g.nombre)} ${why}: ${g.titular || "su perfil público lo dice"}` }));
      o.gente = (o.gente || []).filter((g) => g.estado).concat(nuevos);
      o.buscadoCon = it.a_quien || words;
      // the search engine gives no photos: the first card waits for its face (one read, ~4-5 s, under "Tu agente está
      // buscando…"); the rest are read together in the background and are ready before they come up
      const pics = (gs) => window.ReiNetVivo.tool("fotos_perfil", { urls: gs.map((g) => g.url) })
        .then((f) => {
          gs.forEach((g) => {
            const u = (f.fotos || {})[g.url];
            if (!u) return;
            g.foto = u;
            // the card is already on screen with initials (the photo came after the 6 s cap): put the face in place
            const card = document.getElementById("g0"), av = card && card.dataset.url === g.url && card.querySelector(".avatar:not(.has-photo)");
            if (!av) return;
            const img = new Image();
            img.referrerPolicy = "no-referrer"; img.alt = "";
            img.onload = () => { av.textContent = ""; av.classList.add("has-photo"); av.appendChild(img); };
            img.src = u;
          });
          sync();
        }).catch(() => {});
      const [g1, ...rest] = nuevos.filter((g) => g.url && !g.foto);
      if (!g1) return nuevos.length;
      if (rest.length) pics(rest);
      // never more than 6 s for the first face: if the provider is slow the card shows initials and the photo lands later
      return Promise.race([pics([g1]), new Promise((ok) => setTimeout(ok, 6000))]).then(() => nuevos.length);
    }).catch(() => 0).finally(() => { o.buscando = false; delete searching[pid]; sync(); });
    return searching[pid];
  }

  // Goal tiles alone still get Claude's reading. Since the tiles-first onboarding (13/12) the text box only opens with
  // «Otro»: without a reading there was no search outside, so people only got the engine's decks (often just events).
  // Here what they picked becomes the text Claude reads, then the agent searches; Inicio shows it while it works.
  const reading = {}, readOnce = {};
  function tilesText(pid) {
    const o = onb(pid), goal = (k) => GOALS.find((g) => g[0] === k), way = (k) => (WAYS.find((w) => w[0] === k) || [k, k])[1];
    const busca = (o.buscas || []).filter((k) => k !== "otro" && goal(k)).map((k) => `${goal(k)[1]} (${goal(k)[2]})`);
    return [
      busca.length && { pregunta: "Qué busco", respuesta: busca.join(", ") },
      (o.aspira || "").trim() && { pregunta: "Perfil al que aspiro", respuesta: o.aspira.trim() },
      (o.como || []).length && { pregunta: "Cómo me gusta conectar", respuesta: o.como.map(way).join(", ") },
    ].filter(Boolean);
  }
  // keepPicks: the tiles, aim and ways they chose stay as they are (Claude's reading only adds who to look for)
  function refine(pid, textos, keepPicks) {
    if (reading[pid]) return reading[pid];
    const o = onb(pid);
    const home = () => { if (location.hash.startsWith(`#/inicio/${pid}`)) viewHome(pid); };
    reading[pid] = readIntent(pid, textos, !keepPicks).then((it) => {
      // it may arrive in the middle of onboarding (the search starts at step 1): every step still shows
      if (keepPicks) { it.falta = STEPS.slice(); if (!it.busca.length) it.busca = (o.buscas || []).filter((k) => GOAL_OBJ[k] !== undefined); sync(); }
      delete reading[pid];
      const p = findPeople(pid); home(); return p;
    }).catch(() => {}).finally(() => { delete reading[pid]; home(); });
    return reading[pid];
  }

  // Step 1, "Cuéntanos qué buscas" (Angels, 13/12, option B): the goal tiles of "¿Qué buscas?" with Cuéntanos' copy,
  // "Otro", and under them the text box Claude reads. With text, Claude reads it and what it understood shows up on this
  // same screen; the tiles you picked stay yours. Step 2 is «¿A qué perfil aspiras?», step 3 «¿Cómo te gusta conectar?».
  // The default aim chip: no new profile, grow where you are (kept as an empty aim, so no search for "people who got to…").
  const STAY = "Crecer en mi rol actual";
  const stayChip = (o) => `<button class="chip" type="button" data-v="" aria-pressed="${!o.aspira.trim()}">${STAY}</button>`;
  const INTENT_ROWS = [["roles", "Perfiles"], ["busca", "Buscas"], ["modalidad", "Cómo quieres trabajar"], ["sectores", "Sectores"], ["palabras_clave", "Palabras clave"]];
  function viewTell(pid) {
    const f = feedOf(pid);
    if (!f) return redirect("#/entrar");
    const o = onb(pid), it = o.intencion, first_ = (o.textos || [])[0], said0 = first_ ? first_.respuesta : "";
    const sug = suggestGoal(pid);
    if (!Array.isArray(o.buscas)) o.buscas = [o.busca || sug].filter(Boolean);
    const syncGoals = () => { o.busca = o.buscas[0] || ""; };
    syncGoals();
    const label = (k, v) => (k === "busca" ? (GOALS.find((g) => g[0] === v) || [, v])[1] : v);
    const tiles = it ? "" : `
        <div class="picks tiles" id="picks">${GOALS.filter(([k]) => k !== "otro").map(([k, t, d]) => choice(k, t, d, o.buscas.includes(k), k === sug, GOAL_ICON[k])).join("")}</div>
        <button class="search-box other${said0 ? " on" : ""}" type="button" id="otherBox" aria-expanded="${!!said0}" aria-controls="tell">Otro: cuéntanos qué buscas<span class="pick-c" aria-hidden="true">${CHECK}</span></button>`;
    const understood = it ? `
        <p class="intent-says">${lu("sparkles", 18)}<span>${esc(it.entiendo)}</span></p>
        <div class="intent-q">
          <p class="body"><b>${esc(it.pregunta.texto)}</b></p>
          <div class="chips" id="opts">${it.pregunta.opciones.map((v) => `<button class="chip" type="button" data-v="${esc(v)}" aria-pressed="false">${esc(v)}</button>`).join("")}</div>
        </div>
        <div class="intent-rows" id="rows">${INTENT_ROWS.filter(([k]) => (it[k] || []).length).map(([k, t]) => `
          <div class="intent-row"><span class="k">${esc(t)}</span><span class="chips">${it[k].map((v, i) => `<button class="chip intent-chip" type="button" data-k="${k}" data-i="${i}" aria-label="Quitar ${esc(label(k, v))}">${esc(label(k, v))} ${lu("x", 14)}</button>`).join("")}</span></div>`).join("")}</div>
        <p class="sum-src">Leído por Claude en ${secs(it.ms || 0)} · se guarda en tu cuenta y lo usa tu agente</p>` : "";
    mount(`
      <section class="view onb">
        ${onbTop(`#/conectar/${esc(pid)}`, 1)}
        <h1 class="title">Cuéntanos qué buscas</h1>
        <p class="sub">${it ? "Esto es lo que hemos entendido de ti. Si algo no encaja, cámbialo en tu texto o quita lo que sobre." : "A qué te dedicas y qué quieres ahora, a tu manera. Claude lo lee para buscarte a la gente adecuada."}</p>
        ${tiles}
        <label class="sr" for="tell">Qué haces y qué buscas</label>
        <textarea class="tell-box${it ? " read" : " under"}" id="tell" rows="${it ? 3 : 4}"${it || said0 ? "" : " hidden"} placeholder="Por ejemplo: soy ingeniero de datos, quiero hacerme autónomo y busco mis primeros clientes de proyectos cloud">${esc(said0)}</textarea>
        ${understood}
        <div class="actions one onb-act"><button class="key primary block" type="button" id="next">${it ? "Así es, seguir" : "Seguir"}</button></div>
      </section>`, "connect");
    const box = $("#tell"), next = $("#next");
    let pick = "";
    const changed = () => box.value.trim() !== said0.trim();
    // before Claude reads, the text box only counts while "Otro" keeps it open
    const written = () => !box.hidden && box.value.trim().length >= 8;
    const upd = () => {
      // before Claude reads: a goal or words long enough to read (1-7 characters wait instead of being dropped)
      if (!it) { next.disabled = (!box.hidden && !!box.value.trim() && !written()) || (!o.buscas.length && !written()); return; }
      next.disabled = !written();
      next.textContent = pick || changed() ? "Seguir" : "Así es, seguir";
    };
    box.addEventListener("input", upd); upd();
    if (!it) {
      $$("#picks .pick").forEach((b) => b.addEventListener("click", () => {
        const k = b.dataset.k, on = !o.buscas.includes(k);
        o.buscas = on ? o.buscas.concat(k) : o.buscas.filter((x) => x !== k);
        syncGoals(); vibrate(6);
        b.setAttribute("aria-pressed", String(on));
        setArt(o.buscas, lineFor(o.buscas, "Elige qué buscas"));
        upd();
      }));
      // "Otro" opens the text box Claude reads (closed, the screen stays compact); tapping it again closes it
      $("#otherBox").addEventListener("click", (e) => {
        const open = box.hidden;
        box.hidden = !open;
        e.currentTarget.classList.toggle("on", open);
        e.currentTarget.setAttribute("aria-expanded", String(open));
        vibrate(6); upd();
        if (open) box.focus();
      });
    }
    if (it) {
      $$("#rows .intent-chip").forEach((b) => b.addEventListener("click", () => {
        it[b.dataset.k].splice(+b.dataset.i, 1);
        if (b.dataset.k === "busca") { o.buscas = it.busca.slice(); o.busca = o.buscas[0] || ""; if (!it.busca.length && !it.falta.includes("busca")) it.falta.push("busca"); }
        if (b.dataset.k === "roles" && !it.roles.length && !it.falta.includes("aspira")) it.falta.push("aspira");
        if (b.dataset.k === "roles" && !o.aspiraMano && !it.roles.includes(o.aspira)) o.aspira = it.roles[0] || "";
        vibrate(6); sync(); viewTell(pid);
      }));
      $$("#opts .chip").forEach((b) => b.addEventListener("click", () => {
        pick = b.getAttribute("aria-pressed") === "true" ? "" : b.dataset.v;
        $$("#opts .chip").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.v === pick)));
        upd();
      }));
    }
    next.addEventListener("click", async () => {
      const text = box.value.trim();
      if (!it) {
        const picked = o.buscas.filter((k) => k !== "otro");
        const keep = () => { if (picked.length && o.intencion) { o.buscas = picked; o.busca = picked[0] || ""; o.intencion.busca = picked.filter((k) => GOALS.some((g) => g[0] === k)); } sync(); };
        // tiles only: on to the next step; "Otro" goes to Claude in the background, the tiles stay as you left them
        if (!written()) {
          delete o.intencion; o.textos = []; o.buscas = picked; syncGoals();
          sync();
          // a goal that asks for people (clients, a job, investors): Claude reads the tiles and the agent searches now,
          // while steps 2-4 are answered, so the people are ready when the first-steps deck opens
          if (wantsPeople(o) && !reading[pid]) { readOnce[pid] = true; refine(pid, tilesText(pid), true); }
          return go(nextStep(pid));
        }
        // your words: Claude reads them and this same screen shows what it understood
        thinking(next, "Claude está leyendo lo que has escrito…");
        o.textos = [{ pregunta: "Qué haces y qué buscas", respuesta: text }];
        try { await readIntent(pid, o.textos); keep(); if (app.contains(next)) viewTell(pid); }
        catch (e) { toast("No hemos podido leerlo ahora", `${e.message}. Seguimos con las preguntas.`, "alert-triangle"); go(nextStep(pid)); }
        return;
      }
      if (!pick && !changed()) return go(nextStep(pid));
      // you rewrote your words and/or answered Claude's question: it reads again and you move on
      thinking(next, "Claude está afinando tu perfil…");
      const before = { intencion: o.intencion, textos: o.textos, aspira: o.aspira, buscas: o.buscas, busca: o.busca, como: o.como };
      if (changed()) { delete o.intencion; o.textos = [{ pregunta: "Qué haces y qué buscas", respuesta: text }]; }
      try { await readIntent(pid, pick ? said(o, it.pregunta.texto, pick) : o.textos); }
      catch (e) { Object.assign(o, before); sync(); toast("No hemos podido afinarlo", `${e.message}. Seguimos con lo que ya habíamos entendido.`, "alert-triangle"); }
      if (app.contains(next)) go(nextStep(pid));
    });
  }

  function viewAim(pid) {
    const f = feedOf(pid);
    if (!f) return redirect("#/entrar");
    const o = onb(pid), roles = (o.intencion && o.intencion.roles) || [];
    const sugg = [...new Set(roles.concat(suggestAims(pid)))].slice(0, 6);
    if (o.aspira == null) o.aspira = "";
    const aimOn = () => (o.aspira.trim() ? ["user", "route", "aim"] : ["user", "route"]);
    const aimLine = () => (o.aspira.trim() ? `Gente que ya llegó a ${o.aspira.trim()}` : "Gente que ya hizo ese camino");
    mount(`
      <section class="view onb">
        ${onbTop(o.intencion ? prevStep(pid, "aspira") : `#/cuentanos/${esc(pid)}`, 2)}
        <h1 class="title">¿A qué perfil aspiras?</h1>
        <p class="sub">${roles.length ? "Los primeros salen de lo que nos contaste. Elige uno o escríbelo." : "Lo que te gustaría ser en uno o dos años. Buscamos gente que ya hizo ese camino."}</p>
        <label class="sr" for="aim">Escribe el perfil al que aspiras</label>
        <div class="search-box aim-box"><input id="aim" type="text" autocomplete="off" placeholder="Escríbelo a tu manera" value="${esc(sugg.includes(o.aspira) ? "" : o.aspira)}"></div>
        <div class="chips aim-pills" id="aims">${stayChip(o)}${sugg.map((s) => `<button class="chip" type="button" data-v="${esc(s)}" aria-pressed="${s === o.aspira}">${esc(s)}</button>`).join("")}</div>
        <div class="actions one onb-act"><button class="key primary block" type="button" id="next">Seguir</button></div>
      </section>`, "connect");
    const input = $("#aim"), next = $("#next");
    const sync = () => { setArt(aimOn(), aimLine()); };
    $$("#aims .chip").forEach((b) => b.addEventListener("click", () => {
      o.aspira = b.dataset.v; o.aspiraMano = true; input.value = "";
      $$("#aims .chip").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); sync();
    }));
    input.addEventListener("input", () => {
      o.aspira = input.value || ($("#aims .chip[aria-pressed=true]") || {}).dataset?.v || ""; o.aspiraMano = !!input.value;
      if (input.value) $$("#aims .chip").forEach((x) => x.setAttribute("aria-pressed", "false"));
      sync();
    });
    sync();
    next.addEventListener("click", () => go(nextStep(pid, "aspira")));
  }

  const choice = (k, t, d, on, sug, ic) => `
    <button class="pick" type="button" data-k="${k}" aria-pressed="${on}">
      <span class="pick-ic">${lu(ic, 22, 1.5)}</span>
      <span class="pick-t">${esc(t)}${sug ? '<span class="sug">Sugerido</span>' : ""}</span>
      <span class="pick-d">${esc(d)}</span>
      <span class="pick-c">${CHECK}</span>
    </button>`;

  function viewGoal(pid) {
    const f = feedOf(pid);
    if (!f) return redirect("#/entrar");
    const o = onb(pid), told = !!(o.intencion && o.intencion.busca.length), sug = told ? "" : suggestGoal(pid);
    // several goals can be picked; o.busca keeps the first one for the screens that name a single goal
    if (!Array.isArray(o.buscas)) o.buscas = [o.busca || sug];
    const syncGoals = () => { o.busca = o.buscas[0] || ""; };
    syncGoals();
    mount(`
      <section class="view onb">
        ${onbTop(o.intencion ? prevStep(pid, "busca") : `#/cuentanos/${esc(pid)}`, 3)}
        <h1 class="title">¿Qué buscas?</h1>
        <p class="sub">${told ? "Lo hemos marcado por lo que nos contaste. Cambia lo que quieras." : "Te marcamos lo que encaja con tu perfil. Puedes elegir más de una."}</p>
        <div class="picks tiles" id="picks">${GOALS.filter(([k]) => k !== "otro").map(([k, t, d]) => choice(k, t, d, o.buscas.includes(k), k === sug, GOAL_ICON[k])).join("")}</div>
        <div class="search-box other${(o.otro || "").trim() ? " on" : ""}" id="otherBox"><input id="other" type="text" autocomplete="off" aria-label="Otra cosa que buscas" placeholder="Otro: cuéntanos qué buscas" value="${esc(o.otro || "")}"><span class="pick-c" aria-hidden="true">${CHECK}</span></div>
        <div class="actions one onb-act"><button class="key primary block" type="button" id="goalNext">Seguir</button></div>
      </section>`, "connect");
    const next = $("#goalNext");
    next.disabled = !o.buscas.length;
    // "Otro" goes back to Claude too, in the background: the tiles you picked stay as you left them
    next.addEventListener("click", () => {
      const other = (o.otro || "").trim(), to = nextStep(pid, "busca");
      if (other && other !== o.otroLeido) {
        o.otroLeido = other;
        const picked = o.buscas.slice(), dest = to;
        readIntent(pid, said(o, "Qué buscas (otro)", other)).then(() => { o.buscas = picked; o.busca = picked[0] || ""; sync(); }, () => {});
        return go(dest);
      }
      go(to);
    });
    $$("#picks .pick").forEach((b) => b.addEventListener("click", () => {
      const k = b.dataset.k, on = !o.buscas.includes(k);
      o.buscas = on ? o.buscas.concat(k) : o.buscas.filter((x) => x !== k);
      syncGoals(); vibrate(6);
      b.setAttribute("aria-pressed", String(on));
      next.disabled = !o.buscas.length;
      setArt(o.buscas, lineFor(o.buscas, "Elige qué buscas"));
    }));
    // "Otro" is a quiet field under the tiles: writing in it counts as picking it
    $("#other").addEventListener("input", (e) => {
      o.otro = e.target.value;
      const has = !!o.otro.trim();
      o.buscas = o.buscas.filter((x) => x !== "otro").concat(has ? ["otro"] : []);
      $("#otherBox").classList.toggle("on", has);
      syncGoals();
      next.disabled = !o.buscas.length;
    });
  }

  function viewWays(pid) {
    const f = feedOf(pid);
    if (!f) return redirect("#/entrar");
    const o = onb(pid);
    // nothing picked by default (Angels, 13/12): Buscar waits until you choose; only what Claude read in your words pre-fills it
    if (!o.como) o.como = [];
    mount(`
      <section class="view onb">
        ${onbTop(o.intencion ? prevStep(pid, "como") : `#/aspira/${esc(pid)}`, 3)}
        <h1 class="title">¿Cómo te gusta conectar?</h1>
        <p class="sub">Elige una o varias. Así te proponemos el primer paso que más te va.</p>
        <div class="picks tiles stacked" id="picks">${WAYS.map(([k, t, d]) => choice(k, t, d, o.como.includes(k), false, WAY_ICON[k])).join("")}</div>
        <div class="actions one onb-act"><button class="key primary block" type="button" id="next">Buscar</button></div>
      </section>`, "connect");
    const next = $("#next");
    const sync = () => { next.disabled = !o.como.length; setArt(o.como, lineFor(o.como, "Elige cómo te gusta conectar")); };
    $$("#picks .pick").forEach((b) => b.addEventListener("click", () => {
      const k = b.dataset.k; vibrate(6);
      o.como = o.como.includes(k) ? o.como.filter((x) => x !== k) : o.como.concat(k);
      b.setAttribute("aria-pressed", String(o.como.includes(k))); sync();
    }));
    sync();
    next.addEventListener("click", () => go(nextStep(pid, "como")));
  }

  // the first card: from the deck that fits what you look for and how you like to connect
  function pickFirst(pid) {
    const f = feedOf(pid), o = onb(pid), B = f.barajas;
    const has = (d) => B[d] && B[d].length;
    const ORDER = { trabajo: ["conocer", "rutas", "reactivar"], clientes: ["conocer", "reactivar"], inversor: ["conocer", "reactivar"], network: ["reactivar", "conocer", "eventos"], otro: ["reactivar", "conocer"] };
    const goals = (o.buscas && o.buscas.length) ? o.buscas : [o.busca];
    let order = [...new Set(goals.flatMap((g) => ORDER[g] || []))];
    if (!order.length) order = ["conocer", "reactivar"];
    if ((o.como || [])[0] === "eventos") order = ["eventos"].concat(order);
    if (pid === "EMPRESA") order = Object.keys(B);
    const deck = order.find(has) || Object.keys(B).find(has);
    return deck ? { deck, card: B[deck][0], n: B[deck].length } : null;
  }

  // Saved for later (first steps): kept in the account with the onboarding (onboarding[pid].guardados), shown in Inicio
  const savedKey = (deck, card) => `${deck}/${card.id}`;
  const isSaved = (pid, deck, card) => (onb(pid).guardados || []).includes(savedKey(deck, card));
  function toggleSaved(pid, deck, card) {
    const o = onb(pid), k = savedKey(deck, card), on = !(o.guardados || []).includes(k);
    o.guardados = on ? (o.guardados || []).concat(k) : o.guardados.filter((x) => x !== k);
    sync();
    return on;
  }

  // What to do with a card, from how you like to connect (the first one you picked):
  // an event → sign up; a two-hop path → ask the bridge; a café or a message → the draft for it.
  function actionFor(pid, deck, card, long) {
    const way = (onb(pid).como || [])[0] || "mensajes";
    // the CTA says what you chose in onboarding: a message, a virtual café or going to an event
    if (deck === "eventos") return { kind: "event", label: "Asistir al evento" };
    const pr = primaryFor(deck, card), name = first(card.persona.nombre);
    if (pr.kind === "ask") return { kind: "ask", label: pr.label };
    if (way === "cafe" && deck !== "rutas") return { kind: "cafe", label: "Proponer café virtual" };
    return { kind: "draft", label: long ? `Enviar mensaje a ${name}` : "Enviar mensaje" };
  }
  function runAction(pid, deck, card, act, after) {
    if (act.kind === "event") return openEvent(pid, card, after);
    if (act.kind === "ask") return openAsk(pid, card);
    openDraft(pid, card, after, act.kind === "cafe");
  }

  // The first screen: five first steps, stacked like a deck (the best deck first, then the others).
  // Right (swipe or the main button) does the step, left passes; each card slides out to its side.
  // The people your agent found for your goal (findPeople) come first, with their photo; the engine's decks fill the rest.
  // When you asked for people (clients, a job, investors), events only come in if there is nobody else to show.
  const FIRST_N = 5;
  const goalCards = (pid) => (onb(pid).gente || []).filter((g) => !g.estado).slice(0, FIRST_N)
    .map((g, j) => ({ deck: "gente", card: Object.assign(g, { id: g.url }), j }));
  const wantsPeople = (o) => (o.buscas || [o.busca]).some((k) => ["clientes", "trabajo", "inversor"].includes(k)) && (o.como || [])[0] !== "eventos";
  // one kind per deck, never people and events mixed: people (yours first), or events when that is what fits
  // (you like events most and asked for no people) or all there is
  function engineCards(pid, n, events) {
    const B = feedOf(pid).barajas, pick = pickFirst(pid);
    if (!pick || n <= 0) return [];
    const decks = [pick.deck].concat(Object.keys(B).filter((k) => k !== pick.deck)).filter((d) => (d === "eventos") === events);
    const out = [];
    for (const d of decks)
      for (let j = 0; j < (B[d] || []).length && out.length < n; j++) out.push({ deck: d, card: B[d][j], j });
    return out;
  }
  function firstCards(pid) {
    const g = goalCards(pid), pick = pickFirst(pid);
    const events = !g.length && !!pick && pick.deck === "eventos" && !wantsPeople(onb(pid));
    const out = events ? engineCards(pid, FIRST_N, true) : g.concat(engineCards(pid, FIRST_N - g.length, false));
    return out.length ? out : engineCards(pid, FIRST_N, true);
  }
  function viewFirst(pid) {
    const f = feedOf(pid);
    if (!f) return redirect("#/entrar");
    const o = onb(pid), F = (state.firstCards ||= {}), pending = reading[pid] || searching[pid];
    // the agent is still looking (Claude's reading, then the search and the first faces): the deck waits for all of it,
    // up to 20 s, on a loading screen (cards being dealt), so it opens complete instead of filling in later
    if (!F[pid] && pending && !(state.firstWaited ||= {})[pid]) {
      state.firstWaited[pid] = true;
      const who = (o.intencion || {}).a_quien;
      const lines = ["Claude está leyendo lo que buscas", who ? `Tu agente busca ${who}` : "Tu agente busca gente para tu objetivo", "Poniendo cara a cada uno"];
      mount(`
        <section class="view first fit">
          <h1 class="title first-h">Preparando tus primeros pasos</h1>
          <div class="stack first-stack deal" aria-hidden="true">
            <div class="card ghost g3"></div><div class="card ghost g2"></div>
            <div class="card ghost g1"><i class="gh-av"></i><i class="gh-l w70"></i><i class="gh-l w45"></i><i class="gh-l w90"></i><i class="gh-l w60"></i></div>
          </div>
          <p class="first-count deal-line" id="dealLine" role="status"><i class="vivo-spin"></i><span>${esc(lines[0])}…</span></p>
          <div class="first-act"><button class="key quiet first-more" type="button" data-go="#/inicio/${esc(pid)}">Saltar por ahora</button></div>
        </section>`, "done");
      let k = 0;
      const tick = setInterval(() => {
        const el = $("#dealLine span");
        if (!el) return clearInterval(tick);
        k = Math.min(k + 1, lines.length - 1);
        el.textContent = `${lines[k]}…`;
      }, 3500);
      Promise.race([Promise.resolve(pending), new Promise((ok) => setTimeout(ok, 20000))])
        .then(() => { clearInterval(tick); if (location.hash === `#/primero/${pid}`) viewFirst(pid); });
      return;
    }
    // the deck is built once per visit to the app, so coming back from «Ver ficha» keeps your place in it
    const cards = (F[pid] ||= firstCards(pid));
    if (!cards.length) return redirect(`#/inicio/${pid}`);
    const x = (GOALS.find((g) => g[0] === o.busca) || GOALS[3])[3];
    state.firstAt = state.firstAt || {};
    mount(`
      <section class="view first fit">
        <h1 class="title first-h">¡Tenemos tus primeros pasos hacia tu siguiente ${esc(x)}!</h1>
        <p class="first-kind">${cards[0].deck === "eventos" ? `${lu("calendar", 14)} Eventos a los que ir` : `${lu("users", 14)} Personas para conocer`}</p>
        <div class="stack first-stack" id="stack"></div>
        <p class="first-count num" id="firstCount" aria-live="polite"></p>
        <div class="first-act">
          <div class="actions first-btns" id="acts"></div>
          <button class="key quiet first-more" type="button" data-go="#/inicio/${esc(pid)}">Saltar por ahora</button>
        </div>
      </section>`, "done");
    renderFirst(pid, cards);
  }
  // promoted: the card on top is the one that was already showing behind, so it takes its place without an entry animation
  const FIRST_OUT = 420;
  function renderFirst(pid, cards, promoted = false) {
    const i = state.firstAt[pid] || 0, stack = $("#stack"), acts = $("#acts"), count = $("#firstCount");
    if (!stack) return;
    stack.classList.remove("advancing");
    const arrive = promoted ? " arrive" : "";
    // «4 de 5» sits under the deck, not inside the card, so the card keeps its height for the person
    count.textContent = i < cards.length ? `${i + 1} de ${cards.length}` : "";
    // passed every one: ask why (a few quick reasons and a free line), so the next ones fit better
    if (i >= cards.length && !(state.firstActed || {})[pid]) return askWhy(pid, cards.length);
    if (i >= cards.length) {
      stack.innerHTML = `<div class="empty first-done card in"><h2 class="title">Has visto tus ${cards.length} primeros pasos</h2>
        <p class="body">En Inicio tienes más, cada uno con su motivo para escribir.</p></div>`;
      acts.className = "actions first-btns one";
      acts.innerHTML = `<button class="key primary block" type="button" data-go="#/inicio/${esc(pid)}">Ir a Inicio</button>`;
      const more = $(".first-more"); if (more) more.hidden = true;
      return;
    }
    const { deck, card, j } = cards[i];
    const act = deck === "gente" ? { kind: "match", label: "Match" } : actionFor(pid, deck, card, true);
    const behind = cards.slice(i + 1, i + 3).map((c, k) => k === 0
      ? `<div class="card behind b1 peek${arrive}" aria-hidden="true" inert>${cardHtml(pid, c.deck, c.card, i + 1, 0)}<i class="peek-veil"></i></div>`
      : `<div class="card behind b${k + 1}${arrive}" aria-hidden="true"></div>`).reverse().join("");
    stack.innerHTML = `${behind}<article class="card${promoted ? "" : " in"}" id="card">
        <span class="stamp yes" aria-hidden="true">${esc(act.kind === "event" ? "Asistir" : act.kind === "cafe" ? "Café" : act.kind === "ask" ? "Pedir" : act.kind === "match" ? "Match" : "Mensaje")}</span>
        <span class="stamp no" aria-hidden="true">Pasar</span>
        ${deck === "gente" ? "" : `<button class="save-key" type="button" id="saveCard" aria-pressed="${isSaved(pid, deck, card)}" aria-label="Guardar para más tarde" title="Guardar para más tarde">${lu("bookmark", 20)}</button>`}
        ${cardHtml(pid, deck, card, i, 0)}</article>`;
    acts.className = "actions first-btns";
    acts.innerHTML = `<button class="key" type="button" id="pass">${lu("x", 18, 2)} Pasar</button>` +
      `<button class="key primary" type="button" id="primary">${esc(act.label)}</button>`;
    const el = $("#card");
    // every card in the deck gets the height of the tallest of the five, so passing one
    // doesn't make the stack (and the headline centred with it) jump up and down
    // ...but never taller than the room the screen leaves (the page doesn't scroll, so the keys stay above Safari's bar):
    // a card that doesn't fit drops its last facts, whole lines, and «Ver ficha» has the rest
    // (the room is measured with the stack stretched over all the free height for a moment)
    const cs = getComputedStyle(stack);
    stack.style.flex = "1 1 0px";
    const room = Math.floor(stack.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom));
    stack.style.flex = "";
    const h = Math.min(deckHeight(pid, cards, stack), room > 160 ? room : Infinity);
    el.style.height = `${h}px`;
    $$(".card.behind", stack).forEach((b) => (b.style.height = `${h}px`));
    [el, $(".card.behind.peek", stack)].forEach(fitCard);
    const reveal = (p) => stack.style.setProperty("--reveal", String(p));
    reveal(0);
    const next = (dir) => {
      reveal(1);
      stack.classList.add("advancing");
      el.classList.remove("in");
      el.classList.add(dir === "right" ? "out-right" : "out-left");
      vibrate(8);
      // the feed and Home pick up after the cards seen here
      const key = `${pid}/${deck}`;
      state.idx[key] = Math.max(state.idx[key] || 0, j + 1);
      state.firstAt[pid] = i + 1;
      if (dir === "right") (state.firstActed ||= {})[pid] = true;
      // a person from your agent's search: passed here is passed in Inicio too (a match is marked by the match itself)
      if (deck === "gente" && !card.estado) { card.estado = "pasado"; sync(); }
      // swap only once the card has left and the one behind has fully come forward
      setTimeout(() => { if (app.contains(el)) renderFirst(pid, cards, true); }, FIRST_OUT + 30);
    };
    // Match sends the double-yes request, as Inicio's «Gente para tu objetivo» does
    let asking = false;
    const doMatch = async () => {
      if (asking) return;
      asking = true; $("#primary").disabled = true; vibrate(10);
      const r = await window.ReiNetMatch.ask({ pid, ref: card.url, nombre: card.nombre, url: card.url, motivo: card.motivo });
      asking = false;
      if (!app.contains(el)) return;
      if (!r || !r.ok) { $("#primary").disabled = false; el.style.transform = ""; return toast("No se pudo enviar", (r && r.error) || "Prueba otra vez", "alert-triangle"); }
      card.estado = "match"; sync();
      toast("Match enviado", `Si ${first(card.nombre)} dice que sí, tenéis doble sí y os ponemos en contacto`, "check");
      next("right");
    };
    const doPrimary = () => (deck === "gente" ? doMatch() : runAction(pid, deck, card, act, () => next("right")));
    $("#pass").addEventListener("click", () => next("left"));
    $("#primary").addEventListener("click", doPrimary);
    // save for later: the card stays (you can still pass or take the step); it waits in Inicio › Guardados
    if ($("#saveCard")) $("#saveCard").addEventListener("click", (e) => {
      const on = toggleSaved(pid, deck, card);
      e.currentTarget.setAttribute("aria-pressed", String(on)); vibrate(6);
      if (on) toast("Guardado para más tarde", "Lo tienes en Inicio, en Guardados", "bookmark");
    });
    // while dragging, the side it will go to shows as a stamp on the card
    const yes = $(".stamp.yes", el), no = $(".stamp.no", el);
    swipe(el, () => next("left"), doPrimary, (dx) => {
      reveal(Math.min(1, Math.abs(dx) / 160));
      yes.style.opacity = String(Math.max(0, Math.min(1, dx / 90)));
      no.style.opacity = String(Math.max(0, Math.min(1, -dx / 90)));
    });
    if (i === 0) swipeDemo(el);
  }

  // A first-step card cut to its height: its last facts go, one at a time, until the rest fits
  function fitCard(c) {
    if (!c) return;
    const facts = $$(".facts .fact", c);
    while (facts.length > 1 && c.scrollHeight > c.clientHeight + 1) facts.pop().remove();
  }
  // Measures the cards off-screen at the stack's width and returns the tallest
  function deckHeight(pid, rest, stack) {
    const m = document.createElement("article");
    m.className = "card measure";
    stack.appendChild(m);
    let max = 0;
    rest.forEach(({ deck, card }, k) => {
      m.innerHTML = cardHtml(pid, deck, card, k, 0);
      max = Math.max(max, m.offsetHeight);
    });
    m.remove();
    return max;
  }

  // All five passed: no blame, just "what was off?" with quick reasons (several allowed) and a free line.
  const WHY = ["No son de mi sector", "Buscaba otro perfil", "Ya los conozco", "Están lejos de mí", "No es buen momento"];
  function askWhy(pid, n) {
    const stack = $("#stack"), acts = $("#acts"), picked = new Set();
    stack.innerHTML = `<div class="first-done why-card card in">
        <h2 class="title">Ninguno te ha encajado, ¿verdad?</h2>
        <p class="body">Cuéntanos qué ha fallado y afinamos los siguientes.</p>
        <div class="chips sm" id="why" role="group" aria-label="Qué ha fallado">${WHY.map((t) => `<button class="chip" type="button" aria-pressed="false">${esc(t)}</button>`).join("")}</div>
        <label class="sr" for="whyText">Otra cosa</label>
        <textarea class="field why-text" id="whyText" rows="2" placeholder="Otra cosa: cuéntanoslo a tu manera"></textarea>
      </div>`;
    acts.className = "actions first-btns one";
    acts.innerHTML = `<button class="key primary block" type="button" id="whySend" disabled>Enviar y afinar</button>`;
    const more = $(".first-more"), head = $(".first-h");
    if (more) { more.textContent = "Ahora no"; more.hidden = false; }
    // the headline promised steps; now it says we'll adjust them
    if (head) head.textContent = "Afinemos tus próximos pasos";
    const send = $("#whySend"), txt = $("#whyText");
    const sync = () => { send.disabled = !picked.size && !txt.value.trim(); };
    $("#why").addEventListener("click", (e) => {
      const b = e.target.closest(".chip"); if (!b) return;
      const on = b.getAttribute("aria-pressed") !== "true";
      b.setAttribute("aria-pressed", String(on));
      on ? picked.add(b.textContent) : picked.delete(b.textContent);
      vibrate(6); sync();
    });
    txt.addEventListener("input", sync);
    send.addEventListener("click", () => {
      (state.feedback ||= []).push({ pid, at: now(), seen: n, reasons: [...picked], text: txt.value.trim() });
      // Claude reads the reasons and their words, changes who to look for, and the agent searches again
      const o = onb(pid), why = [picked.size ? `No me encajaban: ${[...picked].join(", ")}` : "", txt.value.trim()].filter(Boolean).join(". ");
      if (!o.intencion) o.textos = tilesText(pid);
      refine(pid, said(o, "Lo que no encajaba de los primeros pasos (todos eran eventos o gente de las listas)", why), false);
      vibrate(12);
      toast("Gracias, nos lo apuntamos", "Tus próximas propuestas irán por ahí", "check");
      go(`#/inicio/${pid}`);
    });
  }

  // Mini onboarding for the swipe: once, the top card slides right and left by itself with a hand
  // and a caption over it, for about 3.5 s, then it goes. A tap ends it sooner.
  function swipeDemo(el) {
    if (seenTip("swipe")) return;
    markTip("swipe");
    const ov = document.createElement("div");
    ov.className = "swipe-demo";
    ov.setAttribute("role", "status");
    ov.innerHTML = `<span class="swipe-hand">${lu("hand", 30)}</span><p class="swipe-cap">Desliza a la derecha para dar el paso, a la izquierda para pasar</p>`;
    el.parentNode.appendChild(ov);
    let gone = false;
    const end = () => {
      if (gone) return; gone = true;
      el.classList.remove("demo");
      ov.classList.add("out");
      setTimeout(() => ov.remove(), 300);
    };
    // the entry animation has to go first, or it would win over the demo one
    setTimeout(() => { if (!gone && app.contains(el)) { el.classList.remove("in"); el.classList.add("demo"); ov.classList.add("on"); } }, 700);
    setTimeout(end, 4300);
    ov.addEventListener("pointerdown", end);
    el.addEventListener("pointerdown", end);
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
  const TOOLS = [["Claude", "Claude conectado", "tools/claude.png"], ["Nova", "Nova conectado", "tools/nova.png"], ["Shakers", "Shakers conectado", "tools/shakers.png"]];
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
      else setTimeout(() => { if (app.contains(list)) redirect(`#/conectar/${pid}`); }, STEP);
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
  // ---------- 03 · generating your connections ----------
  function viewGenerating(pid) {
    const f = feedOf(pid);
    if (!f) return redirect("#/entrar");
    const isCompany = pid === "EMPRESA";
    const o = onb(pid);
    o.hecho = true;
    const x = (GOALS.find((g) => g[0] === o.busca) || GOALS[3])[3];
    const steps = isCompany
      ? ["Conectando con Claude", "Leyendo las búsquedas", "Mirando perfiles del reto", "Viendo cómo prefiere cada uno que le escriban"]
      // three lines, about 1.3 s each (it was up to six at 2 s, ~14 s): the wait says what it does and gets out of the way
      : [o.intencion ? "Entendiendo lo que buscas" : "Repasando tus respuestas",
         o.aspira ? `Buscando gente que ya llegó a ${o.aspira}` : o.intencion && o.intencion.a_quien ? `Tu agente busca ${o.intencion.a_quien}` : `Buscando tu siguiente ${x}`,
         "Encontrando quién te puede presentar"];
    if (!isCompany && o.intencion && !(o.gente || []).length) findPeople(pid);
    if (!isCompany && !o.intencion) { const t = tilesText(pid); if (t.length) { readOnce[pid] = true; refine(pid, t, true); } }
    loader(isCompany ? "Estamos preparando tu búsqueda" : "Conectándote con tu gente", steps,
      isCompany ? `#/feed/${pid}/${Object.keys(f.barajas)[0]}` : `#/primero/${pid}`, isCompany ? 2000 : 1300);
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
    const counter = n ? `<span class="label num">${i + 1} de ${n}</span>` : "";
    if (deck === "gente") {
      // someone your agent found outside (public profile): photo, headline, why them, and their LinkedIn
      if (card.foto) FOTOS["F-" + card.url] = card.foto;
      return `
        <div class="who">${face("F-" + card.url, card.nombre, "avatar face")}<div class="who-t"><h2 class="title">${esc(card.nombre)}</h2><p class="meta">${esc(card.titular)}</p></div></div>
        <p class="why-row"><span class="why">${esc(card.motivo)}</span></p>
        <div class="facts">${factHtml({ v: "Lo ha encontrado tu agente para tu objetivo", s: "Perfil público" })}</div>
        <a class="more" href="${esc(card.url)}" target="_blank" rel="noopener">Ver su LinkedIn ${lu("chevron-right", 16)}</a>`;
    }
    if (deck === "eventos") {
      const e = card.evento;
      const d = new Date(e.inicio);
      const mon = d.toLocaleDateString(REINET_LOCALE, { month: "short", timeZone: "Europe/Madrid" }).replace(".", "");
      const day = d.toLocaleDateString(REINET_LOCALE, { day: "numeric", timeZone: "Europe/Madrid" });
      const when = d.toLocaleDateString(REINET_LOCALE, { weekday: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });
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
    const middle = middleHtml(deck, card, isPrep);
    return `
      ${counter ? `<div class="card-top end">${counter}</div>` : ""}
      <div class="who">${face(p.id, p.nombre, "avatar face")}<div class="who-t"><h2 class="title">${esc(p.nombre)}</h2><p class="meta">${esc(meta)}</p></div></div>
      ${middle}
      <p class="why-row"><span class="why">${esc(card.por_que || card.titular)}</span></p>
      <div class="facts">${visible.map(factHtml).join("")}</div>
      ${same ? `<p class="source">Fuente: ${esc(same)}</p>` : ""}
      <a class="more" href="#/ficha/${esc(pid)}/${esc(deck)}/${esc(card.id)}">Ver ficha ${lu("chevron-right", 16)}</a>`;
  }

  // the path to someone (Tú … them) or, for routes, the stages of their career
  function middleHtml(deck, card, isPrep) {
    if (deck === "rutas") {
      return `<ol class="stages">${(card.etapas || []).map((s) => `<li><div class="p">${esc(s.puesto)}</div><div class="e num">${esc(s.empresa)} · ${esc((s.desde || "").slice(0, 4))}–${esc((s.hasta || "hoy").slice(0, 4))}</div></li>`).join("")}</ol>`;
    }
    const k = pathFor(card, deck, isPrep);
    return `<div class="path">${pathSvgSafe(k)}<div class="ends"><span>Tú</span><span class="mid">${esc(k.mid)}</span><span>${esc(k.end)}</span></div></div>`;
  }

  // The full profile behind "Ver ficha": photo, why now, the path, everything we know with its
  // source, where to find them, and the same step as the card.
  function viewProfile(pid, deck, cardId) {
    const f = feedOf(pid);
    const card = f && cardOf(pid, cardId);
    if (!card || !card.persona) return redirect(f ? `#/feed/${pid}/${deck}` : "#/entrar");
    const p = card.persona, isPrep = isPrepId(pid);
    const meta = [p.rol, p.empresa, p.ciudad].filter(Boolean).join(" · ");
    const tags = [...new Set([p.area, p.sector, p.seniority].filter(Boolean))];
    const facts = factsFor(card), social = socialRows(p);
    const url = photoOf(p.id, 720), stock = !FOTOS[p.id] && !!url;
    const act = actionFor(pid, deck, card, true);
    const back = () => goBack(`#/feed/${pid}/${deck}`);
    mount(`
      <section class="view ficha">
        <div class="ficha-top"><button class="back" type="button" id="back" aria-label="Volver">${icon.back}</button></div>
        <div class="ficha-hero">
          <div class="ficha-photo${url ? "" : " ini"}">${url ? `<img src="${esc(url)}" alt="" referrerpolicy="no-referrer" onerror="this.parentNode.classList.add('ini');this.replaceWith(document.createTextNode('${esc(initials(p.nombre))}'))">` : esc(initials(p.nombre))}</div>
          <h1 class="title" tabindex="-1">${esc(p.nombre)}</h1>
          <p class="meta">${esc(meta)}</p>
          ${tags.length ? `<div class="ficha-tags">${tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>` : ""}
        </div>
        <section class="ficha-sec">
          <h2 class="sec-t">Por qué ahora</h2>
          <p class="ficha-why">${esc(card.por_que || card.titular || "")}</p>
          ${middleHtml(deck, card, isPrep)}
        </section>
        ${facts.length ? `<section class="ficha-sec"><h2 class="sec-t">Lo que sabemos</h2><div class="facts">${facts.map(factHtml).join("")}</div></section>` : ""}
        ${social.length ? `<section class="ficha-sec"><h2 class="sec-t">Más sobre ${esc(first(p.nombre))}</h2><div class="facts">${social.map(factHtml).join("")}</div></section>` : ""}
        <p class="source">${p.fuente === "dataset" ? "Persona simulada del kit del hackathon" : "Perfil real"}${stock ? " · foto ilustrativa de Unsplash" : ""}</p>
        <div class="ficha-acts">
          <button class="key primary block" type="button" id="primary">${esc(act.label)}</button>
          <button class="key quiet ghost block" type="button" id="keep">Volver</button>
        </div>
      </section>`, isPrep || pid === "EMPRESA" ? "conocer" : deck);
    $("#back").addEventListener("click", back);
    $("#keep").addEventListener("click", back);
    $("#primary").addEventListener("click", () => runAction(pid, deck, card, act, () => {
      // done from the profile: the deck (and the first screen) move past this card
      const key = `${pid}/${deck}`, j = (f.barajas[deck] || []).indexOf(card);
      if (j >= 0) state.idx[key] = Math.max(state.idx[key] || 0, j + 1);
      if (state.firstAt && typeof firstCards === "function") {
        const at = firstCards(pid).findIndex((x) => x.card === card);
        if (at >= 0 && (state.firstAt[pid] || 0) === at) state.firstAt[pid] = at + 1;
        if (at >= 0) (state.firstActed ||= {})[pid] = true;
      }
      back();
    }));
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
        <div class="deck-head">${appTop(pid, label(deck), "deck-title")}<p class="deck-hint">${esc(hint)}</p></div>
        <div class="stack" id="stack"></div>
        <div class="actions" id="acts"></div>
        ${navHtml(pid, deck, decks, label)}
      </section>`, mood);
    renderCard(pid, deck, true);
    setTimeout(() => navIntro(pid, decks, label, () => coach([SWIPE_TIP])), 650);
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
    // the next cards wait behind the top one, like a deck (blank surfaces, same height)
    const behind = list.slice(i + 1, i + 3).map((_, k) => `<div class="card behind b${k + 1}" aria-hidden="true"></div>`).reverse().join("");
    stack.innerHTML = `${behind}<article class="card in" id="card">${cardHtml(pid, deck, card, i, list.length)}</article>`;
    const act = actionFor(pid, deck, card);
    acts.className = "actions";
    acts.innerHTML = `<button class="key" type="button" id="pass">${lu("x", 18, 2)} Pasar</button>` +
      `<button class="key primary" type="button" id="primary">${esc(act.label)}</button>`;
    const el = $("#card");
    const fit = () => $$(".card.behind", stack).forEach((b) => (b.style.height = `${el.offsetHeight}px`));
    fit();
    const next = (dir) => {
      el.classList.add(dir === "right" ? "out-right" : "out-left");
      vibrate(8);
      state.idx[key] = i + 1;
      // only if this card is still on screen (the deck or view may have changed meanwhile)
      setTimeout(() => { if (app.contains(el)) renderCard(pid, deck); }, 200);
    };
    const doPrimary = () => runAction(pid, deck, card, act, () => next("right"));
    $("#pass").addEventListener("click", () => next("left"));
    $("#primary").addEventListener("click", doPrimary);
    swipe(el, () => next("left"), doPrimary);
  }

  function swipe(el, onLeft, onRight, onMove) {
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
      if (onMove) onMove(dx);
    });
    const reset = () => { x0 = null; dragging = false; el.classList.remove("dragging"); el.style.transform = ""; if (onMove) onMove(0); };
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
      const wd = d.toLocaleDateString(REINET_LOCALE, { weekday: "long" });
      const mon = d.toLocaleDateString(REINET_LOCALE, { month: "short" }).replace(".", "");
      const month = d.toLocaleDateString(REINET_LOCALE, { month: "long" });
      out.push({ chip: `${d.toLocaleDateString(REINET_LOCALE, { weekday: "short" }).replace(".", "")} ${d.getDate()} ${mon} · ${h}`, says: `el ${wd} ${d.getDate()} de ${month} ${says}` });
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
    // a message or a café proposal can nudge again if there is no answer: 1 to 3 reminders, and how often
    const FREQ = [["3d", "Cada 3 días"], ["1s", "Cada semana"], ["2s", "Cada 2 semanas"]];
    const st = { slot: 0, edited: false, remOn: true, rem: 2, freq: "1s" };
    const remSays = () => (st.remOn ? `${st.rem} recordatorio${st.rem > 1 ? "s" : ""}, ${FREQ.find((x) => x[0] === st.freq)[1].toLowerCase()}` : "sin recordatorios");
    const text = () => {
      if (!isCafe) return base;
      const m = /café/i.test(base) ? base : base.replace(/\s*$/, " ¿Te apetece un café de 20 minutos?");
      return `${m} Mirando mi calendario, ¿te va bien ${slots[st.slot].says}? Si no, dime otro hueco.`;
    };
    // order: who and how first, then the message, then what happens if there's no answer (and, for a café, when)
    const sh = sheet(`
      <h2 class="title">${isCafe ? "Café con" : "Borrador para"} ${esc(first(p.nombre))}</h2>
      <div class="route text">
        <p class="rt-line"><span class="k">Para</span><span><b>${esc(p.nombre)}</b>${p.rol ? ` · ${esc(p.rol)}` : ""}</span></p>
        <p class="rt-line"><span class="k">Cómo</span><span>${ch.kind === "email" ? "Correo desde tu cuenta" : "LinkedIn, desde tu perfil"}${ch.fuente === "Simulado" ? " (simulado)" : ""}</span></p>
        ${isCafe ? `<p class="rt-line"><span class="k">Cuándo</span><span><span id="slotSays">${esc(slots[st.slot].chip)}</span>, con invitación en tu calendario</span></p>` : ""}
      </div>
      <div class="section">
        <span class="label">Escrito como escribes tú. Cámbialo lo que quieras.</span>
        <textarea class="field" id="draft" aria-label="Mensaje">${esc(text())}</textarea>
      </div>
      <!-- reminders are optional: one quiet row with a switch; how many and how often stay folded under "Cambiar" -->
      <div class="rem-box">
        <div class="rem-row">
          <span class="rem-ic">${lu("bell", 16)}</span>
          <div class="rem-t"><label for="remOn"><b>Recordarle si no contesta</b></label>
            <span class="rem-sub"><span id="remSays">${esc(remSays())}</span><button class="linkish rem-edit" type="button" id="remEdit" aria-expanded="false" aria-controls="remOpts">Cambiar</button></span></div>
          <input class="switch" type="checkbox" role="switch" id="remOn" ${st.remOn ? "checked" : ""}>
        </div>
        <div class="rem" id="remOpts" hidden>
          <div class="seg sm" id="remN" role="group" aria-label="Cuántos recordatorios">${[1, 2, 3].map((n) => `<button class="seg-b" type="button" data-n="${n}" aria-pressed="${n === st.rem}">${n}</button>`).join("")}</div>
          <div class="chips sm" id="remF" role="group" aria-label="Cada cuánto">${FREQ.map(([k, t]) => `<button class="chip" type="button" data-f="${k}" aria-pressed="${k === st.freq}">${t}</button>`).join("")}</div>
          <p class="rem-note">Paran en cuanto responda.</p>
        </div>
      </div>
      ${isCafe ? `<div class="section"><span class="label">Huecos libres en tu calendario</span>
        <div class="chips" id="slots">${slots.map((x, k) => `<button class="chip" type="button" data-slot="${k}" aria-pressed="${k === st.slot}">${esc(x.chip)}</button>`).join("")}</div></div>` : ""}
      <div class="actions-in col"><button class="key primary block" type="button" id="send">Enviar</button><button class="key quiet ghost block" type="button" id="keep">Seguir viendo</button></div>`);
    const ta = $("#draft", sh);
    ta.addEventListener("input", () => (st.edited = true));
    if (isCafe) $("#slots", sh).addEventListener("click", (e) => {
      const b = e.target.closest("[data-slot]"); if (!b) return;
      const prev = slots[st.slot].says;
      st.slot = +b.dataset.slot;
      $$("[data-slot]", sh).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      // keep the person's edits: swap only the slot phrase if it is still there
      ta.value = st.edited && ta.value.includes(prev) ? ta.value.replace(prev, slots[st.slot].says) : st.edited ? ta.value : text();
      $("#slotSays", sh).textContent = slots[st.slot].chip;
    });
    {
      const pickRem = (attr, key, conv) => (e) => {
        const b = e.target.closest(`[data-${attr}]`); if (!b) return;
        st[key] = conv(b.dataset[attr]);
        $$(`[data-${attr}]`, sh).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        $("#remSays", sh).textContent = remSays();
      };
      $("#remN", sh).addEventListener("click", pickRem("n", "rem", Number));
      $("#remF", sh).addEventListener("click", pickRem("f", "freq", String));
      const edit = $("#remEdit", sh), opts = $("#remOpts", sh);
      edit.addEventListener("click", () => {
        opts.hidden = !opts.hidden;
        edit.setAttribute("aria-expanded", String(!opts.hidden));
        edit.textContent = opts.hidden ? "Cambiar" : "Listo";
      });
      $("#remOn", sh).addEventListener("change", (e) => {
        st.remOn = e.target.checked;
        edit.hidden = !st.remOn;
        if (!st.remOn) { opts.hidden = true; edit.setAttribute("aria-expanded", "false"); edit.textContent = "Cambiar"; }
        $("#remSays", sh).textContent = remSays();
      });
    }
    $("#keep", sh).addEventListener("click", () => closeSheet());
    $("#send", sh).addEventListener("click", () => {
      if (!ta.value.trim()) { ta.focus(); return; }
      vibrate(12);
      const how = ch.kind === "email" ? "por correo" : "por LinkedIn";
      state.sent.push({ pid, kind: isCafe ? "cafe" : "mensaje", id: p.id, name: p.nombre, at: now(), sub: isCafe ? `${how}, para ${slots[st.slot].says}, ${st.remOn ? `con ${remSays()}` : remSays()}` : `${how}, ${st.remOn ? `con ${remSays()}` : remSays()}` });
      toast(isCafe ? `Café propuesto a ${first(p.nombre)}` : `Mensaje enviado a ${first(p.nombre)}`,
        isCafe ? `${how[0].toUpperCase()}${how.slice(1)}, para ${slots[st.slot].says}` : `${how[0].toUpperCase()}${how.slice(1)}, ${st.remOn ? `con ${remSays()} si no contesta` : "sin recordatorios"}`, "check");
      closeSheet();
      after && after();
    });
  }

  // An event: when, where, how many; sign up in Luma
  function openEvent(pid, card, after) {
    const e = card.evento, url = safeUrl(e.url);
    const when = new Date(e.inicio).toLocaleDateString(REINET_LOCALE, { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });
    const sh = sheet(`
      <h2 class="title">${esc(e.nombre)}</h2>
      <p class="label">Te apuntas en Luma, con tu cuenta.</p>
      <div class="route">
        <div class="route-row"><span class="rt-ic">${lu("calendar-days", 18)}</span><span class="rt-t"><b class="cap">${esc(when)}</b><span>Hora de Madrid</span></span></div>
        <div class="route-row"><span class="rt-ic">${lu("map-pin", 18)}</span><span class="rt-t"><b>${esc(e.lugar || "Madrid")}</b></span></div>
        <div class="route-row"><span class="rt-ic">${lu("users", 18)}</span><span class="rt-t"><b>${esc(e.inscritos)} inscritos</b><span>${e.gratis ? "Gratis" : "De pago"}${e.aprobacion ? " · con aprobación" : ""}</span></span></div>
      </div>
      <div class="actions-in col">
        ${url ? `<a class="key primary block" id="join" href="${esc(url)}" target="_blank" rel="noopener">Apuntarme en Luma ${icon.out}</a>` : `<button class="key primary block" type="button" id="join">Apuntarme</button>`}
        <button class="key quiet ghost block" type="button" id="keep">Seguir viendo</button>
      </div>`);
    $("#keep", sh).addEventListener("click", () => closeSheet());
    $("#join", sh).addEventListener("click", () => {
      state.sent.push({ pid, kind: "evento", name: e.nombre, at: now(), sub: when });
      vibrate(12);
      setTimeout(() => { toast("Apuntado en Luma", `${e.nombre}, ${when}`, "check"); closeSheet(); after && after(); }, 150);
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
      <div class="actions-in col"><button class="key primary block" type="button" id="send">Enviar enlace a ${esc(first(k.via.nombre))}</button><button class="key quiet ghost block" type="button" id="cancel">Ahora no</button></div>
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
      state.sent.push({ pid, kind: "presentacion", id: p.id, name: p.nombre, at: now(), sub: `a través de ${first(k.via.nombre)}`, card: card.id });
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

  // ---------- home: what matters today for what you look for ----------
  const SENT_ICON = { cafe: "coffee", mensaje: "send", presentacion: "users", evento: "calendar-days" };
  const SENT_TITLE = { cafe: "Café con", mensaje: "Mensaje a", presentacion: "Presentación a", evento: "Apuntado a" };
  function viewHome(pid) {
    const f = feedOf(pid);
    if (!f) return redirect("#/entrar");
    if (pid === "EMPRESA") return redirect(`#/feed/${pid}/${Object.keys(f.barajas)[0]}`);
    const o = onb(pid), q = f.quien, B = f.barajas, decks = Object.keys(B);
    // an account that finished onboarding with tiles only (before this fix) gets its reading and search once, here
    if (!o.intencion && !reading[pid] && !readOnce[pid]) { readOnce[pid] = true; const t = tilesText(pid); if (t.length) refine(pid, t, true); }
    const label = (k) => DECKS[k].name;
    const x = (GOALS.find((g) => g[0] === o.busca) || GOALS[3])[3];
    const pick = pickFirst(pid);
    // people from the decks that fit what you look for, from where you left each deck
    const order = [...new Set([pick && pick.deck, "conocer", "reactivar", "rutas"])].filter((d) => d && d !== "eventos" && B[d] && B[d].length);
    const people = order.flatMap((d) => B[d].map((c, i) => ({ d, c, i })).slice(state.idx[`${pid}/${d}`] || 0)).slice(0, 4);
    const events = (B.eventos || []).slice(state.idx[`${pid}/eventos`] || 0, (state.idx[`${pid}/eventos`] || 0) + 2);
    const sent = state.sent.filter((m) => m.pid === pid).slice().reverse();
    const nx = people[0];
    const act = nx && actionFor(pid, nx.d, nx.c, true);
    const why = (c) => c.por_que || c.titular || "";
    const row = ({ d, c, i }) => `<li><button class="row" type="button" data-deck="${d}" data-i="${i}">${face(c.persona.id, c.persona.nombre, "avatar sm")}<span class="row-t"><b>${esc(c.persona.nombre)}</b><span>${esc(why(c))}</span></span>${lu("chevron-right", 18)}</button></li>`;
    const evRow = (c, k) => {
      const d = new Date(c.evento.inicio);
      const mon = d.toLocaleDateString(REINET_LOCALE, { month: "short", timeZone: "Europe/Madrid" }).replace(".", "");
      const when = d.toLocaleDateString(REINET_LOCALE, { weekday: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });
      return `<li><button class="row" type="button" data-deck="eventos" data-i="${(state.idx[`${pid}/eventos`] || 0) + k}"><span class="cal sm"><span class="m">${esc(mon)}</span><span class="d num">${d.toLocaleDateString(REINET_LOCALE, { day: "numeric", timeZone: "Europe/Madrid" })}</span></span><span class="row-t"><b>${esc(c.evento.nombre)}</b><span class="cap">${esc(when)}</span></span>${lu("chevron-right", 18)}</button></li>`;
    };
    const sec = (title, body, more) => `<section class="home-sec"><div class="sec-h"><h2 class="sec-t">${title}</h2>${more || ""}</div>${body}</section>`;
    // saved for later from the first steps: people open their profile, events open the events deck on that one
    const saved = (o.guardados || []).map((k) => { const [d, ...rest] = k.split("/"), id = rest.join("/"), i = (B[d] || []).findIndex((c) => c.id === id); return i < 0 ? null : { d, c: B[d][i], i }; }).filter(Boolean);
    const savedRow = ({ d, c, i }) => c.evento
      ? `<li><button class="row" type="button" data-deck="eventos" data-i="${i}"><span class="set-ic">${lu("calendar", 18)}</span><span class="row-t"><b>${esc(c.evento.nombre)}</b><span>${esc(c.evento.lugar || "")}</span></span>${lu("chevron-right", 18)}</button></li>`
      : `<li><button class="row" type="button" data-go="#/ficha/${esc(pid)}/${esc(d)}/${esc(c.id)}">${face(c.persona.id, c.persona.nombre, "avatar sm")}<span class="row-t"><b>${esc(c.persona.nombre)}</b><span>${esc(why(c))}</span></span>${lu("chevron-right", 18)}</button></li>`;
    const savedSec = saved.length ? sec("Guardados", `<ul class="rows">${saved.map(savedRow).join("")}</ul>`) : "";
    const peopleSec = people.length > 1 ? sec(`Gente para tu siguiente ${esc(x)}`, `<ul class="rows">${people.slice(1).map(row).join("")}</ul>`,
      `<button class="linkish" type="button" data-go="#/feed/${esc(pid)}/${people[1].d}">Ver todo</button>`) : "";
    const eventsSec = events.length ? sec("Eventos esta semana", `<ul class="rows">${events.map(evRow).join("")}</ul>`,
      `<button class="linkish" type="button" data-go="#/feed/${esc(pid)}/eventos">Ver todo</button>`) : "";
    const sentSec = sec("Tus mensajes", sent.length
      ? `<ul class="rows">${sent.map((m) => `<li><div class="row static"><span class="row-ic">${lu(SENT_ICON[m.kind] || "send", 18)}</span><span class="row-t"><b>${esc(SENT_TITLE[m.kind] || "")} ${esc(m.kind === "evento" ? m.name : first(m.name))}</b><span>${esc(m.sub)} · ${esc(m.at)}</span></span><span class="row-st">${m.kind === "evento" ? "Apuntado" : "Esperando"}</span></div></li>`).join("")}</ul>`
      : `<p class="home-empty">Cuando escribas a alguien o te apuntes a un evento, lo verás aquí con su estado.</p>`);
    const evFirst = (o.como || [])[0] === "eventos";
    const it = o.intencion, gente = (o.gente || []).filter((g) => !g.estado), g0 = gente[0];
    const nReq = window.ReiNetMatch.pending ? window.ReiNetMatch.pending() : 0;
    const goalSec = it ? sec("Gente para tu objetivo", o.buscando && !g0
      ? `<div class="next-card"><p class="label vivo-wait"><i class="vivo-spin"></i>Tu agente está buscando ${esc(it.a_quien || "gente para ti")}…</p></div>`
      : g0 ? `<div class="next-card match-one" id="g0" data-url="${esc(g0.url)}">
          <p class="label">${lu("sparkles", 14)} Tu agente buscó ${esc(o.buscadoCon || it.a_quien || "")} · ${gente.length} por ver</p>
          <div class="next-who static">${(g0.foto && (FOTOS["F-" + g0.url] = g0.foto), face("F-" + g0.url, g0.nombre, "avatar"))}<span class="row-t"><b>${esc(g0.nombre)}</b><span>${esc(g0.titular)}</span></span></div>
          <p class="body g-why">${esc(g0.motivo)}</p>
          <p><a class="linkish" href="${esc(g0.url)}" target="_blank" rel="noopener">Ver su LinkedIn</a></p>
          <div class="actions-in pair"><button class="key block" type="button" id="gPass">Pasar</button><button class="key primary block" type="button" id="gMatch">Match</button></div>
          <div id="gWhy"></div>
        </div>`
      : `<div class="next-card"><p class="body"><b>${esc(it.pregunta && it.pregunta.texto || "¿A quién te gustaría conocer?")}</b></p>
          <p class="label">${(o.gente || []).length ? "Ya has visto a todos. " : "Tu agente no ha encontrado a nadie claro todavía. "}Cuéntale más y vuelve a buscar.</p>
          <div class="chips" id="gOpts">${((it.pregunta && it.pregunta.opciones) || []).map((v) => `<button class="chip" type="button" data-v="${esc(v)}">${esc(v)}</button>`).join("")}</div>
          <input class="tell-line" id="gMore" type="text" autocomplete="off" placeholder="Por ejemplo: CTOs de startups de logística">
          <div class="actions-in"><button class="key primary block" type="button" id="gAgain">Buscar de nuevo</button></div></div>`)
      : reading[pid] ? sec("Gente para tu objetivo", `<div class="next-card"><p class="label vivo-wait"><i class="vivo-spin"></i>Tu agente está leyendo lo que buscas…</p></div>`) : "";
    const meSec = it ? sec("Tú en ReiNet", `<ul class="rows">
        <li><button class="row" type="button" data-go="#/solicitudes/${esc(pid)}"><span class="row-ic">${lu("inbox", 18)}</span><span class="row-t"><b>Tus solicitudes${nReq ? ` · ${nReq} nuevas` : ""}</b><span>Matches enviados y quién quiere conocerte</span></span></button></li>
        <li><button class="row" type="button" data-go="#/entendido/${esc(pid)}"><span class="row-ic">${lu("sparkles", 18)}</span><span class="row-t"><b>Lo que buscas</b><span>${esc(it.objetivo || it.entiendo)}</span></span></button></li>
        <li><button class="row" type="button" id="askMore"><span class="row-ic">${lu("message-circle", 18)}</span><span class="row-t"><b>Pide a tu agente que busque más</b><span>Habla con él y lanza la ronda de agentes</span></span></button></li>
      </ul>`) : "";
    mount(`
      <section class="view home">
        ${appTop(pid, "Inicio")}
        <p class="home-hi">Hola, ${esc(first(q.nombre))}. Esto es lo que tienes hoy.</p>
        ${goalSec}
        ${it ? "" : nx ? sec("Tu siguiente paso", `<div class="next-card">
            <button class="next-who" type="button" data-deck="${nx.d}" data-i="${nx.i}">${face(nx.c.persona.id, nx.c.persona.nombre, "avatar")}<span class="row-t"><b>${esc(nx.c.persona.nombre)}</b><span>${esc(why(nx.c))}</span></span></button>
            <button class="key primary block" type="button" id="homeAct">${esc(act.label)}</button>
          </div>`) : ""}
        ${savedSec}
        ${evFirst ? eventsSec + peopleSec : peopleSec + eventsSec}
        ${meSec}
        ${sentSec}
        ${navHtml(pid, "home", decks, label)}
      </section>`, "done");
    // a row opens its deck at that card
    $$("[data-deck]", app).forEach((b) => b.addEventListener("click", () => { state.idx[`${pid}/${b.dataset.deck}`] = +b.dataset.i; go(`#/feed/${pid}/${b.dataset.deck}`); }));
    if (it) wireGoal(pid);
    const ha = $("#homeAct");
    if (ha) ha.addEventListener("click", () => runAction(pid, nx.d, nx.c, act, () => { state.idx[`${pid}/${nx.d}`] = nx.i + 1; if (app.contains(ha)) viewHome(pid); }));
    setTimeout(() => navIntro(pid, decks, label), 650);
  }

  // Match sends the double-yes request (ReiNetMatch.ask, as the finalists deck does); Pasar asks what does not fit,
  // and that answer goes back to Claude, which changes who to look for, and the agent searches again.
  function wireGoal(pid) {
    const o = onb(pid), it = o.intencion, g0 = (o.gente || []).find((g) => !g.estado);
    const again = (text) => {
      const done = () => { if (location.hash.startsWith(`#/inicio/${pid}`)) viewHome(pid); };
      const run = text ? readIntent(pid, said(o, "Lo que no encajaba o a quién buscar", text)).catch(() => {}) : Promise.resolve();
      run.then(() => { const p = findPeople(pid); done(); return p; }).then(done);
    };
    if (o.buscando && searching[pid]) searching[pid].then(() => { if (location.hash.startsWith(`#/inicio/${pid}`)) viewHome(pid); });
    if (g0) {
      $("#gMatch").addEventListener("click", async (e) => {
        e.target.disabled = true; vibrate(10);
        const r = await window.ReiNetMatch.ask({ pid, ref: g0.url, nombre: g0.nombre, url: g0.url, motivo: g0.motivo });
        if (!r || !r.ok) { e.target.disabled = false; return toast("No se pudo enviar", (r && r.error) || "Prueba otra vez", "alert-triangle"); }
        g0.estado = "match"; sync();
        toast("Match enviado", `Si ${first(g0.nombre)} dice que sí, tenéis doble sí y os ponemos en contacto`, "check");
        viewHome(pid);
      });
      $("#gPass").addEventListener("click", () => {
        $("#gWhy").innerHTML = `<p class="body mt-4"><b>¿Qué no encaja?</b> Tu agente lo tiene en cuenta para buscar mejor.</p>
          <div class="chips" id="whyOpts">${["Otro sector", "No es quien decide", "Empresa demasiado grande", "No busco este perfil"].map((v) => `<button class="chip" type="button" data-v="${esc(v)}">${esc(v)}</button>`).join("")}</div>
          <input class="tell-line" id="whyText" type="text" autocomplete="off" placeholder="O dilo a tu manera">
          <div class="actions-in pair"><button class="key block" type="button" id="whySkip">Solo pasar</button><button class="key primary block" type="button" id="whyGo">Buscar mejor</button></div>`;
        let why = "";
        $$("#whyOpts .chip").forEach((b) => b.addEventListener("click", () => { why = b.dataset.v; $$("#whyOpts .chip").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); }));
        $("#whySkip").addEventListener("click", () => { g0.estado = "pasado"; sync(); viewHome(pid); });
        $("#whyGo").addEventListener("click", (e) => {
          const text = [why, $("#whyText").value.trim()].filter(Boolean).join(". ");
          g0.estado = "pasado";
          if (!text) { sync(); return viewHome(pid); }
          thinking(e.target, "Claude está ajustando la búsqueda…");
          o.gente = o.gente.filter((g) => g.estado === "match" || g === g0);
          again(`Descarté a ${g0.nombre} (${g0.titular}) porque: ${text}`);
        });
      });
    } else if ($("#gAgain")) {
      let pick = "";
      $$("#gOpts .chip").forEach((b) => b.addEventListener("click", () => { pick = b.dataset.v; $$("#gOpts .chip").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); }));
      $("#gAgain").addEventListener("click", (e) => {
        const text = [pick, $("#gMore").value.trim()].filter(Boolean).join(". ");
        thinking(e.target, text ? "Claude está ajustando la búsqueda…" : "Buscando…");
        again(text ? `${(it.pregunta && it.pregunta.texto) || "A quién buscar"}: ${text}` : "");
      });
    }
    const am = $("#askMore");
    if (am) am.addEventListener("click", () => { sessionStorage.setItem("reinet:chat-ask", `Busca ${it.a_quien || "gente para lo que busco"} y pregunta a sus agentes si encaja`); go(`#/chat/${pid}`); });
  }

  // ---------- settings ----------
  function viewSettings(pid) {
    const f = feedOf(pid);
    if (!f) return redirect("#/entrar");
    const s = session() || {}, o = onb(pid), q = f.quien;
    o.tools = o.tools || [];
    const back = pid === "EMPRESA" ? `#/feed/${pid}/${Object.keys(f.barajas)[0]}` : `#/inicio/${pid}`;
    const logo = (k) => {
      const [hex, path] = TOOL_LOGO[k] || [];
      return TOOL_IMG[k] ? `<img src="${TOOL_IMG[k]}" alt="" width="22" height="22">` : path ? `<svg viewBox="0 0 24 24" width="20" height="20" fill="${hex}"><path d="${path}"/></svg>` : lu("plug", 18);
    };
    const toolRow = ([k, t]) => { const on = o.tools.includes(k); return `<div class="set-row"><span class="set-logo">${logo(k)}</span><span class="set-t">${esc(t)}</span><button class="key sm set-tool${on ? " on" : ""}" type="button" data-k="${k}" aria-pressed="${on}">${on ? `${CHECK} Conectado` : "Conectar"}</button></div>`; };
    const goalNames = (o.buscas || [o.busca]).filter(Boolean).map((g) => (GOALS.find((x) => x[0] === g) || [])[1]).filter(Boolean).join(", ");
    const wayNames = (o.como || []).map((w) => (WAYS.find((x) => x[0] === w) || [])[1]).filter(Boolean).join(", ");
    const pref = (k, v, href) => `<button class="set-row link" type="button" data-go="${href}"><span class="set-t"><b>${k}</b><span>${esc(v || "Sin elegir")}</span></span>${lu("chevron-right", 18)}</button>`;
    mount(`
      <section class="view onb settings">
        <div class="top flush"><button class="back" type="button" data-go="${back}" aria-label="Volver">${icon.back}</button></div>
        <h1 class="title">Configuración</h1>
        <section class="set-sec"><h2 class="sec-t">Cuenta</h2><div class="set-card">
          <div class="set-row acct">${s.picture ? `<img class="avatar has-photo" src="${esc(s.picture)}" alt="" referrerpolicy="no-referrer">` : face(pid, q.nombre, "avatar")}<span class="set-t"><b>${esc(q.nombre)}</b><span>${esc(s.email || "Entraste buscando tu nombre, sin cuenta de Google")}</span></span></div>
        </div></section>
        <section class="set-sec"><h2 class="sec-t">Herramientas</h2><div class="set-card" id="setTools">
          ${TOOLS.map(([t, , img]) => `<div class="set-row"><span class="set-logo"><img src="${img}" alt="" width="22" height="22"></span><span class="set-t">${esc(t)}</span><span class="set-ok">${CHECK} Conectado</span></div>`).join("")}
          ${MORE_TOOLS.concat(EXTRA_TOOLS).map(toolRow).join("")}
        </div></section>
        ${pid === "EMPRESA" ? "" : `<section class="set-sec"><h2 class="sec-t">Lo que buscas</h2><div class="set-card">
          ${pref("Lo que hemos entendido de ti", o.intencion && o.intencion.objetivo, o.intencion ? `#/entendido/${esc(pid)}` : `#/cuentanos/${esc(pid)}`)}
          ${pref("Perfil al que aspiras", o.aspira == null ? "" : o.aspira || STAY, `#/aspira/${esc(pid)}`)}
          ${pref("Qué buscas", goalNames, `#/busca/${esc(pid)}`)}
          ${pref("Cómo te gusta conectar", wayNames, `#/como/${esc(pid)}`)}
          ${pref("Por dónde te escriben", (() => { const c = (DB.account() || {}).contact || {}; return c.canal ? `${{ linkedin: "LinkedIn", email: "Correo", telefono: "Teléfono", whatsapp: "WhatsApp" }[c.canal] || c.canal} · ${c.valor}` : ""; })(), `#/contacto/${esc(pid)}`)}
        </div></section>`}
        <section class="set-sec"><h2 class="sec-t">Avisos</h2><div class="set-card">
          <label class="set-row"><span class="set-t"><b>Cuando alguien conteste</b><span>Te avisamos en el móvil</span></span><input class="switch" type="checkbox" id="notify" ${o.notify === false ? "" : "checked"}></label>
        </div></section>
        <section class="set-sec"><div class="set-card">
          <div class="set-row"><span class="set-ic">${lu("globe", 18)}</span><span class="set-t">Idioma</span><span class="chips sm lang-pick" id="langPick" data-no-i18n>${[["es", "Español"], ["en", "English"]].map(([k, t]) => `<button class="chip" type="button" lang="${k}" data-l="${k}" aria-pressed="${window.ReiNetI18n.lang === k}">${t}</button>`).join("")}</span></div>
          <a class="set-row link" href="../privacidad/"><span class="set-ic">${lu("shield", 18)}</span><span class="set-t">Privacidad</span>${lu("chevron-right", 18)}</a>
          ${LOCAL ? `<button class="set-row link" type="button" id="resetDemo"><span class="set-ic">${lu("rotate-ccw", 18)}</span><span class="set-t">Reiniciar la demo</span></button>` : ""}
          <button class="set-row link" type="button" data-go="#/salir"><span class="set-ic">${lu("log-out", 18)}</span><span class="set-t">Cerrar sesión</span></button>
        </div></section>
      </section>`, "connect");
    $("#setTools").addEventListener("click", (e) => {
      const b = e.target.closest(".set-tool"); if (!b) return;
      const k = b.dataset.k, on = !o.tools.includes(k);
      o.tools = on ? o.tools.concat(k) : o.tools.filter((x) => x !== k);
      b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on));
      b.innerHTML = on ? `${CHECK} Conectado` : "Conectar"; vibrate(6);
    });
    $("#notify").addEventListener("change", (e) => (o.notify = e.target.checked));
    if ($("#resetDemo")) $("#resetDemo").addEventListener("click", resetDemo);
    $$("#langPick .chip").forEach((b) => b.addEventListener("click", () => { if (b.dataset.l !== window.ReiNetI18n.lang) window.ReiNetI18n.set(b.dataset.l); }));
    if (pid !== "EMPRESA") window.ReiNetChat.settings(chatKit(), pid, $("#setTools"));
  }

  // ---------- mini onboarding: coach marks, each shown once ----------
  const TIPS = "reinet:tips";
  const seenTip = (k) => !!readJson(TIPS, {})[k];
  const markTip = (k) => { const t = readJson(TIPS, {}); t[k] = 1; localStorage.setItem(TIPS, JSON.stringify(t)); };
  // The first time inside ReiNet: one sheet with the menu drawn small, a title, a line and one key
  // (like an app's "what's new"), instead of a spotlight tour. Then the swipe tip, if it is the feed.
  function navIntro(pid, decks, label, then) {
    const go = () => then && setTimeout(then, 480);
    if (seenTip("nav") || $(".sheet") || $(".coach") || !app.contains($(".tabbar", app))) return then && then();
    markTip("nav"); markTip("ajustes");
    const isCompany = pid === "EMPRESA";
    const items = (isCompany ? [] : [["home", "Inicio", "house"]]).concat(decks.map((k) => [k, label(k), DECK_ICON[k] || "users"]));
    const names = decks.map(label);
    const list = names.length > 1 ? `${names.slice(0, -1).join(", ")} y ${names[names.length - 1]}` : names[0] || "";
    const sh = sheet(`
      <div class="intro">
        <button class="intro-x" type="button" id="introX" aria-label="Cerrar">${lu("x", 20, 2)}</button>
        <div class="intro-art" aria-hidden="true">
          <div class="mini">
            <div class="mini-top"><span class="mini-h"></span><span class="mini-keys${isCompany ? " lit" : ""}">${isCompany ? "" : lu("inbox", 15, 1.8)}<span class="mini-gear">${lu("settings", 15, 1.8)}</span></span></div>
            <span class="mini-line"></span><span class="mini-line short"></span>
            <div class="mini-nav"><div class="mini-bar">${items.map(([k, t, ic], i) => `<span class="${i === 0 ? "on" : ""}">${lu(ic, 15, 1.8)}${i === 0 ? `<em>${esc(t)}</em>` : ""}</span>`).join("")}</div>${isCompany ? "" : `<span class="mini-fab">${MARK}<span class="mini-say">Pregúntame</span></span>`}</div>
          </div>
        </div>
        <h2 class="title">${isCompany ? "Tu menú, siempre abajo" : "Tu agente, siempre a mano"}</h2>
        <p class="intro-p">${isCompany
          ? `Tus búsquedas (${esc(list)}) están a un toque. Arriba a la derecha, la configuración.`
          : `Toca el círculo de ReiNet, abajo, y pídele que te busque gente o pregúntale lo que quieras. A su lado tienes Inicio y tus módulos (${esc(list)}); arriba a la derecha, la configuración.`}</p>
        <button class="key primary block" type="button" id="introOk">Entendido</button>
      </div>`);
    sh.classList.add("intro-sheet");
    const close = () => { closeSheet(); go(); };
    $("#introOk", sh).addEventListener("click", close);
    $("#introX", sh).addEventListener("click", close);
  }
  const SWIPE_TIP = { k: "swipe", sel: "#card", hand: true, title: "Desliza las tarjetas", text: "A la derecha para escribir, a la izquierda para pasar. O usa los botones de abajo.", radius: 28 };
  function coach(steps) {
    steps = steps.filter((t) => !seenTip(t.k) && $(t.sel, app));
    if (!steps.length || $(".coach") || $(".sheet")) return;
    const wrap = document.createElement("div");
    wrap.className = "coach"; wrap.setAttribute("role", "dialog"); wrap.setAttribute("aria-modal", "true"); wrap.setAttribute("aria-label", "Cómo funciona ReiNet");
    document.body.appendChild(wrap);
    app.inert = true;
    let i = 0;
    const done = () => { app.inert = false; wrap.classList.add("out"); setTimeout(() => wrap.remove(), 260); };
    const show = () => {
      const t = steps[i], el = $(t.sel, app);
      if (!el) return done();
      const r = el.getBoundingClientRect(), ph = phone.getBoundingClientRect(), pad = 8;
      wrap.innerHTML = `
        <div class="coach-hole" style="left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + pad * 2}px;height:${r.height + pad * 2}px;border-radius:${t.radius}px"></div>
        <div class="coach-tip" style="visibility:hidden;top:0;left:${Math.round(ph.left + 16)}px;width:${Math.round(ph.width - 32)}px">
          ${t.hand ? `<span class="coach-hand">${lu("hand", 26)}</span>` : ""}
          <b>${esc(t.title)}</b><p>${esc(t.text)}</p>
          <div class="coach-foot"><span class="coach-n">${i + 1} de ${steps.length}</span><button class="key sm dark" type="button" id="coachNext">${i < steps.length - 1 ? "Siguiente" : "Entendido"}</button></div>
        </div>`;
      // The tip goes where it fits whole: below or above the element, the roomier side first; if neither
      // fits (a card that fills the screen), inside the element's lower edge, never past the screen.
      const tip = $(".coach-tip", wrap), h = tip.offsetHeight, gap = pad + 12, edge = 12;
      const below = innerHeight - r.bottom - gap - edge, above = r.top - gap - edge;
      const order = above > below ? ["above", "below"] : ["below", "above"];
      const side = order.find((k) => (k === "above" ? above : below) >= h);
      let top = side === "above" ? r.top - gap - h : side === "below" ? r.bottom + gap : Math.min(r.bottom, innerHeight) - h - 16;
      top = Math.max(edge, Math.min(top, innerHeight - h - edge));
      tip.style.top = `${Math.round(top)}px`; tip.style.visibility = "";
      const nb = $("#coachNext", wrap);
      nb.focus({ preventScroll: true });
      nb.addEventListener("click", () => { markTip(t.k); i++; if (i < steps.length) show(); else done(); });
    };
    requestAnimationFrame(show);
  }

  // ---------- chat with your agent (chat.js draws it; these are the helpers it borrows) ----------
  const chatKit = () => ({ $, $$, esc, lu, icon, onbTop, first, mount, go, redirect, back: goBack, toast, vibrate, sheet, closeSheet, session, feedOf, bindProfile, onb, DB, loadGoogle, GOOGLE_CLIENT_ID, GOALS, WAYS, swipe });

  // ---------- router ----------
  document.addEventListener("click", (e) => {
    const g = e.target.closest("[data-go]");
    if (!g) return;
    e.preventDefault();
    if (g.classList.contains("back") || g.hasAttribute("data-back")) goBack(g.dataset.go);
    else go(g.dataset.go);
  });
  function route() {
    stamp();
    closeSheet(true);
    const c0 = $(".coach"); if (c0) { c0.remove(); app.inert = false; }
    const [, view, a, b, c] = location.hash.split("/");
    // Nothing in the app opens without a signed-in account. Only the splash and the sign-in screen are public.
    if (view && view !== "acceso" && view !== "salir" && !session()) {
      sessionStorage.setItem(WANTED, location.hash);
      return redirect("#/acceso");
    }
    if (view === "acceso") return session() ? redirect(onboarded(session().pid) ? `#/inicio/${session().pid}` : "#/entrar") : viewLogin();
    if (view === "salir") { signOut(); return redirect("#/acceso"); }
    if (view === "entrar") return viewStart();
    if (view === "leyendo") { bindProfile(a); return viewReading(a); }
    // the tools step left onboarding (Angels, 13/12): old links land on the summary; tools live in Configuración
    if (view === "herramientas") return redirect(`#/conectar/${a}`);
    if (view === "conectar") return viewSummary(a);
    if (view === "cuentanos") return viewTell(a);
    if (view === "entendido") return viewTell(a); // merged into "Cuéntanos"; old links still land there
    if (view === "aspira") return viewAim(a);
    if (view === "busca") return viewGoal(a);
    if (view === "como") return viewWays(a);
    if (view === "primero") return viewFirst(a);
    if (view === "inicio") return viewHome(a);
    if (view === "ajustes") return viewSettings(a);
    if (view === "contacto") return window.ReiNetMatch.viewContact(chatKit(), a, b === "onb" ? () => go(`#/generando/${a}`) : null);
    if (view === "solicitudes") return window.ReiNetMatch.viewRequests(chatKit(), a);
    if (view === "chat") return window.ReiNetChat.view(chatKit(), a);
    if (view === "finalistas") return window.ReiNetChat.finalists(chatKit(), decodeURIComponent(a || ""), b);
    if (view === "vivo") { const sel = b ? decodeURIComponent(b) : null, room = /^S-/.test(sel || ""); return window.ReiNetVivo.view(chatKit(), decodeURIComponent(a || ""), room ? null : sel, false, null, room ? sel : null); }
    if (view === "ficha") return viewProfile(a, b, c);
    if (view === "generando") return viewGenerating(a);
    if (view === "feed") return viewFeed(a, b);
    if (view === "espera") return viewWait(a, b);
    if (view === "puente") return viewBridge(a, b, c);
    return viewSplash();
  }
  // Reset: back to the splash with nothing remembered (the button sits on the backdrop)
  const reset = document.createElement("button");
  reset.className = "reset"; reset.type = "button"; reset.setAttribute("aria-label", "Reiniciar la demo");
  reset.innerHTML = `${lu("rotate-ccw", 16)}<span>Reiniciar</span>`;
  function resetDemo() {
    clearInterval(syncT);
    DB.reset().finally(() => {
      Object.keys(localStorage).filter((k) => k.startsWith("reinet")).forEach((k) => localStorage.removeItem(k));
      history.replaceState(null, "", location.pathname);
      location.reload();
    });
  }
  reset.addEventListener("click", resetDemo);
  // resetting the demo is for working on it locally only (Angels, 13/12: it never shows in production)
  if (LOCAL) document.body.appendChild(reset);
  window.addEventListener("hashchange", route);
  // Start: the account comes from the database. A session this browser remembers but Supabase does not know
  // is from before the database: with a Google email it signs in again, without one it becomes anonymous.
  const syncT = setInterval(sync, 1500);
  document.addEventListener("visibilitychange", () => { if (document.hidden) sync(); });
  DB.ready.then((snap) => {
    const old = session();
    if (!restore(snap) && old) {
      if (old.email) localStorage.removeItem(SES);
      else DB.anonymous(old.name).then(() => { if (old.pid) DB.bind(old.pid); });
    }
  }).then(() => window.ReiNetVivo.restore(session())).finally(route);
})();
