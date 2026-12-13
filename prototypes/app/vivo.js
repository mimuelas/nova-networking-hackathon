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
    ["people outside the room", "Buscando gente de fuera de la sala para ti…", "Gente de fuera de la sala para ti", "Nadie de fuera con un motivo claro"],
  ];
  const GOALS = [["vender", "Clientes"], ["contratar", "Equipo"], ["socio", "Socio"], ["inversion", "Inversión"]];
  // a company or a city tells namesakes apart; a LinkedIn link goes straight to the profile
  const HINT = `<form class="vivo-hint" id="vivoHint"><label class="sr" for="vivoPista">Tu empresa, tu ciudad o tu enlace de LinkedIn</label>
    <input class="vivo-q" id="vivoPista" type="text" autocomplete="off" placeholder="Tu empresa, tu ciudad o tu enlace de LinkedIn"><button class="key sm" type="submit">Buscar de nuevo</button></form>`;
  const secs = (ms) => `${(ms / 1000).toFixed(1).replace(".", ",")} s`;
  const why = (m) => m.replace(/^Works in (.+)$/, "Trabaja en $1").replace(/^Their role says.*$/, "Su cargo encaja con lo que buscas")
    .replace(/^Their headline matches.*$/, "Su titular coincide con lo que buscas").replace(/^Their public profile mentions (.+)$/, "Su perfil menciona $1");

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

  function outside(root, who) {
    const { $, $$, esc, toast } = H, box = $("#vivoOut", root);
    box.innerHTML = `
      <h3 class="vivo-h">Gente de fuera de la sala para ti</h3>
      <label class="sr" for="vivoQ">A quién buscas</label>
      <input class="vivo-q" id="vivoQ" type="text" autocomplete="off" placeholder="A quién buscas (opcional): «fundadores de fintech»">
      <div class="vivo-goals">${GOALS.map(([k, t]) => `<button class="chip" type="button" data-goal="${k}" aria-pressed="false">${t}</button>`).join("")}</div>
      <div id="vivoList" aria-live="polite"></div>`;
    const list = $("#vivoList", box);
    $$("[data-goal]", box).forEach((b) => b.addEventListener("click", async () => {
      $$("[data-goal]", box).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      const q = $("#vivoQ", box).value.trim(), t0 = performance.now();
      list.innerHTML = `<p class="label vivo-wait"><i class="vivo-spin"></i>Buscando en directo…</p>`;
      try {
        const args = { objetivo: b.dataset.goal, limite: 5, ...(q ? { consulta: q } : {}), ...(who.persona ? { persona: who.persona } : { perfil: { ...who.ficha, ...(q ? { busca: [q] } : {}) } }) };
        const r = await tool("buscar_fuera", args);
        if (!String(r.modo).startsWith("live") && !String(r.modo).startsWith("cached")) { list.innerHTML = `<p class="label">${esc(r.nota || r.modo)}</p>`; return; }
        list.innerHTML = `<p class="label">${r.gente.length} personas · ${secs(performance.now() - t0)} · búsqueda pública, sin guardar</p>` + (r.gente.map((g, i) => `
          <div class="vivo-p"><b>${esc(g.nombre)}</b><p class="body">${esc(g.titular || "")}</p>
            <p class="label">${esc(g.motivos.map((m) => why(m.dato)).join(" · "))}</p>
            <p class="vivo-acts"><a class="linkish" href="${esc(g.url)}" target="_blank" rel="noopener">Ver perfil</a><button class="linkish" type="button" data-draft="${i}">Escribir primer mensaje</button></p>
            <div data-msg="${i}"></div></div>`).join("") || `<p class="label">Nadie con un motivo comprobable. Prueba a escribir a quién buscas.</p>`);
        $$("[data-draft]", list).forEach((d) => d.addEventListener("click", async () => {
          const g = r.gente[+d.dataset.draft], out = $(`[data-msg="${d.dataset.draft}"]`, list), t1 = performance.now();
          d.disabled = true;
          out.innerHTML = `<p class="label vivo-wait"><i class="vivo-spin"></i>Leyendo su perfil y redactando con Claude…</p>`;
          try {
            const m = await tool("redactar_mensaje", { url: g.url, objetivo: b.dataset.goal, idioma: "es", ...(who.persona ? { persona: who.persona } : { perfil: { ...who.ficha, ...(q ? { busca: [q] } : {}) } }) });
            out.innerHTML = m.mensaje
              ? `<p class="vivo-msg">${esc(m.mensaje)}</p><p class="label">Escrito con Claude en ${secs(performance.now() - t1)} · lo envías tú${m.aviso ? ` · ${esc(m.aviso)}` : ""}</p>`
              : `<p class="label">${esc(m.nota || m.modo)}</p>`;
          } catch (e) { out.innerHTML = `<p class="label">${esc(e.message)}</p>`; }
          d.disabled = false;
        }));
      } catch (e) {
        // the engine could not read a sector from the headline: it needs the person's own words
        if (/^perfil: needs/.test(e.message)) { list.innerHTML = `<p class="label">Escribe arriba a quién buscas (por ejemplo «fundadores de fintech») y vuelve a pulsar.</p>`; $("#vivoQ", box).focus(); return; }
        list.innerHTML = `<p class="label">${esc(e.message)}</p>`; toast("No se pudo buscar", e.message);
      }
    }));
  }

  // Step 0: a name is not a person. With only the name the server lists who could be you (room people and public
  // LinkedIn profiles with that name) and reads nothing; your profile is read, built and kept only after you pick one.
  async function choose(kit, name, hint) {
    H = kit;
    const { $, $$, esc, lu, mount } = H, mine = ++run;
    mount(`
      <section class="view vivo">
        <div class="top flush"><button class="back" type="button" data-go="#/entrar" aria-label="Volver">${lu("chevron-left", 22)}</button></div>
        <h1 class="title">¿Cuál eres tú?</h1>
        <p class="body">Varias personas pueden llamarse «${esc(name)}». Elige tu perfil: hasta entonces no leemos ni guardamos nada.</p>
        <div id="vivoPick" aria-live="polite"><p class="label vivo-wait"><i class="vivo-spin"></i>Buscando perfiles con ese nombre…</p></div>
      </section>`, "connect");
    const root = $("#app .vivo"), box = $("#vivoPick", root);
    let r;
    try { r = await tool("buscar_persona", { nombre: name, ...(hint ? { pista: hint } : {}) }); }
    catch (e) { if (mine === run) { box.innerHTML = `<p class="label">${esc(e.message)} <button class="linkish" type="button" id="vivoRetry">Reintentar</button></p>${HINT}`; $("#vivoRetry", box).addEventListener("click", () => choose(kit, name, hint)); } }
    if (mine !== run || !document.contains(root)) return;
    const list = (r && r.elegir) || [];
    if (r) box.innerHTML = (list.length
      ? `<p class="label">${list.length} ${list.length === 1 ? "perfil" : "perfiles"} con ese nombre${hint ? ` y «${esc(hint)}»` : ""}. Abre su LinkedIn si dudas.</p>` + list.map((c, i) => `
        <div class="vivo-p"><b>${esc(c.nombre)}</b>${c.titular ? `<p class="body">${esc(c.titular)}</p>` : ""}
          ${!c.pid && c.extracto ? `<p class="label">${esc(c.extracto.slice(0, 140))}${c.extracto.length > 140 ? "…" : ""}</p>` : ""}
          <p class="vivo-acts"><button class="key sm" type="button" data-pick="${i}">Soy yo</button>${c.url ? `<a class="linkish" href="${esc(c.url)}" target="_blank" rel="noopener">Ver su LinkedIn</a>` : ""}</p></div>`).join("")
      : `<p class="label">No hemos encontrado un perfil público con ese nombre.</p>`)
      + `<p class="label">¿No sales${list.length ? " o no estás seguro" : ""}? Escribe tu empresa o tu ciudad, o pega el enlace de tu LinkedIn.</p>${HINT}`;
    $$("[data-pick]", box).forEach((b) => b.addEventListener("click", () => {
      const c = list[+b.dataset.pick];
      H.go(`#/vivo/${encodeURIComponent(c.nombre)}/${encodeURIComponent(c.pid || c.url)}`);
    }));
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
        <div id="vivoOut"></div>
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
      outside(root, { persona: r.persona });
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
      outside(root, { ficha: r.ficha });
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
    const n = Object.values(b.feed.barajas).reduce((x, l) => x + l.length, 0);
    goBox.innerHTML = `<div class="vivo-go"><p class="label">Tu perfil y tus ${n} tarjetas están listos.</p><button class="key primary block" type="button" data-go="#/herramientas/${esc(b.pid)}">Seguir</button></div>`;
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

  return { view, restore };
})();
