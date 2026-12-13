// Match with a double yes. A person's agent asks another person for a conversation; if that person is on
// ReiNet, their agent tells them (Telegram, with "Acepto / Ahora no") and, when they accept, each side gets
// the other's preferred channel. Nobody's channel is shown before both said yes. If the person is not on
// ReiNet yet, the requester gets what is public about them and a link to invite them to claim their agent.
// Used by api/requests.js (the app) and api/telegram.js (the buttons). Not a route.
import { APP_URL, accountOf, db, notify } from "./_notify.js";

const CANALES = ["linkedin", "email", "telefono", "whatsapp"];
const clean = (s, n = 300) => String(s || "").replace(/\s+/g, " ").trim().slice(0, n);
const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const slug = (s) => norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
const q = (v) => `"${String(v).replace(/"/g, "")}"`; // a value inside a PostgREST in.(...) list
const first = (n) => clean(n).split(" ")[0] || "";

// Same id the app gives someone who entered by looking themselves up (reinet/motor/vivo.py, pid_de).
function liveId(url) {
  const m = String(url || "").match(/linkedin\.com\/in\/([^/?#]+)/i);
  if (!m) return "";
  try { return "V-" + slug(decodeURIComponent(m[1])); } catch { return "V-" + slug(m[1]); }
}

// The same person can have several accounts (entering by name makes an anonymous one per browser): the one
// with Telegram linked wins, so the notice reaches them; otherwise the one used last.
async function pick(rows) {
  if (!rows || !rows.length) return null;
  if (rows.length > 1) {
    const tg = await db(`agent_state?key=eq.telegram&user_id=in.(${rows.map((r) => q(r.id)).join(",")})&select=user_id&limit=1`);
    if (tg && tg[0]) return tg[0].user_id;
  }
  return rows[0].id;
}

// The account behind a person of the app, or null when they have not entered ReiNet.
async function findAccount(ref, url) {
  const refs = [...new Set([ref, liveId(url), liveId(ref)].filter(Boolean))];
  if (!refs.length) return null;
  const direct = await pick(await db(`accounts?app_pid=in.(${refs.map(q).join(",")})&select=id&order=last_seen_at.desc&limit=10`));
  if (direct) return direct;
  const ors = refs.flatMap((r) => [`id.eq.${q(r)}`, `aliases.cs.{${q(r)}}`]);
  const link = String(url || "").match(/^https?:\/\/[^\s]+linkedin\.com\/in\/[^/?#\s]+/i);
  if (link) ors.push(`linkedin_url.ilike.${q(link[0].replace(/\/$/, "") + "*")}`);
  const people = await db(`people?or=(${ors.join(",")})&select=id&limit=5`);
  if (!people || !people.length) return null;
  return pick(await db(`accounts?person_id=in.(${people.map((p) => q(p.id)).join(",")})&select=id&order=last_seen_at.desc&limit=10`));
}

// The channel a person chose; without one, their public LinkedIn, said as such.
async function contactOf(acc) {
  if (!acc) return null;
  const c = acc.contact || {};
  if (CANALES.includes(c.canal) && clean(c.valor)) return { canal: c.canal, valor: clean(c.valor, 200), publico: false };
  if (!acc.person_id) return null;
  const p = await db(`people?id=eq.${encodeURIComponent(acc.person_id)}&select=linkedin_url`);
  return p && p[0] && p[0].linkedin_url ? { canal: "linkedin", valor: p[0].linkedin_url, publico: true } : null;
}

const invite = (name) => `${APP_URL}#/vivo/${encodeURIComponent(clean(name, 80))}`;
const view = (r, me, contacto, util) => ({
  id: r.id, estado: r.status, creada: r.created_at, respondida: r.answered_at, motivo: r.motivo,
  enviada: r.from_user === me,
  recordada: r.reminded_at || null,
  cita: r.meet_at ? { cuando: r.meet_at, mia: r.meet_by === me, confirmada: !!r.meet_ok } : null,
  util: util || null, // my own answer to "was it useful?"; the other side's is never sent
  otro: r.from_user === me
    ? { nombre: r.to_name, ref: r.to_ref, url: r.to_url || "", usuario: !!r.to_user }
    : { nombre: r.from_name, ref: r.from_pid, url: "", usuario: true },
  contacto: contacto || null,
  ...(r.status === "invited" ? { invitacion: invite(r.to_name), publico: { url: r.to_url || "", aviso: "Dato público · aún no está en ReiNet" } } : {}),
});

const askButtons = (id) => [{ text: "Acepto", callback_data: `req:${id}:y` }, { text: "Ahora no", callback_data: `req:${id}:n` }];

export async function createRequest(userId, body) {
  const b = body || {};
  const to_ref = clean(b.to_ref, 200), to_name = clean(b.to_name, 120), to_url = clean(b.to_url, 300) || null;
  if (!to_ref || !to_name) return { ok: false, error: "Falta a quién (to_ref y to_name)." };
  const me = await accountOf(userId);
  const from_pid = clean(b.from_pid, 200) || (me && me.app_pid) || "";
  const from_name = clean(b.from_name, 120) || (me && me.name) || "Alguien";
  const motivo = clean(b.motivo, 600);
  const to_user = await findAccount(to_ref, to_url);
  if (to_user === userId) return { ok: false, error: "Esa persona eres tú." };
  // The same pair with a request still open: no duplicate, the open one comes back.
  const open = await db(`requests?from_user=eq.${userId}&to_ref=eq.${encodeURIComponent(to_ref)}&status=in.(pending,invited)&select=*&limit=1`);
  if (open && open[0]) return { ok: true, usuario: !!open[0].to_user, repetida: true, ...view(open[0], userId) };
  const [row] = await db("requests?select=*", {
    method: "POST", headers: { Prefer: "return=representation" },
    body: JSON.stringify({ from_user: userId, from_pid, from_name, to_user, to_ref, to_name, to_url, motivo, status: to_user ? "pending" : "invited" }),
  });
  let avisado = false;
  if (to_user) {
    const text = `${from_name} quiere hablar contigo${motivo ? `.\n\nPor esto: ${motivo}` : "."}\n\n¿Aceptas? Si dices que sí, os paso vuestros canales de contacto y habláis vosotros. Si no, no le llega nada más que «ahora no».`;
    avisado = await notify(to_user, text, "solicitudes/{pid}", askButtons(row.id)).catch((e) => { console.error("notify:", e); return false; });
  }
  return { ok: true, usuario: !!to_user, avisado, ...view(row, userId) };
}

// yes = true accepts, false is "ahora no". Only the person who received it can answer.
export async function answerRequest(userId, id, yes) {
  if (!/^[0-9a-f-]{36}$/i.test(String(id || ""))) return { ok: false, error: "Solicitud no válida." };
  const rows = await db(`requests?id=eq.${id}&select=*`);
  const r = rows && rows[0];
  if (!r || r.to_user !== userId) return { ok: false, error: "Esa solicitud no es para ti." };
  if (r.status !== "pending") return { ok: true, ya: true, ...(await withContact(r, userId)) };
  const [done] = await db(`requests?id=eq.${id}&status=eq.pending&select=*`, {
    method: "PATCH", headers: { Prefer: "return=representation" },
    body: JSON.stringify({ status: yes ? "accepted" : "declined", answered_at: new Date().toISOString() }),
  });
  const final = done || r;
  const who = first(final.to_name) || "La persona";
  const text = yes
    ? `${who} ha aceptado hablar contigo. En ReiNet tienes el botón directo a su canal preferido: escribes tú.`
    : `${who} no puede ahora. Nadie queda mal; tu agente sigue buscando.`;
  await notify(final.from_user, text, "solicitudes/{pid}").catch((e) => console.error("notify:", e));
  return { ok: true, ...(await withContact(final, userId)) };
}

async function withContact(r, me, util) {
  if (r.status !== "accepted") return view(r, me);
  const other = await accountOf(r.from_user === me ? r.to_user : r.from_user);
  return view(r, me, await contactOf(other), util === undefined ? await myAnswer(r.id, me) : util);
}

export async function listRequests(userId) {
  const rows = await db(`requests?or=(from_user.eq.${userId},to_user.eq.${userId})&select=*&order=created_at.desc&limit=60`) || [];
  // My answers in one read. Before the follow-up migration the table does not exist: the list still loads.
  const answers = await db(`request_feedback?user_id=eq.${userId}&select=request_id,answer&limit=200`).catch(() => []) || [];
  const by = Object.fromEntries(answers.map((f) => [f.request_id, f.answer]));
  const all = await Promise.all(rows.map((r) => withContact(r, userId, by[r.id] || null)));
  return { enviadas: all.filter((r) => r.enviada), recibidas: all.filter((r) => !r.enviada) };
}

// ---------- after the request: one reminder, an agreed time, "was it useful?" ----------
// Everything here goes only to people who are on ReiNet, through the tool they linked themselves.
const UUID = /^[0-9a-f-]{36}$/i;
const ANSWERS = ["si", "no", "plantado"];
const NEEDS_MIGRATION = "Falta aplicar la migración de seguimiento (supabase/migrations/20261213120000_followup.sql).";
const day = (iso) => new Date(iso).toLocaleString("es-ES", { timeZone: "Europe/Madrid", weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
const meetButtons = (id) => [{ text: "Confirmo", callback_data: `cita:${id}:y` }, { text: "No puedo", callback_data: `cita:${id}:n` }];
const usefulButtons = (id) => [{ text: "Sí", callback_data: `fb:${id}:y` }, { text: "No", callback_data: `fb:${id}:n` }, { text: "No se presentó", callback_data: `fb:${id}:p` }];
const say = (to, text, buttons) => notify(to, text, "solicitudes/{pid}", buttons).catch((e) => { console.error("notify:", e); return false; });

async function myAnswer(id, me) {
  const f = await db(`request_feedback?request_id=eq.${id}&user_id=eq.${me}&select=answer`).catch(() => null);
  return f && f[0] ? f[0].answer : null;
}

// The request, if this person is one of its two sides. `names` are how each one calls the other.
async function party(userId, id) {
  if (!UUID.test(String(id || ""))) return { error: "Solicitud no válida." };
  const rows = await db(`requests?id=eq.${id}&select=*`);
  const r = rows && rows[0];
  if (!r || (r.from_user !== userId && r.to_user !== userId)) return { error: "Esa solicitud no es tuya." };
  const sender = r.from_user === userId;
  return { r, sender, other: sender ? r.to_user : r.from_user, me: first(sender ? r.from_name : r.to_name) || "La otra persona", them: first(sender ? r.to_name : r.from_name) || "la otra persona" };
}

async function patch(id, body, filter = "") {
  try {
    const out = await db(`requests?id=eq.${id}${filter}&select=*`, { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify(body) });
    return { row: out && out[0] };
  } catch (e) {
    if (/PGRST204|42703/.test(String(e.message))) return { error: NEEDS_MIGRATION };
    throw e;
  }
}

// One reminder, once, to someone who has not answered. Only whoever asked can send it.
export async function remindRequest(userId, id) {
  const m = await party(userId, id);
  if (m.error) return { ok: false, error: m.error };
  const { r } = m;
  if (!m.sender) return { ok: false, error: "Solo puede recordarlo quien la pidió." };
  if (r.status !== "pending") return { ok: false, error: "Esa solicitud ya no está esperando respuesta." };
  if (r.reminded_at) return { ok: false, error: "Ya se lo recordaste una vez. No se insiste más." };
  const sent = await say(r.to_user, `${first(r.from_name) || "Alguien"} sigue esperando tu respuesta${r.motivo ? `.\n\nPor esto: ${r.motivo}` : "."}\n\nEs el único recordatorio: si no contestas, no te llega nada más.`, askButtons(r.id));
  if (!sent) return { ok: true, avisado: false, ...view(r, userId) };
  const p = await patch(id, { reminded_at: new Date().toISOString() }, "&status=eq.pending");
  if (p.error) return { ok: false, error: p.error };
  return { ok: true, avisado: true, ...view(p.row || r, userId) };
}

// Either side proposes a time once both said yes. The other side confirms or says they cannot.
export async function proposeMeeting(userId, id, when) {
  const m = await party(userId, id);
  if (m.error) return { ok: false, error: m.error };
  if (m.r.status !== "accepted") return { ok: false, error: "Primero tenéis que haber dicho que sí los dos." };
  const t = new Date(when || "").getTime();
  if (!Number.isFinite(t) || t < Date.now() || t > Date.now() + 366 * 864e5) return { ok: false, error: "Pon un día y una hora a partir de ahora." };
  const p = await patch(id, { meet_at: new Date(t).toISOString(), meet_by: userId, meet_ok: false, nudged_at: null, asked_at: null });
  if (p.error || !p.row) return { ok: false, error: p.error || "No se ha guardado la hora." };
  const avisado = await say(m.other, `${m.me} propone hablar el ${day(p.row.meet_at)}. ¿Te va bien?`, meetButtons(id));
  return { ok: true, avisado, dicho: `Propuesto: ${day(p.row.meet_at)}.`, ...(await withContact(p.row, userId)) };
}

// yes confirms the proposed time (only the side that did not propose it needs to); no cancels it for both,
// with no explanation asked: cancelling has to be easier than not showing up.
export async function confirmMeeting(userId, id, yes) {
  const m = await party(userId, id);
  if (m.error) return { ok: false, error: m.error };
  const { r } = m;
  if (!r.meet_at) return { ok: false, error: "No hay ninguna hora propuesta." };
  const cuando = day(r.meet_at);
  if (!yes) {
    const p = await patch(id, { meet_at: null, meet_by: null, meet_ok: false, nudged_at: null });
    if (p.error) return { ok: false, error: p.error };
    await say(m.other, `${m.me} no puede el ${cuando}. Nadie queda mal: proponed otra hora desde ReiNet.`);
    return { ok: true, dicho: `Hecho: le he dicho a ${m.them} que no puedes el ${cuando}.`, ...(await withContact(p.row || r, userId)) };
  }
  if (r.meet_ok || r.meet_by === userId) return { ok: true, dicho: `Anotado: sigue en pie el ${cuando}.`, ...(await withContact(r, userId)) };
  const p = await patch(id, { meet_ok: true });
  if (p.error) return { ok: false, error: p.error };
  await say(m.other, `${m.me} ha confirmado: habláis el ${cuando}.`);
  return { ok: true, dicho: `Confirmado: hablas con ${m.them} el ${cuando}.`, ...(await withContact(p.row || r, userId)) };
}

// "Was it useful?": si | no | plantado (the other did not show up). Each side answers for themselves and
// never sees the other's answer. The first one to answer makes the agent ask the other, once.
export async function answerUseful(userId, id, answer) {
  const m = await party(userId, id);
  if (m.error) return { ok: false, error: m.error };
  const { r } = m;
  if (r.status !== "accepted") return { ok: false, error: "Solo se pregunta cuando los dos habéis dicho que sí." };
  if (!ANSWERS.includes(answer)) return { ok: false, error: "Respuesta no válida." };
  try {
    await db("request_feedback?on_conflict=request_id,user_id", {
      method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({ request_id: id, user_id: userId, answer }),
    });
  } catch (e) {
    if (/PGRST205|42P01|db_404/.test(String(e.message))) return { ok: false, error: NEEDS_MIGRATION };
    throw e;
  }
  if (!r.asked_at) {
    const theirs = await db(`request_feedback?request_id=eq.${id}&user_id=eq.${m.other}&select=answer`);
    if (!(theirs && theirs[0])) await say(m.other, `¿Te sirvió hablar con ${m.me}? Un toque y listo. Tu respuesta no se la enseño.`, usefulButtons(id));
    await patch(id, { asked_at: new Date().toISOString() });
  }
  return { ok: true, dicho: "Anotado, gracias. Tu respuesta no se la enseño a la otra persona.", ...(await withContact(r, userId, answer)) };
}

// Once a day (Vercel cron -> GET /api/requests?tick=1): confirm with both sides the conversations of the next
// 36 hours, and ask both "was it useful?" about the ones that already happened. Each notice goes out once.
export async function tick(now = Date.now()) {
  const iso = (ms) => encodeURIComponent(new Date(ms).toISOString());
  const names = (r) => [[r.from_user, first(r.to_name) || "la otra persona"], [r.to_user, first(r.from_name) || "la otra persona"]];
  let confirmadas = 0, preguntadas = 0;
  const soon = await db(`requests?status=eq.accepted&nudged_at=is.null&meet_at=gte.${iso(now)}&meet_at=lte.${iso(now + 36 * 36e5)}&select=*&limit=200`) || [];
  for (const r of soon) {
    for (const [user, name] of names(r)) await say(user, `Recordatorio: hablas con ${name} el ${day(r.meet_at)}. ¿Sigue en pie? Si no puedes, dilo ahora y se lo paso.`, meetButtons(r.id));
    await patch(r.id, { nudged_at: new Date(now).toISOString() });
    confirmadas++;
  }
  const past = await db(`requests?status=eq.accepted&asked_at=is.null&meet_at=lte.${iso(now - 36e5)}&select=*&limit=200`) || [];
  for (const r of past) {
    for (const [user, name] of names(r)) await say(user, `¿Te sirvió hablar con ${name}? Un toque y listo. Tu respuesta no se la enseño.`, usefulButtons(r.id));
    await patch(r.id, { asked_at: new Date(now).toISOString() });
    preguntadas++;
  }
  return { ok: true, confirmadas, preguntadas };
}
