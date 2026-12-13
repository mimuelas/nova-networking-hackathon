// ReiNet · preferred channel, contact buttons and match with a double yes (window.ReiNetMatch).
// Loaded before app.js; app.js routes #/contacto/<pid> and #/solicitudes/<pid> here and passes its helpers (kit).
//
//   ReiNetMatch.ask({ pid, ref, nombre, url, motivo })  -> Promise<{ ok, usuario, estado, id, invitacion?, publico?, error? }>
//       what the finalists deck calls on a match: POST /api/requests (api/_requests.js)
//   ReiNetMatch.buttons(contacto, { nombre, asunto, texto })  -> HTML of the button that opens that channel
//   ReiNetMatch.pending()                                -> number of received requests still waiting (for the badge)
//
// Two different things: the channel others use to reach you (here, accounts.contact) and the tool your agent
// uses to tell you things (Configuración › Herramientas: Telegram...). ReiNet has no messaging of its own.
window.ReiNetMatch = (() => {
  const CANALES = [
    ["linkedin", "LinkedIn", "linkedin", "Tu perfil de LinkedIn", "https://www.linkedin.com/in/…", "url"],
    ["email", "Correo", "mail", "Te escriben a tu correo", "tu@correo.com", "email"],
    ["whatsapp", "WhatsApp", "message-circle", "Te escriben por WhatsApp", "+34 600 000 000", "tel"],
    ["telefono", "Teléfono", "phone", "Te llaman", "+34 600 000 000", "tel"],
  ];
  const NAME = Object.fromEntries(CANALES.map((c) => [c[0], c[1]]));
  const DB = () => window.ReiNetDB;
  let cache = null; // last { enviadas, recibidas }

  async function api(method, body) {
    const t = await DB().token();
    const r = await fetch("/api/requests", {
      method, headers: { "Content-Type": "application/json", ...(t ? { Authorization: `Bearer ${t}` } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const j = await r.json().catch(() => ({ ok: false, error: "Respuesta no válida del servidor." }));
    if (!r.ok && j.ok !== false) j.ok = false;
    return j;
  }

  // ---------- contact buttons ----------
  const digits = (v) => String(v || "").replace(/[^\d+]/g, "").replace(/^00/, "+");
  function href(c, o = {}) {
    const text = o.texto || "";
    if (c.canal === "email") return `mailto:${encodeURIComponent(c.valor)}?subject=${encodeURIComponent(o.asunto || "Hola desde ReiNet")}&body=${encodeURIComponent(text)}`;
    if (c.canal === "whatsapp") return `https://wa.me/${digits(c.valor).replace("+", "")}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
    if (c.canal === "telefono") return `tel:${digits(c.valor)}`;
    return /^https?:\/\//.test(c.valor) ? c.valor : `https://${c.valor.replace(/^\/+/, "")}`;
  }
  function buttons(c, o = {}) {
    if (!c || !c.valor) return "";
    const esc = window.ReiNetMatch._esc || ((s) => String(s));
    const ic = (CANALES.find((x) => x[0] === c.canal) || [])[2] || "send";
    const verb = { email: "Escribir un correo", whatsapp: "Escribir por WhatsApp", telefono: "Llamar", linkedin: "Abrir su LinkedIn" }[c.canal] || "Contactar";
    const ext = c.canal === "linkedin" || c.canal === "whatsapp";
    // LinkedIn does not take a prefilled text: the text is copied so it can be pasted there.
    return `<a class="key primary block mt-contact" href="${esc(href(c, o))}"${ext ? ' target="_blank" rel="noopener"' : ""}${c.canal === "linkedin" && o.texto ? ` data-copy="${esc(o.texto)}"` : ""}>${window.ReiNetMatch._lu ? window.ReiNetMatch._lu(ic, 18) : ""} ${esc(verb)}</a>
      <p class="mt-note">${esc(NAME[c.canal] || c.canal)} · ${esc(c.valor)}${c.publico ? " · dato público, no lo ha elegido como canal" : ""}${c.canal === "linkedin" && o.texto ? " · el texto se copia al pulsar, para pegarlo allí" : ""}</p>`;
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-copy]");
    if (a && navigator.clipboard) navigator.clipboard.writeText(a.dataset.copy).catch(() => {});
  });

  const nameOf = (pid) => { const f = window.REINET && window.REINET.feeds && window.REINET.feeds[pid]; return f && f.quien ? f.quien.nombre : ""; };
  // ---------- ask (the finalists deck calls this on a match) ----------
  async function ask(o = {}) {
    const me = (JSON.parse(localStorage.getItem("reinet:sesion") || "null") || {});
    const r = await api("POST", {
      from_pid: o.pid || me.pid || "", from_name: o.de || nameOf(o.pid || me.pid) || me.name || "",
      to_ref: o.ref || o.url || o.nombre, to_name: o.nombre, to_url: o.url || "", motivo: o.motivo || "",
      ...(o.nova ? { nova: o.nova, nova_url: o.nova_url || "" } : {}),
    }).catch(() => ({ ok: false, error: "No he podido enviar la solicitud. Prueba otra vez." }));
    cache = null;
    return r;
  }

  async function load() { const r = await api("GET"); if (r.ok) cache = r; return r; }
  const pending = () => (cache ? cache.recibidas.filter((r) => r.estado === "pending").length : 0);

  // ---------- #/contacto/<pid>: how you want to be contacted ----------
  // Onboarding (step 4 of 4): the four channels as 2×2 tiles with the round check; the field only shows when the
  // picked channel still lacks a value (LinkedIn and email usually come from earlier steps, so there is nothing to type).
  // From Configuración the field is always there, to change the value.
  const valid = (canal, v) => {
    v = String(v || "").trim();
    if (canal === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    if (canal === "linkedin") return /linkedin\.com\/(in|company)\//i.test(v);
    return digits(v).replace("+", "").length >= 8;
  };
  // LinkedIn shows only "/handle" (the part after /in/ or /company/), so it fits the tile
  const short = (canal, v) => {
    if (canal !== "linkedin") return String(v);
    const m = String(v).match(/linkedin\.com\/(?:in|company)\/([^/?#]+)/i);
    return m ? `/${decodeURIComponent(m[1])}` : String(v);
  };

  function viewContact(k, pid, after) {
    const { $, $$, esc, lu, mount } = k;
    window.ReiNetMatch._esc = esc; window.ReiNetMatch._lu = lu;
    const acc = DB().account() || {};
    const f = k.feedOf(pid) || {}, q = f.quien || {};
    const saved = acc.contact || {};
    let canal = saved.canal || "linkedin";
    const guess = { linkedin: q.linkedin || (q.redes && q.redes.linkedin) || "", email: acc.email || "" };
    const vals = { ...guess, ...(saved.canal ? { [saved.canal]: saved.valor } : {}) };
    const known = Object.fromEntries(CANALES.map(([c]) => [c, valid(c, vals[c])]));
    const back = after ? `#/como/${esc(pid)}` : `#/ajustes/${esc(pid)}`;
    const check = lu("check", 14, 2.6);
    const top = after && k.onbTop ? k.onbTop(back, 4)
      : `<div class="top flush"><button class="back" type="button" data-go="${back}" aria-label="Volver">${k.icon ? k.icon.back : lu("chevron-left", 22)}</button></div>`;
    mount(`
      <section class="view onb">
        ${top}
        <h1 class="title">¿Por dónde quieres que te escriban?</h1>
        <p class="sub">Solo lo verá quien acepte hablar contigo: primero dicen que sí los dos.</p>
        <div class="picks tiles" id="canales" role="group" aria-label="Canal">${CANALES.map(([c, t, ic, d]) => `
          <button class="pick" type="button" data-k="${c}" aria-pressed="${c === canal}">
            <span class="pick-ic">${lu(ic, 22, 1.5)}</span><span class="pick-c" aria-hidden="true">${check}</span>
            <span class="pick-t">${esc(t)}</span><span class="pick-d${known[c] ? " mt-val" : ""}">${esc(known[c] ? short(c, vals[c]) : d)}</span>
          </button>`).join("")}</div>
        <input class="field mt-field" id="valor" autocomplete="off">
        <div class="actions one onb-act">
          <button class="key primary block" type="button" id="save">${after ? "Seguir" : "Guardar"}</button>
          ${after ? `<button class="key quiet block" type="button" id="skipContact">Ahora no</button>` : ""}
        </div>
      </section>`, "connect");
    const input = $("#valor"), save = $("#save");
    const paint = () => {
      const c = CANALES.find((x) => x[0] === canal);
      input.type = c[5]; input.placeholder = c[4]; input.value = vals[canal] || "";
      input.setAttribute("aria-label", c[3]);
      input.hidden = !!after && known[canal];
      $$("#canales .pick").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.k === canal)));
      upd();
    };
    const upd = () => { save.disabled = !valid(canal, input.value); };
    $$("#canales .pick").forEach((b) => b.addEventListener("click", () => {
      vals[canal] = input.value; canal = b.dataset.k; paint();
      if (!input.hidden) input.focus();
    }));
    input.addEventListener("input", () => { vals[canal] = input.value; upd(); });
    const next = () => (after ? after() : k.redirect(`#/ajustes/${pid}`));
    save.addEventListener("click", async () => {
      const contact = { canal, valor: input.value.trim() };
      save.disabled = true;
      const a = DB().account(), sb = DB().client;
      const { error } = a && sb ? await sb.from("accounts").update({ contact }).eq("id", a.id) : { error: true };
      if (error) { save.disabled = false; return k.toast("No se ha guardado", "Prueba otra vez en un momento.", "alert-triangle"); }
      a.contact = contact;
      // in onboarding the loader comes next, so no toast on top of it; from Configuración it confirms the change
      if (!after) k.toast("Canal guardado", `${NAME[canal]} · solo tras un doble sí`, "check");
      next();
    });
    const skip = $("#skipContact"); if (skip) skip.addEventListener("click", next);
    paint();
  }

  // ---------- #/solicitudes/<pid> ----------
  const when = (iso) => { try { return new Date(iso).toLocaleString("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); } catch { return ""; } };
  const STATE = { pending: "Esperando respuesta", accepted: "Doble sí", declined: "Ahora no", invited: "Aún no está en ReiNet" };

  // After the double yes: an optional agreed time (the other side confirms, either can cancel with one tap)
  // and "was it useful?". My answer is mine: the other side never sees it (api/_requests.js).
  const UTIL = { si: "Sí, me sirvió", no: "No me sirvió", plantado: "No se presentó" };
  function follow(k, r, first) {
    const { esc } = k, id = esc(r.id), c = r.cita;
    const future = c && new Date(c.cuando).getTime() > Date.now();
    let meet;
    if (!c && r.util) meet = ""; // already talked and answered: no time left to agree
    else if (!c) meet = `<label class="mt-label" for="w-${id}">¿Ya tenéis hora? Os lo confirmo a los dos el día antes.</label>
      <div class="mt-two"><input class="field" id="w-${id}" type="datetime-local"><button class="key" type="button" data-act="cita" data-id="${id}">Proponer hora</button></div>`;
    else if (!future) meet = `<p class="mt-note">Quedasteis el ${esc(when(c.cuando))}.</p>`;
    else if (c.confirmada) meet = `<p class="mt-note"><b>Habláis el ${esc(when(c.cuando))}.</b> Confirmado por los dos.</p>
      <button class="key block mt-gap" type="button" data-act="cancelar" data-id="${id}">No puedo ir</button>`;
    else if (c.mia) meet = `<p class="mt-note">Propusiste el ${esc(when(c.cuando))}. Falta que ${esc(first)} confirme.</p>
      <button class="key block mt-gap" type="button" data-act="cancelar" data-id="${id}">Cancelar la hora</button>`;
    else meet = `<p class="mt-note"><b>${esc(first)} propone el ${esc(when(c.cuando))}.</b></p>
      <div class="mt-two"><button class="key primary" type="button" data-act="confirmar" data-id="${id}">Confirmo</button><button class="key" type="button" data-act="cancelar" data-id="${id}">No puedo</button></div>`;
    const util = future ? "" : r.util
      ? `<p class="mt-note">Dijiste: ${esc(UTIL[r.util] || r.util)}. ${esc(first)} no ve tu respuesta.</p>`
      : `<p class="mt-label">Cuando hayáis hablado: ¿te sirvió?</p>
        <div class="mt-three">${Object.keys(UTIL).map((u) => `<button class="key" type="button" data-act="util" data-v="${u}" data-id="${id}">${{ si: "Sí", no: "No", plantado: "No se presentó" }[u]}</button>`).join("")}</div>`;
    return `<div class="mt-follow">${meet}${util}</div>`;
  }

  function row(k, pid, r) {
    const { esc } = k, o = r.otro || {};
    const first = (o.nombre || "").split(" ")[0];
    const texto = `Hola, ${first}. Nuestros agentes de ReiNet nos han puesto en contacto${r.motivo ? `: ${r.motivo}` : "."} ¿Hablamos?`;
    let body = "";
    if (r.estado === "accepted") body = (r.contacto ? buttons(r.contacto, { asunto: "Hola desde ReiNet", texto: r.enviada ? texto : `Hola, ${first}. He aceptado en ReiNet: hablamos cuando quieras.` }) : `<p class="mt-note">Ha dicho que sí, pero aún no ha elegido canal. Te aviso cuando lo haga.</p>`) + follow(k, r, first);
    else if (r.estado === "pending" && !r.enviada) body = `<div class="mt-two"><button class="key primary" type="button" data-ans="si" data-id="${esc(r.id)}">Acepto</button><button class="key" type="button" data-ans="no" data-id="${esc(r.id)}">Ahora no</button></div><p class="mt-note">Si aceptas, os pasamos vuestros canales y habláis vosotros.</p>`;
    else if (r.estado === "pending") body = `<p class="mt-note">Su agente se lo ha pasado. Te aviso en cuanto conteste.</p>${r.recordada
      ? `<p class="mt-note">Se lo recordaste el ${esc(when(r.recordada))}. No se insiste más.</p>`
      : `<button class="key block mt-gap" type="button" data-act="recordar" data-id="${esc(r.id)}">Recordárselo una vez</button>`}`;
    else if (r.estado === "invited") body = `${r.publico && r.publico.url ? buttons({ canal: "linkedin", valor: r.publico.url, publico: true }) : ""}<p class="mt-note">Aún no está en ReiNet: lo de arriba es lo que tiene público. Puedes invitarle a reclamar su agente.</p><button class="key block" type="button" data-invite="${esc(r.invitacion || "")}" data-name="${esc(first)}">Invitar a ${esc(first)}</button>`;
    else body = `<p class="mt-note">Nadie queda mal. Tu agente sigue buscando.</p>`;
    return `<article class="mt-card" data-state="${esc(r.estado)}">
      <header><b>${esc(o.nombre || "Alguien")}</b><span class="mt-state">${esc(STATE[r.estado] || r.estado)}</span></header>
      <p class="mt-why">${r.enviada ? "La pediste tú" : "Quiere hablar contigo"}${r.motivo ? ` · ${esc(r.motivo)}` : ""}</p>
      <p class="mt-when">${esc(when(r.respondida || r.creada))}</p>
      ${body}
    </article>`;
  }

  async function viewRequests(k, pid) {
    const { $, esc, lu, mount } = k;
    window.ReiNetMatch._esc = esc; window.ReiNetMatch._lu = lu;
    const back = `#/inicio/${esc(pid)}`;
    const shell = (inner) => mount(`
      <section class="view onb settings">
        <div class="top flush"><button class="back" type="button" data-go="${back}" aria-label="Volver">${k.icon ? k.icon.back : lu("chevron-left", 22)}</button></div>
        <h1 class="title">Solicitudes</h1>
        <p class="sub">Primero dicen que sí los dos; después habláis por vuestro canal. ReiNet no envía nada por ti.</p>
        <div id="mtList">${inner}</div>
      </section>`, "connect");
    shell(`<p class="mt-note">Cargando…</p>`);
    const r = await load();
    if (!location.hash.startsWith("#/solicitudes")) return;
    if (!r.ok) return shell(`<p class="mt-note">${esc(r.error || "No he podido cargar tus solicitudes.")}</p>`);
    const acc = DB().account() || {};
    const noCanal = !(acc.contact && acc.contact.canal);
    const sec = (t, list, empty) => `<section class="set-sec"><h2 class="sec-t">${t} (${list.length})</h2>${list.length ? list.map((x) => row(k, pid, x)).join("") : `<p class="mt-note">${empty}</p>`}</section>`;
    shell(`${noCanal ? `<button class="set-row link mt-warn" type="button" data-go="#/contacto/${esc(pid)}"><span class="set-t"><b>Elige por dónde te escriben</b><span>Sin canal, quien acepte no sabrá cómo contactarte</span></span>${lu("chevron-right", 18)}</button>` : ""}
      ${sec("RECIBIDAS", r.recibidas, "Nadie te ha pedido hablar todavía. Te aviso por tu herramienta cuando pase.")}
      ${sec("ENVIADAS", r.enviadas, "Cuando hagas match con un finalista, aparecerá aquí.")}`);
    $("#mtList").addEventListener("click", async (e) => {
      const ans = e.target.closest("[data-ans]");
      if (ans) {
        ans.disabled = true;
        const res = await api("PATCH", { id: ans.dataset.id, respuesta: ans.dataset.ans });
        if (!res.ok) { ans.disabled = false; return k.toast("No se ha guardado", res.error || "", "alert-triangle"); }
        k.toast(res.estado === "accepted" ? "Doble sí" : "Respondido", res.estado === "accepted" ? "Ya tenéis vuestros canales" : "No le llega nada más", "check");
        return viewRequests(k, pid);
      }
      const act = e.target.closest("[data-act]");
      if (act) {
        const id = act.dataset.id, a = act.dataset.act;
        let body;
        if (a === "recordar") body = { id, recordar: true };
        else if (a === "confirmar") body = { id, confirmar: true };
        else if (a === "cancelar") body = { id, confirmar: false };
        else if (a === "util") body = { id, util: act.dataset.v };
        else {
          const v = (document.getElementById(`w-${id}`) || {}).value, t = v ? new Date(v) : null;
          if (!t || Number.isNaN(t.getTime()) || t.getTime() < Date.now()) return k.toast("Pon día y hora", "Tiene que ser a partir de ahora.", "alert-triangle");
          body = { id, cita: t.toISOString() };
        }
        act.disabled = true;
        const res = await api("PATCH", body);
        if (!res.ok) { act.disabled = false; return k.toast("No se ha guardado", res.error || "", "alert-triangle"); }
        const done = {
          recordar: res.avisado ? ["Recordado", "Una sola vez. No se insiste más."] : ["Sin avisos conectados", "Lo verá cuando entre en ReiNet."],
          cita: ["Hora propuesta", res.avisado ? "Le he avisado para que confirme." : "La verá cuando entre en ReiNet."],
          confirmar: ["Confirmado", "Os aviso a los dos el día antes."],
          cancelar: ["Hora cancelada", "Se lo he dicho. Nadie queda mal."],
          util: ["Anotado", "Tu respuesta no se la enseño."],
        }[a];
        k.toast(done[0], done[1], "check");
        return viewRequests(k, pid);
      }
      const inv = e.target.closest("[data-invite]");
      if (inv) {
        const text = `${inv.dataset.name}, en ReiNet tu agente ya tiene una solicitud para hablar contigo. Entra y reclámalo: ${inv.dataset.invite}`;
        if (navigator.share) navigator.share({ text }).catch(() => {});
        else if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => k.toast("Invitación copiada", "Pégala por donde le escribas", "check"));
      }
    });
  }

  // Badge on the inbox icon of the top bar: received requests still waiting. Refreshed at most every 30 s.
  let lastLoad = 0;
  function badge() {
    const paint = () => document.querySelectorAll('[data-go^="#/solicitudes/"]').forEach((b) => {
      let n = b.querySelector(".mt-badge"); const c = pending();
      if (!c) { if (n) n.remove(); return; }
      if (!n) { n = document.createElement("span"); n.className = "mt-badge"; b.style.position = "relative"; b.appendChild(n); }
      n.textContent = String(c);
    });
    paint();
    if (Date.now() - lastLoad > 30000 && DB() && DB().account()) { lastLoad = Date.now(); load().then(paint, () => {}); }
  }
  window.addEventListener("hashchange", () => setTimeout(badge, 300));
  setTimeout(badge, 1500);

  return { ask, buttons, pending, load, viewContact, viewRequests, href };
})();
