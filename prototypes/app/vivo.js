// ReiNet · live lookup of anyone (#/vivo/<name>). Loaded before app.js; exposes window.ReiNetVivo.
// app.js owns the router and hands over its helpers (H), as with chat.js.
//
// Someone who is not in the list types their name: the server runs the engine's real tools (POST /api/tool,
// tool `buscar_persona`): search engine, public LinkedIn profile and posts, open web. This screen shows what
// each source returned, how long it took and where every fact comes from. Nothing here is prepared data.
// Then the same profile feeds `buscar_fuera` (people outside the room) and `redactar_mensaje` (Claude drafts).
window.ReiNetVivo = (() => {
  let H = null, run = 0;
  // The app reads one "feed" per person (who they are and their decks). For the people of the demo it comes in data.js;
  // for someone looked up live the server builds it on the spot (reinet/motor/vivo.py) and it is put next to the others.
  const FEEDS = "reinet:vivo-feeds"; // localStorage: { pid: feed } of the last people looked up on this browser
  function install(feed, keep) {
    const id = feed.quien.id, F = (window.REINET_FOTOS = window.REINET_FOTOS || {});
    window.REINET.feeds[id] = feed;
    if (feed.quien.foto && !F[id]) F[id] = feed.quien.foto;
    Object.values(feed.barajas).forEach((l) => l.forEach((c) => { const p = c.persona; if (p && p.foto && !F[p.id]) F[p.id] = p.foto; }));
    if (!keep) return;
    try {
      const all = JSON.parse(localStorage.getItem(FEEDS)) || {};
      delete all[id]; all[id] = feed;
      const ks = Object.keys(all);
      while (ks.length > 3) delete all[ks.shift()];
      localStorage.setItem(FEEDS, JSON.stringify(all));
    } catch { /* storage full or blocked: the feed lives until reload and comes back from the server */ }
  }
  try { Object.values(JSON.parse(localStorage.getItem(FEEDS)) || {}).forEach((f) => install(f, false)); } catch { /* nothing kept */ }
  // Opening the app on another browser: the account remembers who you are (V-… or S-…); the server kept your feed.
  async function restore(s) {
    if (!s || !/^(V|S)-/.test(s.pid || "") || window.REINET.feeds[s.pid]) return;
    try {
      const r = await Promise.race([tool("buscar_persona", { pid: s.pid, feed: true }), new Promise((_, no) => setTimeout(() => no(new Error("timeout")), 12000))]);
      if (r && r.feed) install(r.feed, true);
    } catch { /* the app opens on the name search instead */ }
  }
  const ROWS = [
    ["LinkedIn profiles with that name", "Buscando tu perfil público…", "Perfil público encontrado", "Sin perfil público con ese nombre"],
    ["LinkedIn profile and posts", "Leyendo tu LinkedIn y tus publicaciones…", "LinkedIn y publicaciones leídos", "No se pudo leer el perfil"],
    ["open web by name", "Buscando qué se dice de ti en la web…", "Menciones en la web", "Sin menciones en la web"],
    ["ReiNet database", "", "Ya te habíamos leído: sale de la base de ReiNet", ""], // only when an earlier live read was kept
    ["room data", "", "Estás en la sala: tu perfil ya estaba leído", ""],
    ["cards from the engine", "Calculando tus tarjetas…", "Tus tarjetas, calculadas", ""],
    ["people outside the room", "Buscando gente de fuera de la sala para ti…", "Gente de fuera de la sala, calculada", "Nadie de fuera con un motivo claro"],
  ];
  // a company or a city tells namesakes apart; a LinkedIn link goes straight to the profile
  const HINT = `<form class="vivo-hint" id="vivoHint"><label class="sr" for="vivoPista">Tu empresa, tu ciudad o tu enlace de LinkedIn</label>
    <input class="vivo-q" id="vivoPista" type="text" autocomplete="off" placeholder="Tu empresa, tu ciudad o tu enlace de LinkedIn"><button class="key block" type="submit">Buscar de nuevo</button></form>`;
  const secs = (ms) => `${(ms / 1000).toFixed(1).replace(".", ",")} s`;

  // Someone who has just picked their name gets an anonymous account a moment later: wait for its token (up to 8 s)
  // instead of calling without one, which the server refuses.
  // If none comes (the sign-in failed or the stored session expired), a session without Google opens a new one.
  const visitor = () => { try { const s = JSON.parse(localStorage.getItem("reinet:sesion")); return s && !s.email ? s : null; } catch { return null; } };
  async function token() {
    for (let i = 0; i < 32; i++) {
      const t = await window.ReiNetDB.token();
      if (t) return t;
      if (i === 8 && visitor()) await window.ReiNetDB.anonymous(visitor().name);
      await new Promise((ok) => setTimeout(ok, 250));
    }
    return null;
  }
  // A refused token is renewed once for a session without Google; the profile chosen so far goes with it.
  async function tool(name, args, retried) {
    const t = await token();
    let r;
    // a live read takes 5-15 s; past a minute something is stuck and the screen offers to try again
    try {
      r = await fetch("/api/tool", { method: "POST", headers: { "Content-Type": "application/json", ...(t ? { Authorization: `Bearer ${t}` } : {}) },
        body: JSON.stringify({ name, arguments: args }), signal: AbortSignal.timeout(60000) });
    } catch (e) {
      throw new Error(e && e.name === "TimeoutError" ? "Está tardando demasiado. Vuelve a intentarlo." : "No hay conexión con el servidor. Comprueba la red y vuelve a intentarlo.");
    }
    const d = await r.json().catch(() => ({}));
    if (r.status === 401 && !retried && visitor()) {
      const v = visitor();
      if (await window.ReiNetDB.renew(v.name)) { if (v.pid) window.ReiNetDB.bind(v.pid); return tool(name, args, true); }
    }
    if (r.status === 401) throw new Error("No hemos podido abrir tu sesión. Vuelve atrás y entra otra vez.");
    if (!r.ok) throw new Error(d.error || `El servidor contestó ${r.status}`);
    return d.result;
  }

  const fact = (v, s, url) => `<div class="fact"><span class="v">${v}</span><span class="s">${url ? `<a href="${H.esc(url)}" target="_blank" rel="noopener">${H.esc(s)}</a>` : H.esc(s)}</span></div>`;

  function profile(r) {
    const { esc } = H, p = r.perfil || {}, li = p.linkedin;
    const exp = (p.experiencia || []).map((e) => fact(`<b>${esc(e.puesto || "")}</b>${e.empresa ? ` · ${esc(e.empresa)}` : ""} <span class="vivo-when">${esc([e.desde, e.hasta || "hoy"].filter(Boolean).join(" – "))}</span>`, "LinkedIn", li));
    const edu = (p.estudios || []).map((e) => fact(`${esc([e.titulo, e.centro].filter(Boolean).join(", "))}`, "LinkedIn", li));
    const topics = (r.temas || []).length ? fact(`Publicas sobre <b>${esc(r.temas.map((t) => t.tema).join(", "))}</b>`, `${r.publicaciones_leidas} publicaciones`, li) : "";
    return `
      <div class="vivo-who">
        ${p.foto ? `<img class="vivo-pic" src="${esc(p.foto)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}
        <div><h2 class="vivo-name">${esc(p.nombre || r.nombre)}</h2><p class="body">${esc(p.titular || "")}</p>${p.ciudad ? `<p class="label">${esc(p.ciudad)}</p>` : ""}</div>
      </div>
      <p><button class="linkish" type="button" id="vivoNotMe">¿No eres tú? Elige otro perfil</button></p>
      <h3 class="vivo-h">Lo que hemos leído de ti ahora</h3>
      <div class="facts">${p.acerca ? fact(esc(p.acerca.slice(0, 220)) + (p.acerca.length > 220 ? "…" : ""), "LinkedIn", li) : ""}${exp.join("")}${edu.join("")}${topics}</div>
      ${(r.menciones || []).length ? `<h3 class="vivo-h">En la web con tu nombre</h3>
      <div class="facts">${r.menciones.map((m) => fact(`${esc(m.titulo)}${m.confianza === "doubtful" ? ` <span class="vivo-when">sin verificar: puede ser otra persona</span>` : ""}`, m.sitio, m.url)).join("")}</div>` : ""}`;
  }

  // Step 0: a name is not a person. With only the name the server lists who could be you (room people and public
  // LinkedIn profiles with that name) and reads nothing; your profile is read, built and kept only after you pick one.
  // While it searches, a full-screen loader like the app's others: title, bar and one changing line, all centred.
  // The wait has no known length, so the bar creeps towards the end and only fills when the answer arrives.
  const FIND_LINES = ["Buscando perfiles públicos con tu nombre", "Aún no leemos ni guardamos nada"];
  function finding(name) {
    const { $, esc, mount } = H;
    mount(`
      <section class="view gen">
        <div class="gen-in">
          <h1 class="title">Buscando a<span class="gen-name">«${esc(name)}»</span></h1>
          <div class="loader" role="progressbar" aria-label="Buscando perfiles"><i id="bar" style="transition-duration:1600ms"></i></div>
          <p class="gen-line out" id="line" aria-live="polite"></p>
        </div>
      </section>`, "connect");
    const view = $("#app .view.gen"), bar = $("#bar", view), line = $("#line", view), t0 = Date.now();
    let k = 0, timer;
    const tick = () => {
      if (!document.contains(view)) return;
      bar.style.width = `${Math.round(92 * (1 - 0.62 ** (k + 1)))}%`;
      const text = FIND_LINES[k % FIND_LINES.length];
      line.classList.add("out");
      setTimeout(() => { line.textContent = `${text}…`; line.classList.remove("out"); }, k ? 380 : 0);
      k++;
      timer = setTimeout(tick, 1800);
    };
    setTimeout(tick, 200);
    // fills the bar, lets the first line be read and fades out; resolves when the next screen can go in
    return () => new Promise((done) => {
      clearTimeout(timer);
      setTimeout(() => {
        if (!document.contains(view)) return done();
        bar.style.transitionDuration = "320ms"; bar.style.width = "100%";
        setTimeout(() => { view.classList.add("leave"); setTimeout(done, 480); }, 360);
      }, Math.max(0, 1400 - (Date.now() - t0)));
    });
  }

  // One card per person who could be you: photo (room people) or initials, name with a grey LinkedIn mark that opens
  // their profile, one description clamped to three lines, and a radio at the top right. «Seguir» goes on with the pick.
  const LI_MARK = `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect width="24" height="24" rx="5" fill="currentColor"/><path fill="var(--surface)" d="M19.3 19.3h-3v-4.7c0-1.1 0-2.6-1.6-2.6s-1.8 1.2-1.8 2.5v4.8h-3V9.6h2.9v1.3c.4-.8 1.4-1.6 2.8-1.6 3 0 3.6 2 3.6 4.6v5.4zM6.4 8.3a1.75 1.75 0 1 1 0-3.5 1.75 1.75 0 0 1 0 3.5zM7.9 19.3h-3V9.6h3v9.7z"/></svg>`;
  const ini = (n) => String(n || "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  // headline plus what the search result adds (company, city), without repeating the name and headline it starts with
  function about(c) {
    const t = (c.titular || "").trim(), low = (x) => x.toLowerCase();
    let e = !c.pid ? (c.extracto || "").trim() : "";
    for (const lead of [c.nombre, t]) if (lead && low(e).startsWith(low(lead))) e = e.slice(lead.length).replace(/^[\s.,·|–-]+/, "");
    e = e.replace(/\s*\.{2,}\s*$|\s*…\s*$/, "");
    return [t, c.lugar, e].filter(Boolean).join(" · ");
  }
  function card(c, i, only) {
    const { esc } = H, d = about(c);
    const pic = c.foto
      ? `<span class="vivo-av has-photo" data-ini="${esc(ini(c.nombre))}"><img src="${esc(c.foto)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.classList.remove('has-photo');this.parentNode.textContent=this.parentNode.dataset.ini"></span>`
      : `<span class="vivo-av">${esc(ini(c.nombre))}</span>`;
    return `<label class="vivo-card">
        <input class="sr" type="radio" name="vivoWho" value="${i}"${only ? " checked" : ""}>
        ${pic}
        <span class="vivo-c">
          <span class="vivo-cn"><b>${esc(c.nombre)}</b>${c.url ? `<a class="vivo-in" href="${esc(c.url)}" target="_blank" rel="noopener" aria-label="Ver el LinkedIn de ${esc(c.nombre)}">${LI_MARK}</a>` : ""}</span>
          ${d ? `<span class="vivo-cd">${esc(d)}</span>` : ""}
        </span>
        <span class="vivo-radio" aria-hidden="true"></span>
      </label>`;
  }

  async function choose(kit, name, hint) {
    H = kit;
    const { $, $$, esc, lu, mount } = H, mine = ++run;
    const finish = finding(name);
    let r, err;
    try { r = await tool("buscar_persona", { nombre: name, ...(hint ? { pista: hint } : {}) }); }
    catch (e) { err = e; }
    if (mine !== run) return;
    await finish();
    if (mine !== run) return;
    const back = `<div class="top flush"><button class="back" type="button" data-go="#/entrar" aria-label="Volver">${lu("chevron-left", 22)}</button></div>`;
    // the search could not run: a centred note in the product's terms, try again or give a hint to find you
    if (err) {
      mount(`
      <section class="view vivo">
        ${back}
        <div class="vivo-err">
          <span class="vivo-err-ic">${lu("network", 28)}</span>
          <h1 class="title">Tu agente se ha quedado sin red</h1>
          <p class="body">No hemos podido buscar a «${esc(name)}» ahora mismo. Vuelve a intentarlo o danos una pista para encontrarte.</p>
          <p class="label">${esc(err.message)}</p>
          <button class="key primary block" type="button" id="vivoRetry">Reintentar</button>
        </div>
        <div class="vivo-foot" id="vivoPick">${HINT}</div>
      </section>`, "connect");
      const box = $("#vivoPick", $("#app .vivo"));
      $("#vivoRetry").addEventListener("click", () => choose(kit, name, hint));
      return hinted(kit, name, box);
    }
    mount(`
      <section class="view vivo">
        ${back}
        <h1 class="title">¿Cuál eres tú?</h1>
        <p class="body">Elige tu perfil para crearlo</p>
        <div class="vivo-pick" id="vivoPick" aria-live="polite"></div>
      </section>`, "connect");
    const box = $("#vivoPick", $("#app .vivo"));
    const list = (r && r.elegir) || [];
    // cards first; the "not you?" hint and «Seguir» wait at the bottom
    box.innerHTML = (list.length
      ? `<p class="label">${list.length} ${list.length === 1 ? "perfil" : "perfiles"} con ese nombre${hint ? ` y «${esc(hint)}»` : ""}. Abre su LinkedIn si dudas.</p>
        <div class="vivo-cards" role="radiogroup" aria-label="Tu perfil">${list.map((c, i) => card(c, i, list.length === 1)).join("")}</div>`
      : `<p class="label">No hemos encontrado un perfil público con ese nombre.</p>`)
      + `<div class="vivo-foot"><p class="label">¿No sales${list.length ? " o no estás seguro" : ""}? Escribe tu empresa o tu ciudad, o pega el enlace de tu LinkedIn.</p>${HINT}</div>`
      + (list.length ? `<div class="actions one onb-act"><button class="key primary block" type="button" id="vivoSeguir"${list.length === 1 ? "" : " disabled"}>Seguir</button></div>` : "");
    const next = $("#vivoSeguir", box), picked = () => $("input[name=vivoWho]:checked", box);
    $$("input[name=vivoWho]", box).forEach((x) => x.addEventListener("change", () => { next.disabled = !picked(); }));
    if (next) next.addEventListener("click", () => {
      const x = picked();
      if (!x) return;
      const c = list[+x.value];
      H.go(`#/vivo/${encodeURIComponent(c.nombre)}/${encodeURIComponent(c.pid || c.url)}`);
    });
    hinted(kit, name, box);
  }
  // the hint form: a LinkedIn link reads that profile; a company or a city narrows the list of who could be you
  function hinted(kit, name, box) {
    const f = H.$("#vivoHint", box);
    if (f) f.addEventListener("submit", (e) => {
      e.preventDefault();
      const v = H.$("#vivoPista", f).value.trim();
      if (!v) return;
      if (/linkedin\.com\/in\//i.test(v)) H.go(`#/vivo/${encodeURIComponent(name)}/${encodeURIComponent(v)}`);
      else choose(kit, name, v);
    });
  }

  const FEED_ROWS = ["cards from the engine", "people outside the room"];
  async function view(kit, name, linkedin, fresh, hint, pid) {
    if (!linkedin && !pid) return choose(kit, name, hint);
    H = kit;
    const { $, $$, esc, lu, mount } = H, mine = ++run;
    mount(`
      <section class="view vivo">
        <div class="top flush"><button class="back" type="button" data-go="#/entrar" aria-label="Volver">${lu("chevron-left", 22)}</button></div>
        <h1 class="title">${esc(name)}</h1>
        <p class="body">Leemos tu perfil ahora, en directo.</p>
        <div class="tl vivo-tl"><ol class="tl-list">${ROWS.map(([k, t]) => `<li class="tl-row ${FEED_ROWS.includes(k) ? "next" : "now"}" data-src="${k}"${t ? "" : " hidden"}><span class="tl-ic"><i class="spin"></i>${lu("check", 14, 2.6)}</span><span class="tl-t">${t}</span></li>`).join("")}</ol></div>
        <div id="vivoGo" aria-live="polite"></div>
        <div id="vivoBody" aria-live="polite"></div>
      </section>`, "connect");
    const root = $("#app .vivo"), body = $("#vivoBody", root), goBox = $("#vivoGo", root);
    const alive = () => mine === run && document.contains(root);
    // marks the rows of the sources that answered, with the time each one took; `keys` limits which rows it touches
    const tick = (fuentes, keys) => {
      const by = Object.fromEntries((fuentes || []).map((f) => [f.fuente, f]));
      ROWS.forEach(([k, , ok, ko]) => {
        if (keys && !keys.includes(k)) return;
        const row = $(`[data-src="${k}"]`, root), f = by[k];
        row.classList.remove("now", "next");
        row.hidden = !f;
        if (!f) return;
        row.classList.add("ok");
        $(".tl-t", row).textContent = `${f.ok ? ok : ko} · ${secs(f.ms)}`;
      });
    };
    // Step 1: who you are (search engine, LinkedIn and posts, open web), shown as soon as it is read
    let r;
    try { r = await tool("buscar_persona", pid ? { pid } : { nombre: name, linkedin, ...(fresh ? { refrescar: true } : {}) }); }
    catch (e) { if (alive()) { $$(".tl-row", root).forEach((x) => x.classList.remove("now", "next")); body.innerHTML = `<p class="label">${esc(e.message)} <button class="linkish" type="button" id="vivoRetry">Reintentar</button></p>`; $("#vivoRetry", body).addEventListener("click", () => view(kit, name, linkedin, fresh, hint, pid)); } return; }
    if (!alive()) return;
    tick(r.fuentes, ROWS.map((x) => x[0]).filter((k) => !FEED_ROWS.includes(k)));
    const room = String(r.modo).startsWith("room"), kept = String(r.modo).startsWith("stored");
    const again = () => hinted(kit, name, body);
    if (room) {
      const f = r.ficha_sala;
      body.innerHTML = `<p class="label">Ya estabas en la sala: tu perfil estaba leído.</p>
        <div class="vivo-who"><div><h2 class="vivo-name">${esc(f.nombre)}</h2><p class="body">${esc(f.rol || "")}</p></div></div>
        <div class="facts">${(f.sala.hechos || []).slice(0, 8).map((h) => fact(esc(h.texto), h.fuente || "", h.url)).join("")}</div>`;
    } else if (!r.perfil) {
      FEED_ROWS.forEach((k) => { $(`[data-src="${k}"]`, root).hidden = true; });
      body.innerHTML = `<p class="label">No hemos podido leer ese perfil. Prueba con otro enlace, tu empresa o tu ciudad.</p>${HINT}`;
      return again();
    } else {
      const when = kept && r.leido ? new Date(r.leido).toLocaleString("es-ES", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "";
      body.innerHTML = (kept
        ? `<p class="label">Leído en directo el ${esc(when)} · guardado solo para esta demo · <button class="linkish" type="button" id="vivoFresh">Volver a leer ahora</button></p>`
        : `<p class="label">Perfil leído en ${secs(r.ms)} · fuentes públicas, cada dato con su origen${r.guardado && r.guardado.guardado ? " · guardado solo para esta demo" : ""}</p>`) + profile(r);
      if (kept) $("#vivoFresh", body).addEventListener("click", () => view(kit, name, linkedin, true));
      // the chat screen (chat.js) reads this to talk as this person's agent
      try { sessionStorage.setItem("reinet:vivo", JSON.stringify({ nombre: (r.perfil && r.perfil.nombre) || name, ficha: r.ficha })); } catch { /* private mode: the chat opens without the profile */ }
      body.insertAdjacentHTML("beforeend", `<p class="vivo-agent"><button class="key block" type="button" data-go="#/chat/vivo">${lu("sparkles", 18)} Hablar con mi agente</button></p>`);
      $("#vivoNotMe", body).addEventListener("click", () => H.go(`#/vivo/${encodeURIComponent(name)}`));
      again();
    }
    // Step 2: your cards (the app's feed), built on the server from what was just read. With it you follow the same
    // flow as everyone else: the feed goes next to the ones of data.js and the account is tied to that person.
    FEED_ROWS.forEach((k) => { const row = $(`[data-src="${k}"]`, root); row.classList.remove("next"); row.classList.add("now"); });
    const li = r.perfil && r.perfil.linkedin, saved = kept || (r.guardado && r.guardado.guardado);
    const args = room ? { pid: r.persona, feed: true } : saved ? { linkedin: li, feed: true } : { nombre: name, feed: true, linkedin: li };
    let b;
    try { b = await tool("buscar_persona", args); }
    catch (e) { if (alive()) { FEED_ROWS.forEach((k) => { $(`[data-src="${k}"]`, root).hidden = true; }); goBox.innerHTML = `<p class="label">No hemos podido calcular tus tarjetas: ${esc(e.message)} <button class="linkish" type="button" id="vivoRetry">Reintentar</button></p>`; $("#vivoRetry", goBox).addEventListener("click", () => view(kit, name, linkedin, fresh, hint, pid)); } return; }
    if (!alive()) return;
    const steps = (b.fuentes || []).filter((f) => FEED_ROWS.includes(f.fuente));
    if (steps.length) tick(steps, FEED_ROWS);
    else { // they were already built and kept
      const [a, c] = FEED_ROWS.map((k) => $(`[data-src="${k}"]`, root));
      a.classList.remove("now"); a.classList.add("ok"); $(".tl-t", a).textContent = "Tus tarjetas ya estaban calculadas";
      c.hidden = true;
    }
    if (!(b.feed && b.pid)) { goBox.innerHTML = `<p class="label">No hemos podido calcular tus tarjetas. Puedes seguir con lo de abajo.</p>`; return; }
    install(b.feed, true);
    H.bindProfile(b.pid);
    if (/^V-/.test(b.pid)) expand(b.pid);
    goBox.innerHTML = `<div class="vivo-go"><p class="label">Perfil leído. Ahora nos cuentas tú qué buscas, y Claude lo usa para elegir a quién proponerte.</p><button class="key primary block" type="button" data-go="#/herramientas/${esc(b.pid)}">Seguir</button></div>`;
  }

  // Second read, in the background (approved by Miguel on 13/12): the server opens the best pages that name the person
  // (GitHub, their web, talks, press) and keeps what they add; when it is done, their agent says what it added.
  async function expand(pid) {
    try {
      const t = await token();
      const r = await fetch("/api/persona", { method: "POST", headers: { "Content-Type": "application/json", ...(t ? { Authorization: `Bearer ${t}` } : {}) },
        body: JSON.stringify({ pid, ampliar: true }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || d.modo !== "expanded") return;
      if (d.feed && d.feed.quien) install(d.feed, true);
      const n = (d.ampliado.hechos || []).length;
      if (n) H.toast("Tu agente ha leído más sobre ti", `${d.ampliado.resumen}. Cada dato lleva su fuente.`, "sparkles");
    } catch { /* the first read is enough to go on: this one only adds */ }
  }

  return { view, restore, tool };
})();
