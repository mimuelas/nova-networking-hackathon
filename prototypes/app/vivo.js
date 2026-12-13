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
    store(feed);
    faces(feed);
  }
  function store(feed) {
    try {
      const all = JSON.parse(localStorage.getItem(FEEDS)) || {}, id = feed.quien.id;
      delete all[id]; all[id] = feed;
      const ks = Object.keys(all);
      while (ks.length > 3) delete all[ks.shift()];
      localStorage.setItem(FEEDS, JSON.stringify(all));
    } catch { /* storage full or blocked: the feed lives until reload and comes back from the server */ }
  }
  // People from outside the room come from the search engine, which gives no photos: one read (up to 8 profiles, and
  // the server keeps them) fills in the faces of the deck. Rows already on screen with initials get theirs in place.
  function faces(feed) {
    const F = (window.REINET_FOTOS = window.REINET_FOTOS || {}), sin = [];
    Object.entries(feed.barajas || {}).forEach(([deck, l]) => l.forEach((c, i) => {
      const p = c.persona, url = p && !p.foto && !F[p.id] && p.social && p.social.linkedin && p.social.linkedin.url;
      if (url && sin.length < 8) sin.push({ deck, i, p, url });
    }));
    if (!sin.length) return;
    tool("fotos_perfil", { urls: sin.map((x) => x.url) }).then((f) => {
      let got = 0;
      sin.forEach(({ deck, i, p, url }) => {
        const src = (f.fotos || {})[url];
        if (!src) return;
        p.foto = F[p.id] = src; got++;
        document.querySelectorAll(`.row[data-deck="${deck}"][data-i="${i}"]`).forEach((row) => {
          const av = row.querySelector(".avatar:not(.has-photo)"), b = row.querySelector("b");
          if (!av || !b || b.textContent !== p.nombre) return;
          const img = new Image();
          img.referrerPolicy = "no-referrer"; img.alt = "";
          img.onload = () => { av.textContent = ""; av.classList.add("has-photo"); av.appendChild(img); };
          img.src = src;
        });
      });
      if (got && window.REINET.feeds[feed.quien.id] === feed) store(feed);
    }).catch(() => {});
  }
  try {
    const kept = Object.values(JSON.parse(localStorage.getItem(FEEDS)) || {});
    kept.forEach((f) => install(f, false));
    setTimeout(() => kept.forEach(faces), 1500); // once the session is back: the feeds kept before this fix have no faces
  } catch { /* nothing kept */ }
  // Opening the app on another browser: the account remembers who you are (V-… or S-…); the server kept your feed.
  async function restore(s) {
    if (!s || !/^(V|S)-/.test(s.pid || "") || window.REINET.feeds[s.pid]) return;
    try {
      const r = await Promise.race([tool("buscar_persona", { pid: s.pid, feed: true }), new Promise((_, no) => setTimeout(() => no(new Error("timeout")), 12000))]);
      if (r && r.feed) install(r.feed, true);
    } catch { /* the app opens on the name search instead */ }
  }
  // a company or a city tells namesakes apart; a LinkedIn link goes straight to the profile
  const HINT = `<form class="vivo-hint" id="vivoHint"><label class="sr" for="vivoPista">Tu empresa, tu ciudad o tu enlace de LinkedIn</label>
    <input class="vivo-q" id="vivoPista" type="text" autocomplete="off" placeholder="Tu empresa, tu ciudad o tu enlace de LinkedIn"><button class="key primary block" type="submit">Buscar de nuevo</button></form>`;
  // under «Reintentar» the search is the second way out, so it goes ghost and «Reintentar» stays the one orange key
  const HINT_GHOST = HINT.replace("key primary block", "key quiet ghost block");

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

  // Step 0: a name is not a person. With only the name the server lists who could be you (room people and public
  // LinkedIn profiles with that name) and reads nothing; your profile is read, built and kept only after you pick one.
  // While it searches, a full-screen loader like the app's others: title, bar and one changing line, all centred.
  // The wait has no known length, so the bar creeps towards the end and only fills when the answer arrives.
  const FIND_LINES = ["Buscando perfiles públicos con tu nombre", "Aún no leemos ni guardamos nada"];
  // The full-screen loader: `title` is HTML, `lines` rotate under the bar and can be swapped with setLines() when the
  // work moves on to its next real stage. done() fills the bar, lets the line be read and fades out.
  function loader(title, label, lines) {
    const { $, mount } = H;
    mount(`
      <section class="view gen">
        <div class="gen-in">
          <h1 class="title">${title}</h1>
          <div class="loader" role="progressbar" aria-label="${label}"><i id="bar" style="transition-duration:1600ms"></i></div>
          <p class="gen-line out" id="line" aria-live="polite"></p>
        </div>
      </section>`, "connect");
    const view = $("#app .view.gen"), bar = $("#bar", view), line = $("#line", view), t0 = Date.now();
    let k = 0, n = 0, timer;
    const tick = () => {
      if (!document.contains(view)) return;
      bar.style.width = `${Math.round(92 * (1 - 0.62 ** (k + 1)))}%`;
      const text = lines[n % lines.length];
      line.classList.add("out");
      setTimeout(() => { line.textContent = `${text}…`; line.classList.remove("out"); }, k ? 380 : 0);
      k++; n++;
      timer = setTimeout(tick, 1800);
    };
    setTimeout(tick, 200);
    return {
      view,
      setLines(next) { lines = next; n = 0; clearTimeout(timer); tick(); },
      done: () => new Promise((ok) => {
        clearTimeout(timer);
        setTimeout(() => {
          if (!document.contains(view)) return ok();
          bar.style.transitionDuration = "320ms"; bar.style.width = "100%";
          setTimeout(() => { view.classList.add("leave"); setTimeout(ok, 480); }, 360);
        }, Math.max(0, 1400 - (Date.now() - t0)));
      }),
    };
  }
  function finding(name) {
    return loader(`Buscando a<span class="gen-name">«${H.esc(name)}»</span>`, "Buscando perfiles", FIND_LINES).done;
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
      ? `<span class="vivo-av has-photo loading" data-ini="${esc(ini(c.nombre))}"><img src="${esc(c.foto)}" alt="" loading="lazy" referrerpolicy="no-referrer" onload="this.parentNode.classList.remove('loading')" onerror="this.parentNode.classList.remove('has-photo','loading');this.parentNode.textContent=this.parentNode.dataset.ini"></span>`
      // no photo yet but a LinkedIn: choose() asks for it, so the circle spins until it lands (or shows the initials)
      : `<span class="vivo-av${c.url ? " loading" : ""}">${esc(ini(c.nombre))}</span>`;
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
    const { $, $$, esc, lu, mount } = H, mine = ++run, at = location.hash;
    // left with the back button while it searched: the answer must not land on the screen they went to
    const here = () => mine === run && location.hash === at;
    const finish = finding(name);
    let r, err;
    try { r = await tool("buscar_persona", { nombre: name, ...(hint ? { pista: hint } : {}) }); }
    catch (e) { err = e; }
    if (!here()) return;
    await finish();
    if (!here()) return;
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
        <div class="vivo-foot" id="vivoPick">${HINT_GHOST}</div>
      </section>`, "connect");
      const box = $("#vivoPick", $("#app .vivo"));
      $("#vivoRetry").addEventListener("click", () => choose(kit, name, hint));
      return hinted(kit, name, box);
    }
    const list = (r && r.elegir) || [];
    // same header as the onboarding steps (class onb): title and one grey line
    mount(`
      <section class="view vivo onb${list.length ? " fit" : ""}">
        ${back}
        <h1 class="title">¿Cuál eres tú?</h1>
        <p class="sub">${list.length ? "Elige tu perfil para crearlo. Abre su LinkedIn si dudas." : "No hemos encontrado un perfil público con ese nombre."}</p>
        <div class="vivo-pick" id="vivoPick" aria-live="polite"></div>
      </section>`, "connect");
    const box = $("#vivoPick", $("#app .vivo"));
    // cards first; at the bottom «Seguir» and, under it, "not you?", which opens a sheet with the hint field
    box.innerHTML = (list.length
      ? `<div class="vivo-cards" role="radiogroup" aria-label="Tu perfil">${list.map((c, i) => card(c, i, list.length === 1)).join("")}</div>`
      : "")
      + `<div class="actions one onb-act">${list.length ? `<button class="key primary block" type="button" id="vivoSeguir"${list.length === 1 ? "" : " disabled"}>Seguir</button>` : ""}
          <button class="key quiet ghost block" type="button" id="vivoNotMe">${list.length ? "¿No sales o no estás seguro?" : "¿No sales?"}</button></div>`;
    // the search engine gives no photos: the cards show initials and one read fills in the faces a few seconds later
    const sinFoto = list.map((c, i) => [c, i]).filter(([c]) => !c.foto && c.url);
    const avOf = (i) => box.querySelector(`input[value="${i}"]`)?.parentNode.querySelector(".vivo-av");
    const done = (av) => av && av.classList.remove("loading");
    if (sinFoto.length) tool("fotos_perfil", { urls: sinFoto.map(([c]) => c.url) }).then((f) => {
      if (!here()) return;
      sinFoto.forEach(([c, i]) => {
        const src = (f.fotos || {})[c.url], av = avOf(i);
        if (!src || !av) return done(av);
        c.foto = src;
        const img = new Image();
        img.referrerPolicy = "no-referrer"; img.alt = "";
        img.onload = () => { av.textContent = ""; av.classList.add("has-photo"); av.appendChild(img); done(av); };
        img.onerror = () => done(av);
        img.src = src;
      });
    }).catch(() => sinFoto.forEach(([, i]) => done(avOf(i))));
    const next = $("#vivoSeguir", box), picked = () => $("input[name=vivoWho]:checked", box);
    $$("input[name=vivoWho]", box).forEach((x) => x.addEventListener("change", () => { next.disabled = !picked(); }));
    if (next) next.addEventListener("click", () => {
      const x = picked();
      if (!x) return;
      const c = list[+x.value];
      H.go(`#/vivo/${encodeURIComponent(c.nombre)}/${encodeURIComponent(c.pid || c.url)}`);
    });
    $("#vivoNotMe", box).addEventListener("click", () => {
      const sh = H.sheet(`<h2 class="title">¿No sales o no estás seguro?</h2>
        <p class="sub">Escribe tu empresa o tu ciudad, o pega el enlace de tu LinkedIn.</p>${HINT}`);
      hinted(kit, name, sh);
      setTimeout(() => { const i = H.$("#vivoPista", sh); if (i) i.focus(); }, 320);
    });
  }
  // the hint form: a LinkedIn link reads that profile; a company or a city narrows the list of who could be you
  function hinted(kit, name, box) {
    const f = H.$("#vivoHint", box);
    if (f) f.addEventListener("submit", (e) => {
      e.preventDefault();
      const v = H.$("#vivoPista", f).value.trim();
      if (!v) return;
      if (H.closeSheet) H.closeSheet(true);
      if (/linkedin\.com\/in\//i.test(v)) H.go(`#/vivo/${encodeURIComponent(name)}/${encodeURIComponent(v)}`);
      else choose(kit, name, v);
    });
  }

  // Reading your profile: the same full-screen loader, with one line per real stage (no timings), and straight on
  // to the next step once your cards are built. Only a failure, or a profile that cannot be read, stays on screen.
  const READ_LINES = ["Leyendo tu perfil público", "LinkedIn, tus publicaciones y la web"];
  const CARD_LINES = ["Buscando gente que trabaja en lo mismo que tú", "Eligiendo eventos que te pueden interesar"];
  async function view(kit, name, linkedin, fresh, hint, pid) {
    if (!linkedin && !pid) return choose(kit, name, hint);
    H = kit;
    const { $, esc, lu, mount } = H, mine = ++run;
    const load = loader(`Leyendo tu perfil<span class="gen-name">${esc(name)}</span>`, "Leyendo tu perfil", READ_LINES);
    const alive = () => mine === run && document.contains(load.view);
    // a failure leaves the loader for a short screen: what happened and how to go on
    const stop = (html, retry) => {
      if (!alive()) return null;
      mount(`
        <section class="view vivo">
          <div class="top flush"><button class="back" type="button" data-go="#/entrar" aria-label="Volver">${lu("chevron-left", 22)}</button></div>
          <h1 class="title">${esc(name)}</h1>
          <div id="vivoBody" aria-live="polite">${html}</div>
        </section>`, "connect");
      const body = $("#app #vivoBody");
      if (retry) $("#vivoRetry", body).addEventListener("click", retry);
      return body;
    };
    const retryBtn = `<button class="linkish" type="button" id="vivoRetry">Reintentar</button>`;
    // Step 1: who you are (search engine, LinkedIn and posts, open web)
    let r;
    try { r = await tool("buscar_persona", pid ? { pid } : { nombre: name, linkedin, ...(fresh ? { refrescar: true } : {}) }); }
    catch (e) { stop(`<p class="label">${esc(e.message)} ${retryBtn}</p>`, () => view(kit, name, linkedin, fresh, hint, pid)); return; }
    if (!alive()) return;
    const room = String(r.modo).startsWith("room"), kept = String(r.modo).startsWith("stored");
    if (!room && !r.perfil) {
      const body = stop(`<p class="label">No hemos podido leer ese perfil. Prueba con otro enlace, tu empresa o tu ciudad.</p>${HINT}`);
      if (body) hinted(kit, name, body);
      return;
    }
    // the chat screen (chat.js) reads this to talk as this person's agent
    if (!room) { try { sessionStorage.setItem("reinet:vivo", JSON.stringify({ nombre: (r.perfil && r.perfil.nombre) || name, ficha: r.ficha })); } catch { /* private mode: the chat opens without the profile */ } }
    // Step 2: your cards (the app's feed), built on the server from what was just read. With it you follow the same
    // flow as everyone else: the feed goes next to the ones of data.js and the account is tied to that person.
    load.setLines(CARD_LINES);
    const li = r.perfil && r.perfil.linkedin, saved = kept || (r.guardado && r.guardado.guardado);
    const args = room ? { pid: r.persona, feed: true } : saved ? { linkedin: li, feed: true } : { nombre: name, feed: true, linkedin: li };
    let b;
    try { b = await tool("buscar_persona", args); }
    catch (e) { stop(`<p class="label">No hemos podido calcular tus tarjetas: ${esc(e.message)} ${retryBtn}</p>`, () => view(kit, name, linkedin, false, hint, pid)); return; }
    if (!alive()) return;
    if (!(b.feed && b.pid)) {
      stop(`<p class="label">Hemos leído tu perfil, pero no hemos podido calcular tus tarjetas. ${retryBtn}</p>
        ${room ? "" : `<p class="vivo-agent"><button class="key block" type="button" data-go="#/chat/vivo">${lu("sparkles", 18)} Hablar con mi agente</button></p>`}`,
        () => view(kit, name, linkedin, false, hint, pid));
      return;
    }
    install(b.feed, true);
    H.bindProfile(b.pid);
    if (/^V-/.test(b.pid)) expand(b.pid);
    await load.done();
    // replace, so going back from the next step does not land on the loader again (not if they left during the fade)
    if (alive()) H.redirect(`#/conectar/${encodeURIComponent(b.pid)}`);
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
