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
const view = (r, me, contacto) => ({
  id: r.id, estado: r.status, creada: r.created_at, respondida: r.answered_at, motivo: r.motivo,
  enviada: r.from_user === me,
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

async function withContact(r, me) {
  if (r.status !== "accepted") return view(r, me);
  const other = await accountOf(r.from_user === me ? r.to_user : r.from_user);
  return view(r, me, await contactOf(other));
}

export async function listRequests(userId) {
  const rows = await db(`requests?or=(from_user.eq.${userId},to_user.eq.${userId})&select=*&order=created_at.desc&limit=60`) || [];
  const all = await Promise.all(rows.map((r) => withContact(r, userId)));
  return { enviadas: all.filter((r) => r.enviada), recibidas: all.filter((r) => !r.enviada) };
}
