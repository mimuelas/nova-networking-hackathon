// The signed-in person's own tools: Gmail (their Google access token, sent by the browser with each chat
// request and never stored) and Telegram (the ReiNet bot, linked to their account in agent_state).
// Product rule: nothing here sends on the person's behalf. Gmail only reads and saves drafts; Telegram only
// writes to the person's own chat with the bot.
// Not a route (files starting with "_" are skipped by Vercel).

const GMAIL = "https://gmail.googleapis.com/gmail/v1/users/me";

async function google(token, path, init = {}) {
  const r = await fetch(GMAIL + path, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(init.headers || {}) },
    signal: AbortSignal.timeout(15000),
  });
  if (r.status === 401) throw new Error("gmail_expired");
  if (r.status === 403) throw new Error("gmail_forbidden");
  if (!r.ok) throw new Error(`gmail_${r.status}`);
  return r.json();
}

const b64url = (s) => Buffer.from(s, "utf-8").toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
// RFC 2047 for non-ASCII subjects; header values never carry a line break
const header = (s) => String(s || "").replace(/[\r\n]+/g, " ").trim();
const encoded = (s) => (/^[\x20-\x7e]*$/.test(s) ? s : `=?UTF-8?B?${Buffer.from(s, "utf-8").toString("base64")}?=`);

// Saves a draft in the person's Gmail. They open it there, edit it and press send themselves.
export async function gmailDraft(token, { to, subject, text }) {
  const lines = [
    to ? `To: ${header(to)}` : null,
    `Subject: ${encoded(header(subject))}`,
    "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    Buffer.from(String(text || ""), "utf-8").toString("base64").replace(/(.{76})/g, "$1\r\n"),
  ].filter((l) => l !== null);
  const d = await google(token, "/drafts", { method: "POST", body: JSON.stringify({ message: { raw: b64url(lines.join("\r\n")) } }) });
  return { id: d.id, message_id: d.message && d.message.id };
}

// Reads the person's mail with Gmail's own search syntax. Only headers and the snippet, never the body.
export async function gmailSearch(token, query, limit = 5) {
  const n = Math.max(1, Math.min(Number(limit) || 5, 10));
  const list = await google(token, `/messages?maxResults=${n}&q=${encodeURIComponent(query || "")}`);
  const ids = (list.messages || []).map((m) => m.id);
  const head = (m, k) => ((m.payload && m.payload.headers) || []).find((h) => h.name.toLowerCase() === k)?.value || "";
  const msgs = await Promise.all(ids.map((id) =>
    google(token, `/messages/${id}?format=metadata&metadataHeaders=From&metadataHeaders=To&metadataHeaders=Subject&metadataHeaders=Date`)));
  return {
    total_estimado: list.resultSizeEstimate || 0,
    correos: msgs.map((m) => ({ de: head(m, "from"), para: head(m, "to"), asunto: head(m, "subject"), fecha: head(m, "date"), fragmento: m.snippet || "" })),
  };
}

// ---------- Telegram (ReiNet bot) ----------
export const telegramReady = () => !!process.env.TELEGRAM_BOT_TOKEN;

export async function telegram(method, payload) {
  const r = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), signal: AbortSignal.timeout(15000),
  });
  const j = await r.json().catch(() => ({}));
  if (!j.ok) throw new Error(`telegram_${r.status}${j.description ? ": " + j.description : ""}`);
  return j.result;
}

// Telegram caps a message at 4096 characters: long answers go out in pieces, cut at a line break when there is one.
export async function telegramSay(chatId, text) {
  let rest = String(text || "").trim();
  while (rest) {
    let cut = rest.length <= 4000 ? rest.length : rest.lastIndexOf("\n", 4000);
    if (cut < 1000) cut = Math.min(rest.length, 4000);
    await telegram("sendMessage", { chat_id: chatId, text: rest.slice(0, cut), link_preview_options: { is_disabled: true } });
    rest = rest.slice(cut).trim();
  }
}

// ---------- per-user state in Supabase (table agent_state, server only, service role) ----------
const sb = () => ({ url: (process.env.SUPABASE_URL || "").replace(/\/$/, ""), key: process.env.SUPABASE_SERVICE_ROLE_KEY || "" });
export const stateReady = () => { const { url, key } = sb(); return !!(url && key); };

async function rest(path, init = {}) {
  const { url, key } = sb();
  const r = await fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...(init.headers || {}) },
    signal: AbortSignal.timeout(10000),
  });
  if (!r.ok) throw new Error(`state_${r.status}: ${(await r.text()).slice(0, 200)}`);
  return r.status === 204 ? null : r.json().catch(() => null);
}

export async function getState(userId, key) {
  const rows = await rest(`agent_state?user_id=eq.${userId}&key=eq.${encodeURIComponent(key)}&select=value`);
  return rows && rows[0] ? rows[0].value : null;
}
export async function setState(userId, key, value) {
  await rest("agent_state?on_conflict=user_id,key", {
    method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ user_id: userId, key, value, updated_at: new Date().toISOString() }),
  });
}
export async function dropState(userId, key) {
  await rest(`agent_state?user_id=eq.${userId}&key=eq.${encodeURIComponent(key)}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
}
// Removes every row of that key carrying a value, whoever owns it (a Telegram chat belongs to one account only).
export async function dropStateWhere(key, field, value) {
  await rest(`agent_state?key=eq.${encodeURIComponent(key)}&value->>${field}=eq.${encodeURIComponent(value)}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
}
// Finds whose row carries a value, e.g. the account behind a Telegram chat or a pending link code.
export async function findState(key, field, value) {
  const rows = await rest(`agent_state?key=eq.${encodeURIComponent(key)}&value->>${field}=eq.${encodeURIComponent(value)}&select=user_id,value&limit=1`);
  return rows && rows[0] ? rows[0] : null;
}
