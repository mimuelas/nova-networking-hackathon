// ReiNet · chat with your agent. Loaded before app.js; exposes window.ReiNetChat.
// app.js owns the router and hands over its helpers (H): this file only draws the chat screen
// (#/chat/<pid>) and the real tool rows of Settings (Gmail, Telegram).
//
// The agent runs on the server (POST /api/chat, streamed as one JSON object per line). The browser keeps
// the conversation (localStorage) and sends it back on every turn. Product rule: the agent prepares,
// the person sends. The Gmail permission is the person's own Google token, kept for this tab only.
window.ReiNetChat = (() => {
  const KEY = (pid) => `reinet:chat:${pid}`;
  const GM = "reinet:gmail"; // sessionStorage: { access_token, expires_at, email }
  const GM_ON = "reinet:gmail-on"; // localStorage: the Gmail address that was connected, to offer reconnecting
  const SCOPES = "https://www.googleapis.com/auth/gmail.compose https://www.googleapis.com/auth/gmail.readonly";
  const CHANNEL = { gmail: ["mail", "Correo"], linkedin: ["linkedin", "LinkedIn"], telegram: ["send", "Telegram"], otro: ["message-circle", "Mensaje"] };
  const IDEAS = [
    "¿Con quién de la sala debería hablar hoy?",
    "Busca fuera de la sala a alguien que encaje con lo que busco",
    "¿Qué eventos de esta semana me convienen?",
    "Prepárame un mensaje para alguien del jurado",
  ];
  let H = null, busy = false;

  // ---------- state ----------
  const load = (key) => { try { return JSON.parse(localStorage.getItem(KEY(key))) || { items: [], transcript: [] }; } catch { return { items: [], transcript: [] }; } };
  function save(key, st) {
    try { localStorage.setItem(KEY(key), JSON.stringify(st)); }
    catch { try { localStorage.setItem(KEY(key), JSON.stringify({ items: st.items.slice(-30), transcript: [] })); } catch { /* storage full: the chat lives until reload */ } }
  }

  // ---------- Gmail (the person's own Google permission) ----------
  function gmail() {
    try { const g = JSON.parse(sessionStorage.getItem(GM)); return g && g.expires_at > Date.now() ? g : null; } catch { return null; }
  }
  const gmailWas = () => localStorage.getItem(GM_ON) || "";
  async function connectGmail() {
    try { await H.loadGoogle(); } catch { H.toast("No se pudo cargar Google", "Revisa la conexión y vuelve a intentarlo"); return null; }
    if (!(window.google && google.accounts && google.accounts.oauth2)) return null;
    return new Promise((resolve) => {
      const s = H.session() || {};
      google.accounts.oauth2.initTokenClient({
        client_id: H.GOOGLE_CLIENT_ID, scope: SCOPES, hint: gmailWas() || s.email || undefined,
        callback: async (resp) => {
          if (!resp || !resp.access_token) return resolve(null);
          if (!google.accounts.oauth2.hasGrantedAnyScope(resp, ...SCOPES.split(" "))) { H.toast("Falta el permiso de Gmail", "Marca la casilla de Gmail al conectar"); return resolve(null); }
          const g = { access_token: resp.access_token, expires_at: Date.now() + (Number(resp.expires_in || 3600) - 60) * 1000, email: "" };
          try {
            const r = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/profile", { headers: { Authorization: `Bearer ${g.access_token}` } });
            if (r.ok) g.email = (await r.json()).emailAddress || "";
          } catch { /* the address is only used to open the right mailbox */ }
          sessionStorage.setItem(GM, JSON.stringify(g));
          localStorage.setItem(GM_ON, g.email || "1");
          resolve(g);
        },
        error_callback: () => resolve(null),
      }).requestAccessToken();
    });
  }
  function disconnectGmail() {
    const g = gmail();
    if (g && window.google && google.accounts && google.accounts.oauth2) google.accounts.oauth2.revoke(g.access_token, () => {});
    sessionStorage.removeItem(GM); localStorage.removeItem(GM_ON);
  }
  const gmailUrl = (g, messageId) => `https://mail.google.com/mail/${g && g.cuenta ? `?authuser=${encodeURIComponent(g.cuenta)}` : ""}#drafts${messageId ? `?compose=${encodeURIComponent(messageId)}` : ""}`;

  async function api(path, body, method = "POST") {
    const token = H.DB ? await H.DB.token() : null;
    return fetch(path, {
      method, headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: method === "GET" ? undefined : JSON.stringify(body || {}),
    });
  }

  // ---------- drawing ----------
  // Small subset of Markdown, on escaped text: bold, links, bullet and numbered lists, paragraphs.
  function md(text) {
    const inline = (s) => H.esc(s)
      .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
      .replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>');
    const out = []; let list = null;
    const close = () => { if (list) { out.push(`</${list}>`); list = null; } };
    String(text || "").split(/\n/).forEach((line) => {
      const b = line.match(/^\s*[-•*]\s+(.*)$/), n = line.match(/^\s*\d+[.)]\s+(.*)$/);
      if (b || n) { const tag = b ? "ul" : "ol"; if (list !== tag) { close(); out.push(`<${tag}>`); list = tag; } out.push(`<li>${inline((b || n)[1])}</li>`); return; }
      close();
      if (line.trim()) out.push(`<p>${inline(line.replace(/^#+\s*/, ""))}</p>`);
    });
    close();
    return out.join("");
  }
  const secs = (ms) => (ms < 950 ? "" : ` · ${(ms / 1000).toLocaleString(REINET_LOCALE, { maximumFractionDigits: 1 })} s`);

  // ---------- a round of agents: one row per person, resolving live ----------
  const FIT = { si: "Sí", quiza: "Quizá", no: "No", error: "Sin respuesta" };
  const RANK = { si: 0, quiza: 1, no: 2, error: 3 };
  const fitOf = (it, p) => { const a = it.answers[p.id]; return a ? (FIT[a.encaja] ? a.encaja : "error") : "wait"; };
  // once the round is over: yes first, then maybe, then no; ties keep the order they were asked in
  const roundOrder = (it) => (it.done ? it.personas.slice().sort((a, b) => RANK[fitOf(it, a)] - RANK[fitOf(it, b)]) : it.personas);
  function avatar(p) {
    const photo = /^(https?:\/\/|fotos\/[\w.-]+$)/.test(p.foto || "") ? p.foto : "";
    const ini = H.esc(String(p.nombre || "").split(/\s+/).slice(0, 2).map((w) => w[0] || "").join("").toUpperCase());
    return photo ? `<span class="rt-av"><img src="${H.esc(photo)}" alt="" referrerpolicy="no-referrer" onerror="this.parentNode.textContent='${ini}'"></span>` : `<span class="rt-av">${ini}</span>`;
  }
  function roundHead(it) {
    const n = it.personas.length, got = Object.keys(it.answers).length, yes = it.personas.filter((p) => fitOf(it, p) === "si").length;
    const fin = it.finalistas ? it.finalistas.length : -1;
    const title = it.done && fin >= 0 ? `${n} agentes consultados · ${n - fin} descartados · ${fin} finalista${fin === 1 ? "" : "s"}`
      : it.done ? `${n} agentes consultados · ${yes === 1 ? "1 dice que sí" : yes ? `${yes} dicen que sí` : "ninguno dice que sí"}` : `Tu agente está hablando con ${n} agentes`;
    const sub = it.done ? `A la vez${secs(it.ms || 0)} · toca una fila para ver más` : got ? `${got} de ${n} ya han contestado` : "Cada conversación se resuelve aquí";
    return `<header><span class="rt-ic">${H.lu("users", 16)}</span><span class="cc-t"><b>${H.esc(title)}</b><span>${H.esc(sub)}</span></span></header>`;
  }
  function roundRow(it, p, open) {
    const { esc, lu } = H, a = it.answers[p.id], fit = fitOf(it, p), more = !!(a && (a.le_interesaria || a.como_acercarse));
    return `<li class="rd-row ${fit}${open ? " open" : ""}" data-p="${esc(p.id)}">
        <button class="rd-head" type="button" ${more ? `aria-expanded="${open ? "true" : "false"}"` : "disabled"}>
          ${avatar(p)}
          <span class="rd-who"><b>${esc(p.nombre)}</b><span>${esc(p.rol || "")}</span></span>
          ${a ? `<span class="rd-fit">${FIT[fit]}</span>${more ? lu("chevron-down", 16) : ""}` : `<span class="spin" role="img" aria-label="Esperando a su agente"></span>`}
        </button>
        <p class="rd-why">${a ? esc(a.motivo) : "Su agente está contestando…"}</p>
        ${more ? `<div class="rd-more">
          ${a.le_interesaria ? `<p><span>Le interesaría</span>${esc(a.le_interesaria)}</p>` : ""}
          ${a.como_acercarse ? `<p><span>Cómo acercarse</span>${esc(a.como_acercarse)}</p>` : ""}
        </div>` : ""}
        ${fit === "si" || fit === "quiza" ? `<div class="rd-act"><button class="key sm" type="button" data-act="msg" data-name="${esc(p.nombre)}">Preparar mensaje</button></div>` : ""}
      </li>`;
  }
  // with finalists (the funnel), only they stay in view; the rest fold under «Descartados» with their reason
  function roundHtml(it) {
    const { esc, lu } = H, fin = it.done && it.finalistas ? new Set(it.finalistas.map((f) => f.persona)) : null;
    const order = roundOrder(it), keep = fin ? order.filter((p) => fin.has(p.id)) : order, out = fin ? order.filter((p) => !fin.has(p.id)) : [];
    return `<article class="chat-card round${it.done ? " done" : ""}" data-round="${esc(it.id)}">
      ${roundHead(it)}
      <div class="cc-q"><span>Les pregunta</span><p class="rd-qt">${esc(it.pregunta)}</p></div>
      <p class="rd-sim">Simulado · representantes construidos con datos públicos; nadie ha intervenido</p>
      <ul class="rd-list">${keep.map((p) => roundRow(it, p, false)).join("")}</ul>
      ${out.length ? `<details class="rd-out"><summary>Descartados (${out.length}) · por qué</summary><ul class="rd-list">${out.map((p) => roundRow(it, p, false)).join("")}</ul></details>` : ""}
      ${fin && fin.size && it.ck ? `<div class="cc-act"><button class="key primary block" type="button" data-go="#/finalistas/${esc(encodeURIComponent(it.ck))}/${esc(it.id)}">${lu("users", 16)} Ver finalistas (${fin.size})</button></div>` : ""}
    </article>`;
  }

  function itemHtml(it) {
    const { esc, lu } = H;
    if (it.k === "round") return roundHtml(it);
    if (it.k === "roadmap") {
      const r = it.roadmap || {}, pasos = r.pasos || [], done = pasos.filter((p) => p.hecho).length;
      return `<article class="chat-card roadmap">
        <header><span class="rt-ic">${lu("route", 16)}</span><span class="cc-t"><b>Tu plan hacia ${esc(r.objetivo || "tu objetivo")}</b><span>${done} de ${pasos.length} pasos hechos${it.update ? " · actualizado" : ""}</span></span></header>
        <ol class="rm-list">${pasos.map((p) => `<li class="${p.hecho ? "ok" : ""}"><span class="rm-ic">${p.hecho ? lu("check", 13, 2.6) : ""}</span><span><b>${esc(p.titulo)}</b>${p.por_que ? `<span>${esc(p.por_que)}</span>` : ""}${!p.hecho && p.siguiente ? `<span class="rm-next">Siguiente: ${esc(p.siguiente)}</span>` : ""}</span></li>`).join("")}</ol>
        <p class="note">Tu agente lo actualiza cuando avanzas o cambias de rumbo.</p>
      </article>`;
    }
    if (it.k === "user") return `<div class="cm user"><div class="bubble">${esc(it.text).replace(/\n/g, "<br>")}</div></div>`;
    if (it.k === "text") return `<div class="cm agent"><div class="bubble">${md(it.text)}</div></div>`;
    if (it.k === "error") return `<div class="cm agent"><div class="bubble err">${esc(it.text)}</div></div>`;
    if (it.k === "steps") return `<ul class="chat-steps">${it.steps.map((s) =>
      `<li class="${s.ok === undefined ? "run" : s.ok ? "ok" : "fail"}">${s.ok === undefined ? '<span class="spin"></span>' : lu(s.ok ? "check" : "x", 13, 2.6)}<span>${esc(s.label)}${s.ok === false ? " · no respondió" : secs(s.ms || 0)}</span></li>`).join("")}</ul>`;
    if (it.k === "peer") {
      const p = it.persona || {}, photo = /^https?:\/\//.test(p.foto || "") ? p.foto : "";
      const ini = esc(String(p.nombre || "").split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase());
      return `<article class="chat-card peer">
        <header>${photo ? `<span class="rt-av"><img src="${esc(photo)}" alt="" referrerpolicy="no-referrer" onerror="this.parentNode.textContent='${ini}'"></span>` : `<span class="rt-av">${ini}</span>`}
          <span class="cc-t"><b>Agente de ${esc(p.nombre)}</b><span>Simulado · solo conoce sus datos públicos</span></span></header>
        <p class="cc-q"><span>Tu agente le preguntó</span>${esc(it.pregunta)}</p>
        <div class="cc-a">${md(it.respuesta)}</div>
        <p class="note">${esc(H.first(p.nombre))} no ha intervenido: es una estimación a partir de lo que publica.</p>
      </article>`;
    }
    if (it.k === "draft") {
      const d = it.draft, [ic, name] = CHANNEL[d.canal] || CHANNEL.otro, saved = d.gmail && d.gmail.ok;
      const to = d.canal === "gmail" ? d.para_email || "sin dirección: la añades tú" : d.canal === "linkedin" ? "por LinkedIn" : "";
      const acts = saved
        ? `<a class="key sm primary" href="${esc(gmailUrl(d.gmail, d.gmail.message_id))}" target="_blank" rel="noopener">${lu("mail", 16)} Abrir en Gmail</a>`
        : d.canal === "gmail" ? `<button class="key sm primary" type="button" data-act="gmail">${lu("mail", 16)} Guardar en mi Gmail</button>`
        : d.canal === "linkedin" && d.para_linkedin ? `<button class="key sm primary" type="button" data-act="linkedin">${lu("linkedin", 16)} Copiar y abrir LinkedIn</button>` : "";
      return `<article class="chat-card draft" data-id="${esc(d.id)}">
        <header><span class="rt-ic">${lu(ic, 16)}</span><span class="cc-t"><b>Borrador para ${esc(d.para_nombre)}</b><span>${esc(name)}${to ? ` · ${esc(to)}` : ""}</span></span></header>
        ${d.asunto ? `<p class="cc-q"><span>Asunto</span>${esc(d.asunto)}</p>` : ""}
        <textarea class="field cc-text" aria-label="Texto del borrador" ${saved ? "readonly" : ""}>${esc(d.texto)}</textarea>
        ${d.basado_en && d.basado_en.length ? `<details class="cc-facts"><summary>En qué se basa (${d.basado_en.length})</summary>${d.basado_en.map((f) => `<div class="fact"><span class="v">${esc(f.dato)}</span><span class="s">${esc(f.fuente)}</span></div>`).join("")}</details>` : ""}
        <div class="cc-act">${acts}<button class="key sm" type="button" data-act="copy">Copiar</button></div>
        <p class="note">${saved ? "Guardado en tus borradores de Gmail. " : ""}Lo envías tú: ReiNet no envía nada en tu nombre.</p>
      </article>`;
    }
    return "";
  }

  // Someone looked up live (vivo.js) has no deck: their profile is what that screen left in this tab.
  const LIVE = "reinet:vivo"; // sessionStorage: { nombre, ficha }
  const live = () => { try { const v = JSON.parse(sessionStorage.getItem(LIVE)); return v && v.nombre ? v : null; } catch { return null; } };

  function perfilOf(pid) {
    if (pid === "vivo") { const v = live() || {}; return { nombre: v.nombre || "", leido_en_vivo_de_fuentes_publicas: v.ficha || {} }; }
    const f = H.feedOf(pid), q = (f && f.quien) || {}, o = H.onb(pid), s = H.session() || {};
    const name = (list, k) => (list.find((x) => x[0] === k) || [])[1];
    return {
      nombre: s.name && s.name.split(" ").length > 1 && s.name.split(" ")[0] === H.first(q.nombre) ? s.name : q.nombre || s.name || "",
      rol: q.rol || q.cargo || "", empresa: q.empresa || "", ciudad: q.ciudad || "", area: q.area || "", sector: q.sector || "", seniority: q.seniority || "",
      temas: q.temas || undefined, titular: q.titular || undefined, linkedin: q.linkedin || undefined,
      leido_en_segundo_plano: q.ampliado && q.ampliado.length ? q.ampliado : undefined,
      leido_en_vivo_de_fuentes_publicas: f && f.importado && f.importado.en_vivo ? true : undefined,
      aspira_a: o.aspira || undefined,
      busca: (o.buscas || [o.busca]).filter(Boolean).map((g) => name(H.GOALS, g) || g),
      prefiere_conectar_por: (o.como || []).map((w) => name(H.WAYS, w) || w),
      // what Claude understood from their own words in onboarding (api/intencion.js); it outranks the public profile
      intencion: o.intencion ? { entiendo: o.intencion.entiendo, objetivo: o.intencion.objetivo, roles: o.intencion.roles, modalidad: o.intencion.modalidad, sectores: o.intencion.sectores, palabras_clave: o.intencion.palabras_clave } : undefined,
      en_sus_palabras: (o.textos || []).length ? o.textos.map((t) => `${t.pregunta}: ${t.respuesta}`) : undefined,
    };
  }

  // ---------- the screen ----------
  function view(h, pid) {
    H = h;
    const lv = pid === "vivo" ? live() : null;
    const f = lv ? { quien: { nombre: lv.nombre }, barajas: {} } : H.feedOf(pid);
    if (!f || pid === "EMPRESA") return H.redirect("#/entrar");
    const { $, $$, esc, lu } = H;
    const ck = lv ? `vivo:${lv.nombre}` : pid; // one conversation per person
    const st = load(ck);
    // typed letter by letter, so translated before it is typed
    const hello = T(`Hola, ${H.first(f.quien.nombre)}. Soy tu agente: conozco a la gente de la sala y puedo buscar a quien sea fuera. Dime qué necesitas y te preparo el paso; enviarlo es cosa tuya.`);
    H.mount(`
      <section class="view chat">
        <div class="chat-top">
          <button class="back" type="button" data-go="${lv ? `#/vivo/${esc(encodeURIComponent(lv.nombre))}` : `#/inicio/${esc(pid)}`}" aria-label="Volver">${lu("chevron-left", 22)}</button>
          <div class="chat-h"><h1 class="title">Tu agente</h1><p class="chat-sub"><span class="led-dot"></span>Con Claude · prepara, tú envías</p></div>
          <button class="icon-btn" type="button" id="chatNew" aria-label="Nueva conversación">${lu("rotate-ccw", 20)}</button>
        </div>
        <div class="chat-tools" id="chatTools"></div>
        <div class="chat-list" id="chatList" role="log" aria-live="polite" aria-label="Conversación con tu agente"></div>
        <form class="chat-box" id="chatBox">
          <textarea id="chatIn" rows="1" placeholder="Escribe a tu agente…" aria-label="Mensaje para tu agente" maxlength="4000"></textarea>
          <button class="chat-send" type="submit" aria-label="Enviar">${lu("send", 18)}</button>
        </form>
      </section>`, "done");
    const list = $("#chatList"), input = $("#chatIn"), box = $("#chatBox"), tools = $("#chatTools");
    const bottom = () => { list.scrollTop = list.scrollHeight; };
    // a draft shows whole: its field grows to the text, up to about half a screen
    const fit = () => $$(".cc-text", list).forEach((t) => { t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight + 2, 340) + "px"; });
    const add = (it) => { list.insertAdjacentHTML("beforeend", itemHtml(it)); fit(); bottom(); return list.lastElementChild; };

    function drawTools() {
      const g = gmail(), was = gmailWas();
      tools.innerHTML = g
        ? `<span class="chat-pill on">${lu("check", 13, 2.6)} Gmail${g.email ? ` · ${esc(g.email)}` : ""}</span>`
        : `<button class="chat-pill" type="button" id="chatGmail">${lu("mail", 14)} ${was ? "Reconectar Gmail" : "Conectar Gmail"}</button>`;
      const b = $("#chatGmail");
      if (b) b.addEventListener("click", async () => { const ok = await connectGmail(); if (ok) H.toast("Gmail conectado", "Tu agente puede dejarte borradores y buscar en tu correo", "check"); if (list.isConnected) drawTools(); });
    }
    // the ideas read as answers to pick: a line that says so, and each one a tappable row with an arrow
    const ideasHtml = () => `<div class="chat-ideas" role="group" aria-label="Ideas para empezar">
        <p class="chat-ideas-k">Elige una para empezar o escríbele lo tuyo</p>
        ${IDEAS.map((t) => `<button class="chip idea" type="button"><span>${esc(t)}</span>${lu("arrow-up-right", 16)}</button>`).join("")}</div>`;
    let intro = 0; // bumped by a redraw, so an older greeting stops typing
    function drawAll(animate) {
      const fresh = !st.items.length;
      list.innerHTML = `<div class="cm agent"><div class="bubble">${md(hello)}</div></div>` + st.items.map(itemHtml).join("") + (fresh ? ideasHtml() : "");
      fit(); bottom();
      if (animate && fresh && !matchMedia("(prefers-reduced-motion: reduce)").matches) typeHello();
    }
    // a new conversation: the agent "types" its greeting (dots, then the text a few letters at a time), then the ideas come in one by one
    function typeHello() {
      const mine = ++intro, alive = () => mine === intro && list.isConnected;
      const msg = $(".cm.agent", list), bub = $(".bubble", msg), ideas = $(".chat-ideas", list);
      const full = bub.innerHTML;
      ideas.classList.add("pending");
      bub.classList.add("wait"); bub.innerHTML = "<span></span><span></span><span></span>";
      setTimeout(() => {
        if (!alive()) return;
        bub.classList.remove("wait"); bub.classList.add("typing");
        let n = 0;
        const step = () => {
          if (!alive()) return;
          n = Math.min(hello.length, n + 3);
          bub.textContent = hello.slice(0, n);
          if (n < hello.length) return setTimeout(step, 22);
          bub.classList.remove("typing"); bub.innerHTML = full;
          ideas.classList.remove("pending"); ideas.classList.add("in");
        };
        step();
      }, 700);
    }
    drawTools(); drawAll(true);

    const grow = () => { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 132) + "px"; };
    input.addEventListener("input", grow);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); box.requestSubmit(); } });
    box.addEventListener("submit", (e) => { e.preventDefault(); send(input.value); });
    $("#chatNew").addEventListener("click", () => { if (busy) return; st.items = []; st.transcript = []; save(ck, st); /* the roadmap stays */ drawAll(true); input.focus(); });

    // draft cards and idea chips: one delegated listener
    list.addEventListener("click", async (e) => {
      const idea = e.target.closest(".chat-ideas .chip");
      if (idea) return send(idea.textContent.trim());
      const head = e.target.closest(".rd-head");
      if (head) { head.setAttribute("aria-expanded", head.parentNode.classList.toggle("open") ? "true" : "false"); return; }
      const b = e.target.closest("[data-act]"); if (!b) return;
      if (b.dataset.act === "msg") { if (busy) H.toast("Tu agente sigue trabajando", "Espera a que termine y vuelve a pulsar"); return send(`Prepárame un mensaje para ${b.dataset.name}`); }
      const card = b.closest(".chat-card"), it = st.items.find((x) => x.k === "draft" && x.draft.id === card.dataset.id);
      if (!it) return;
      const d = it.draft, text = $(".cc-text", card).value;
      const copy = async () => { try { await navigator.clipboard.writeText(text); return true; } catch { return false; } };
      if (b.dataset.act === "copy") { H.toast((await copy()) ? "Copiado" : "No se pudo copiar"); H.vibrate(6); }
      if (b.dataset.act === "linkedin") { await copy(); H.toast("Copiado", "Pégalo en el mensaje de LinkedIn", "check"); window.open(d.para_linkedin, "_blank", "noopener"); }
      if (b.dataset.act === "gmail") {
        b.disabled = true;
        const g = gmail() || (await connectGmail());
        if (list.isConnected) drawTools();
        if (!g) { b.disabled = false; return; }
        try {
          const r = await api("/api/gmail", { access_token: g.access_token, to: d.para_email, subject: d.asunto, text, name: d.para_nombre });
          const j = await r.json();
          if (!r.ok) throw new Error(j.error || "");
          d.texto = text; d.gmail = { ok: true, message_id: j.message_id || "", cuenta: g.email || "" };
          save(ck, st);
          if (card.isConnected) { card.outerHTML = itemHtml(it); fit(); }
          H.toast("Guardado en tus borradores", "Ábrelo en Gmail, revísalo y envíalo tú", "check");
        } catch { b.disabled = false; H.toast("No se pudo guardar en Gmail", "Vuelve a conectar Gmail e inténtalo otra vez"); }
      }
    });
    // edits to a draft that is still only here are kept
    list.addEventListener("change", (e) => {
      const ta = e.target.closest(".cc-text"); if (!ta) return;
      const it = st.items.find((x) => x.k === "draft" && x.draft.id === ta.closest(".chat-card").dataset.id);
      if (it) { it.draft.texto = ta.value; save(ck, st); }
    });

    async function send(raw) {
      const text = String(raw || "").trim();
      if (!text || busy) return;
      busy = true; box.classList.add("busy");
      input.value = ""; grow();
      const ideas = $(".chat-ideas", list); if (ideas) ideas.remove();
      const push = (it) => { st.items.push(it); return list.isConnected ? add(it) : null; };
      push({ k: "user", text });
      list.insertAdjacentHTML("beforeend", `<div class="cm agent" id="chatWait"><div class="bubble wait"><span></span><span></span><span></span></div></div>`); bottom();
      const waiting = (on) => { const w = $("#chatWait"); if (w) w.hidden = !on; if (w && on) { list.appendChild(w); bottom(); } };
      let cur = null, curEl = null; // the item being written and its node
      const handle = (ev) => {
        if (ev.t === "text") {
          if (!cur || cur.k !== "text") { cur = { k: "text", text: "" }; curEl = push(cur); }
          cur.text += ev.d; waiting(false);
          if (curEl && curEl.isConnected) { $(".bubble", curEl).innerHTML = md(cur.text); bottom(); }
        } else if (ev.t === "tool") {
          if (!cur || cur.k !== "steps") { cur = { k: "steps", steps: [] }; curEl = push(cur); }
          cur.steps.push({ id: ev.id, label: ev.label });
          redrawSteps(cur);
          waiting(true);
        } else if (ev.t === "tool_done") {
          const owner = st.items.slice().reverse().find((x) => x.k === "steps" && x.steps.some((s) => s.id === ev.id));
          if (owner) { Object.assign(owner.steps.find((s) => s.id === ev.id), { ok: ev.ok, ms: ev.ms }); redrawSteps(owner); }
        } else if (ev.t === "agent") { cur = { k: "peer", persona: ev.persona, pregunta: ev.pregunta, respuesta: ev.respuesta }; curEl = push(cur); waiting(true); }
        else if (ev.t === "draft") { cur = { k: "draft", draft: ev.draft }; curEl = push(cur); waiting(true); }
        else if (ev.t === "roadmap") { cur = { k: "roadmap", roadmap: ev.roadmap, update: !!st.roadmap }; st.roadmap = ev.roadmap; curEl = push(cur); waiting(true); }
        else if (ev.t === "round") { cur = { k: "round", id: ev.id, ck, pregunta: ev.pregunta, personas: ev.personas || [], answers: {}, done: false }; curEl = push(cur); waiting(false); }
        else if (ev.t === "round_final") { const it = st.items.find((x) => x.k === "round" && x.id === ev.id); if (it) it.finalistas = ev.finalistas || []; }
        else if (ev.t === "round_answer") {
          const it = st.items.find((x) => x.k === "round" && x.id === ev.id), p = it && it.personas.find((x) => x.id === ev.persona);
          if (!p) return;
          it.answers[p.id] = { encaja: ev.encaja, motivo: ev.motivo || "", le_interesaria: ev.le_interesaria || "", como_acercarse: ev.como_acercarse || "" };
          const card = roundCard(it), row = card && $$(".rd-row", card).find((r) => r.dataset.p === p.id);
          if (row) { row.outerHTML = roundRow(it, p, false); $("header", card).outerHTML = roundHead(it); }
        } else if (ev.t === "round_done") { const it = st.items.find((x) => x.k === "round" && x.id === ev.id); if (it) { it.ms = ev.ms; closeRound(it); waiting(true); } }
        else if (ev.t === "done") { st.transcript = ev.transcript; }
        else if (ev.t === "error") { cur = { k: "error", text: ev.message || "Algo falló. Vuelve a intentarlo." }; curEl = push(cur); }
      };
      const roundCard = (it) => (list.isConnected ? $$(".chat-card.round", list).find((c) => c.dataset.round === it.id) : null);
      // the round is over: whoever did not answer is marked, and the rows slide to their final order (yes, maybe, no)
      const closeRound = (it) => {
        it.personas.forEach((p) => { if (!it.answers[p.id]) it.answers[p.id] = { encaja: "error", motivo: "Su agente no contestó.", le_interesaria: "", como_acercarse: "" }; });
        it.done = true;
        const card = roundCard(it); if (!card) return;
        const rows = $$(".rd-row", card), was = new Map(rows.map((r) => [r.dataset.p, r.getBoundingClientRect().top]));
        card.outerHTML = roundHtml(it);
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const now = $$(".rd-row", roundCard(it));
        now.forEach((r) => { const d = was.get(r.dataset.p) - r.getBoundingClientRect().top; if (d) { r.style.transition = "none"; r.style.transform = `translateY(${d}px)`; } });
        requestAnimationFrame(() => requestAnimationFrame(() => now.forEach((r) => { r.style.transition = ""; r.style.transform = ""; })));
      };
      // steps lists are redrawn in place, matched by their position among the steps lists
      const redrawSteps = (owner) => {
        if (!list.isConnected) return;
        const nth = st.items.filter((x) => x.k === "steps").indexOf(owner), el = $$(".chat-steps", list)[nth];
        if (el) el.outerHTML = itemHtml(owner);
      };
      try {
        const g = gmail();
        const eventos = ((f.barajas && f.barajas.eventos) || []).filter((c) => c.evento).slice(0, 6).map((c) => ({ nombre: c.evento.nombre, inicio: c.evento.inicio, lugar: c.evento.lugar || undefined, url: c.evento.url, encaje: c.por_que || undefined }));
        // the people the app already proposes, so the agent talks about the same ones the screens show
        const tarjetas = ["reactivar", "conocer", "rutas"].flatMap((d) => ((f.barajas && f.barajas[d]) || []).filter((c) => c.persona).slice(0, 4).map((c) => ({
          baraja: d, nombre: c.persona.nombre, rol: c.persona.rol || undefined, empresa: c.persona.empresa || undefined, por_que: c.por_que || c.titular || undefined,
          simulado: c.persona.fuente === "dataset" ? true : undefined })));
        const r = await api("/api/chat", { lang: window.ReiNetI18n.lang, message: text, transcript: st.transcript, pid, perfil: perfilOf(pid), eventos, tarjetas, roadmap: st.roadmap || undefined, connectors: g ? { gmail: { access_token: g.access_token, email: g.email } } : {} });
        if (!r.ok || !r.body) {
          const j = await r.json().catch(() => ({}));
          handle({ t: "error", message: r.status === 401 ? "Tu sesión ha caducado. Vuelve a entrar para hablar con tu agente." : j.error || "El agente no está disponible ahora mismo." });
        } else {
          const reader = r.body.getReader(), dec = new TextDecoder();
          let buf = "";
          for (;;) {
            const { value, done } = await reader.read();
            if (done) break;
            buf += dec.decode(value, { stream: true });
            let i;
            while ((i = buf.indexOf("\n")) >= 0) { const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (line) { try { handle(JSON.parse(line)); } catch { /* a broken line is skipped */ } } }
          }
        }
      } catch { handle({ t: "error", message: "Se cortó la conexión con tu agente. Vuelve a intentarlo." }); }
      // a tool left spinning (the stream broke) is closed as failed
      st.items.forEach((x) => { if (x.k === "steps" && x.steps.some((s) => s.ok === undefined)) { x.steps.forEach((s) => { if (s.ok === undefined) s.ok = false; }); redrawSteps(x); } });
      st.items.forEach((x) => { if (x.k === "round" && !x.done) closeRound(x); }); // a round the stream left open
      const w = $("#chatWait"); if (w) w.remove();
      save(ck, st);
      busy = false;
      if (box.isConnected) { box.classList.remove("busy"); if (matchMedia("(hover: hover)").matches) input.focus(); }
    }
    if (matchMedia("(hover: hover)").matches) setTimeout(() => input.isConnected && input.focus(), 400);
    // «Preparar mensaje» from the finalists deck lands here with its request
    const asked = sessionStorage.getItem("reinet:chat-ask");
    if (asked) { sessionStorage.removeItem("reinet:chat-ask"); setTimeout(() => send(asked), 50); }
  }

  // ---------- the funnel's finalists, one card at a time (#/finalistas/<chat key>/<round id>) ----------
  // Same swipe deck as the first steps: left passes, right is a match. A match asks the other person through
  // window.ReiNetMatch (match.js, owned by the requests piece); until it exists, the match is only kept here.
  function finalists(h, ck, rid) {
    H = h;
    const { $, esc, lu } = H, st = load(ck), it = st.items.find((x) => x.k === "round" && x.id === rid);
    const pid = /^vivo:/.test(ck) ? "vivo" : ck;
    if (!it || !it.finalistas || !it.finalistas.length) return H.redirect(`#/chat/${pid}`);
    it.decision = it.decision || {};
    const cards = it.finalistas;
    const total = it.personas.length;
    H.mount(`
      <section class="view first fin">
        <div class="chat-top">
          <button class="back" type="button" data-go="#/chat/${esc(pid)}" aria-label="Volver al chat">${lu("chevron-left", 22)}</button>
          <div class="chat-h"><h1 class="title">Tus finalistas</h1><p class="chat-sub">${total} agentes consultados · ${total - cards.length} descartados · ${cards.length} finalista${cards.length === 1 ? "" : "s"}</p></div>
        </div>
        <div class="stack first-stack" id="stack"></div>
        <div class="first-act"><div class="actions first-btns" id="acts"></div></div>
      </section>`, "done");
    const save_ = () => save(ck, st);
    const at = () => cards.findIndex((f) => !it.decision[f.persona]);
    function cardOf(f, i) {
      const a = it.answers[f.persona] || {}, ini = esc(String(f.nombre || "").split(/\s+/).slice(0, 2).map((w) => w[0] || "").join("").toUpperCase());
      const photo = /^(https?:\/\/|fotos\/[\w.-]+$)/.test(f.foto || "") ? f.foto : "";
      // the label is left out when the agent's sentence already starts with it («Le interesaría conocer…»)
      const fact = (label, text) => `<div class="fact"><span class="v">${text.toLowerCase().startsWith(label.toLowerCase()) ? "" : `<b>${label}</b> `}${esc(text)}</span><span class="s">su agente</span></div>`;
      return `
        <div class="card-top"><span class="why">${a.encaja === "si" ? "Su agente dice que sí" : "Su agente dice que quizá"}</span><span class="label num">${i + 1} de ${cards.length}</span></div>
        <div class="who">${photo ? `<span class="avatar face has-photo"><img src="${esc(photo)}" alt="" referrerpolicy="no-referrer" onerror="this.parentNode.textContent='${ini}'"></span>` : `<span class="avatar face">${ini}</span>`}
          <div class="who-t"><h2 class="title">${esc(f.nombre)}</h2><p class="meta">${esc(f.titular || "")}</p></div></div>
        <p class="fin-tags"><span class="fin-tag">Simulado</span>${f.origen === "reinet" ? `<span class="fin-tag">En ReiNet</span>` : f.fuera || f.origen === "nova" ? `<span class="fin-tag out">Aún no está en ReiNet</span>` : ""}</p>
        ${f.trayectoria && f.trayectoria.length ? `<div class="fin-sec"><span>Trayectoria</span><ul>${f.trayectoria.map((l) => `<li>${esc(l)}</li>`).join("")}</ul></div>` : ""}
        <div class="facts">
          ${fact("Por qué", a.motivo || "")}
          ${a.le_interesaria ? fact("Le interesaría", a.le_interesaria) : ""}
          ${a.como_acercarse ? fact("Cómo acercarte", a.como_acercarse) : ""}
        </div>
        <p class="source">Fuente: ${esc(f.fuente || "datos públicos")}</p>
        ${f.url ? `<a class="more" href="${esc(f.url)}" target="_blank" rel="noopener">Ver su perfil público ${lu("chevron-right", 16)}</a>` : ""}`;
    }
    function doneHtml() {
      const yes = cards.filter((f) => it.decision[f.persona] && it.decision[f.persona] !== "pass");
      return `<div class="empty first-done card in"><h2 class="title">${yes.length ? `Match con ${yes.length}` : "Has pasado a todos"}</h2>
        ${yes.map((f) => { const d = it.decision[f.persona];
          const line = d.estado === "nova" ? "Enviada a Nova: se lo hará llegar; pendiente de su sí (entorno de pruebas)" : d.estado === "pending" ? "Solicitud enviada; te aviso cuando conteste" : d.estado === "invited" ? "Aún no está en ReiNet: invítale a reclamar su agente" : "Guardado en tu chat";
          return `<div class="fin-done"><b>${esc(f.nombre)}</b><span>${esc(line)}</span>
            <span class="fin-done-act">${d.invitacion ? `<button class="key sm" type="button" data-inv="${esc(d.invitacion)}">Copiar invitación</button>` : ""}
            <button class="key sm" type="button" data-msg="${esc(f.nombre)}">Preparar mensaje</button></span></div>`; }).join("")}
        <p class="body">${yes.some((f) => it.decision[f.persona].estado === "pending") ? `<a href="#/solicitudes/${esc(pid)}">Ver tus solicitudes</a>` : "Tu agente te prepara el primer mensaje; lo envías tú."}</p></div>`;
    }
    async function match(f) {
      const a = it.answers[f.persona] || {};
      let d = { estado: "local" };
      if (window.ReiNetMatch && window.ReiNetMatch.ask) {
        try {
          const r = await window.ReiNetMatch.ask({ pid, ref: f.persona, nombre: f.nombre, url: f.url || "", motivo: a.motivo || it.pregunta, nova: f.nova || "", nova_url: f.nova_url || "" });
          if (r && r.ok) d = { estado: r.estado, id: r.id || "", invitacion: r.invitacion || "", usuario: !!r.usuario };
          else H.toast("No se pudo enviar la solicitud", (r && r.error) || "Queda guardado en tu chat");
        } catch { H.toast("No se pudo enviar la solicitud", "Queda guardado en tu chat"); }
      }
      if (d.estado === "nova") H.toast("Enviada a Nova", "Nova se lo hará llegar; falta su sí", "check");
      else if (d.estado === "pending") H.toast("Solicitud enviada", "Te aviso cuando conteste", "check");
      else if (d.estado === "invited") H.toast("Aún no está en ReiNet", "Puedes invitarle a reclamar su agente", "check");
      return d;
    }
    function render() {
      const stack = $("#stack"), acts = $("#acts"); if (!stack) return;
      const i = at();
      if (i < 0) {
        stack.innerHTML = doneHtml();
        acts.className = "actions first-btns one";
        acts.innerHTML = `<button class="key primary block" type="button" data-back data-go="#/chat/${esc(pid)}">Volver al chat</button>`;
        stack.addEventListener("click", async (e) => {
          const inv = e.target.closest("[data-inv]"), m = e.target.closest("[data-msg]");
          if (inv) { try { await navigator.clipboard.writeText(inv.dataset.inv); H.toast("Invitación copiada", "Compártela por su canal", "check"); } catch { H.toast("No se pudo copiar"); } }
          if (m) { sessionStorage.setItem("reinet:chat-ask", `Prepárame un mensaje para ${m.dataset.msg}`); H.redirect(`#/chat/${pid}`); }
        });
        return;
      }
      const f = cards[i];
      const behind = cards.slice(i + 1, i + 3).map((_, k) => `<div class="card behind b${k + 1}" aria-hidden="true"></div>`).reverse().join("");
      stack.innerHTML = `${behind}<article class="card in" id="card"><span class="stamp yes" aria-hidden="true">Match</span><span class="stamp no" aria-hidden="true">Pasar</span>${cardOf(f, i)}</article>`;
      acts.className = "actions first-btns";
      acts.innerHTML = `<button class="key" type="button" id="pass">${lu("x", 18, 2)} Pasar</button><button class="key primary" type="button" id="primary">${lu("heart", 18)} Match</button>`;
      const el = $("#card");
      stack.querySelectorAll(".card.behind").forEach((b) => (b.style.height = `${el.offsetHeight}px`));
      let gone = false;
      const next = async (dir) => {
        if (gone) return; gone = true;
        el.classList.remove("in"); el.classList.add(dir === "right" ? "out-right" : "out-left"); H.vibrate(8);
        it.decision[f.persona] = dir === "right" ? await match(f) : "pass";
        save_();
        setTimeout(() => { if (el.isConnected || $("#stack")) render(); }, 220);
      };
      $("#pass").addEventListener("click", () => next("left"));
      $("#primary").addEventListener("click", () => next("right"));
      const yes = el.querySelector(".stamp.yes"), no = el.querySelector(".stamp.no");
      if (H.swipe) H.swipe(el, () => next("left"), () => next("right"), (dx) => { yes.style.opacity = String(Math.max(0, Math.min(1, dx / 90))); no.style.opacity = String(Math.max(0, Math.min(1, -dx / 90))); });
    }
    render();
  }


  // ---------- Settings › Herramientas: the real rows ----------
  // Replaces the mock Gmail row with the real connection and adds Telegram. `host` is #setTools.
  function settings(h, pid, host) {
    H = h;
    const { $, esc, lu } = H, CHECK = lu("check", 14, 2.6);
    ["gmail", "grokbot"].forEach((k) => { const mock = host.querySelector(`.set-tool[data-k="${k}"]`); if (mock) mock.closest(".set-row").remove(); });
    const wrap = document.createElement("div");
    wrap.className = "set-real";
    host.prepend(wrap);
    // Tools are tied to a real account: entering by name makes an anonymous one that lives only in this browser.
    const LOGIN_NOTE = "Para conectarlo, entra con tu cuenta de Google: así queda unido a ti en cualquier dispositivo.";
    // without a Google account the key still says «Conectar»; tapping it says why Google is needed and takes you there
    const needLogin = (name) => {
      const sh = H.sheet(`<h2 class="title">Conectar ${esc(name)}</h2><p class="sub">${LOGIN_NOTE}</p>
        <div class="actions-in col"><button class="key primary block" type="button" id="loginGo">Entrar con Google</button>
        <button class="key quiet ghost block" type="button" id="loginNo">Ahora no</button></div>`);
      $("#loginGo", sh).addEventListener("click", () => { H.closeSheet(); H.redirect("#/salir"); });
      $("#loginNo", sh).addEventListener("click", () => H.closeSheet());
    };
    const draw = async () => {
      const g = gmail();
      wrap.innerHTML = `
        <div class="set-row"><span class="set-logo"><img src="tools/gmail.png" alt="" width="22" height="22"></span>
          <span class="set-t"><b>Gmail</b><span>${g ? esc(g.email || "Conectado") : "Tu agente deja borradores en tu correo; los envías tú"}</span></span>
          <button class="key sm${g ? " on" : ""}" type="button" id="realGmail">${g ? `${CHECK} Conectado` : gmailWas() ? "Reconectar" : "Conectar"}</button></div>
        <div class="set-row"><span class="set-logo">${lu("send", 18)}</span>
          <span class="set-t"><b>Telegram</b><span id="realTgSub">Habla con tu agente desde Telegram</span></span>
          <button class="key sm" type="button" id="realTg" disabled>…</button></div>
        <div class="set-row"><span class="set-logo">${lu("sparkles", 18)}</span>
          <span class="set-t"><b>Asistente de IA</b><span id="realAiSub">Usa tu agente de ReiNet desde Grok Bot, Muse, Claude o ChatGPT</span></span>
          <button class="key sm" type="button" id="realAi" disabled>…</button></div>`;
      $("#realGmail", wrap).addEventListener("click", async () => { if (gmail()) disconnectGmail(); else await connectGmail(); if (wrap.isConnected) draw(); });
      const tg = $("#realTg", wrap), sub = $("#realTgSub", wrap);
      const paint = (s) => {
        if (!wrap.isConnected) return;
        tg.disabled = !s.available;
        tg.classList.toggle("on", !!s.linked);
        tg.innerHTML = !s.available ? "Pronto" : s.linked ? `${CHECK} Conectado` : "Conectar";
        sub.textContent = s.linked ? `Enlazado${s.username ? ` como @${s.username}` : ""}. Escribe al bot cuando quieras.` : "Habla con tu agente desde Telegram";
        tg.onclick = async () => {
          if (s.needs_login && !s.linked) return needLogin("Telegram");
          if (s.linked) { await api("/api/telegram-link", null, "DELETE"); return status(); }
          const r = await api("/api/telegram-link", { pid, perfil: perfilOf(pid) });
          const j = await r.json().catch(() => ({}));
          if (!r.ok || !j.url) return H.toast("No se pudo enlazar Telegram", j.error || "Inténtalo de nuevo");
          window.open(j.url, "_blank", "noopener");
          sub.textContent = "Pulsa «Iniciar» en Telegram y vuelve aquí.";
          let n = 0; const t = setInterval(async () => { if (!wrap.isConnected || ++n > 40) return clearInterval(t); const x = await status(true); if (x && x.linked) clearInterval(t); }, 3000);
        };
      };
      const status = async (quiet) => {
        try { const r = await api("/api/telegram-link", null, "GET"); const s = r.ok ? await r.json() : { available: false }; if (!quiet || s.linked) paint(s); return s; }
        catch { paint({ available: false }); return null; }
      };
      status();
      // Any AI assistant that speaks MCP (Grok Bot, Muse, Claude, ChatGPT): the person's own address of ReiNet's MCP server
      const ai = $("#realAi", wrap), aiSub = $("#realAiSub", wrap);
      const openAi = (url) => {
        const ask = `Añade el servidor MCP «ReiNet» (tipo Remote HTTPS) con esta dirección: ${url} y después usa ReiNet para decirme a quién debería escribir hoy y por qué.`;
        const sh = H.sheet(`
          <h2 class="title">Conecta ReiNet a tu IA</h2>
          <p class="sub">Tu asistente de IA podrá usar a tu agente de ReiNet: la sala, el dataset, los eventos y la búsqueda en vivo. Él prepara; tú envías.</p>
          <p class="note ai-logos"><img src="tools/grokbot.png" alt="" width="22" height="22"> <img src="tools/claude.png" alt="" width="22" height="22"> Grok Bot, Muse, Claude, ChatGPT</p>
          <div class="section mt-4"><h3 class="sec-t">Con cualquier asistente</h3>
            <p class="note">Añade un conector personalizado (tipo Remote HTTPS o MCP) y pega esta dirección. Si te pide una clave de API, es lo que va después de «k=».</p>
            <input class="field" id="aiUrl" readonly value="${esc(url)}" aria-label="Tu dirección de ReiNet">
            <button class="key sm mt-2" type="button" id="aiCopy">Copiar dirección</button></div>
          <a class="key block mt-4" href="grokbot://app/v1/prompt?text=${encodeURIComponent(ask)}">Abrir en Grok Bot</a>
          <p class="note">Se abre Grok Bot con el mensaje ya escrito: solo tienes que enviarlo.</p>
          <p class="note">Esta dirección es solo tuya: quien la tenga puede consultar ReiNet como tú. Si la compartes sin querer, desconecta y vuelve a conectar.</p>
          <button class="key quiet ghost block" type="button" id="aiOff">Desconectar</button>`);
        $("#aiCopy", sh).addEventListener("click", async () => { try { await navigator.clipboard.writeText(url); H.toast("Dirección copiada"); } catch { $("#aiUrl", sh).select(); } });
        $("#aiOff", sh).addEventListener("click", async () => { await api("/api/mcp-link", null, "DELETE"); H.closeSheet(); if (wrap.isConnected) aiStatus(); });
      };
      const aiPaint = (s) => {
        if (!wrap.isConnected) return;
        ai.disabled = !s.available;
        ai.classList.toggle("on", !!s.connected);
        ai.innerHTML = !s.available ? "Pronto" : s.connected ? `${CHECK} Conectado` : "Conectar";
        ai.onclick = async () => {
          if (s.needs_login && !s.connected) return needLogin("tu asistente de IA");
          const r = await api("/api/mcp-link", { pid, perfil: perfilOf(pid) });
          const j = await r.json().catch(() => ({}));
          if (!r.ok || !j.url) return H.toast("No se pudo conectar", j.error || "Inténtalo de nuevo");
          aiPaint({ available: true, connected: true });
          openAi(j.url);
        };
      };
      const aiStatus = async () => {
        try { const r = await api("/api/mcp-link", null, "GET"); aiPaint(r.ok ? await r.json() : { available: false }); } catch { aiPaint({ available: false }); }
      };
      aiStatus();
    };
    draw();
  }

  return { view, settings, finalists };
})();
