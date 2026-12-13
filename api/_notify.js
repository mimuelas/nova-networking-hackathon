// The agent writes first: tells a person, on the tool they linked (Telegram today), that something new happened,
// with a link to the exact screen of the app. Called at the moment of the action (a request, an answer, a new
// finalist): the free Vercel plan only has one scheduled job a day, so nothing here waits for a cron.
// Respects the "Avisos" switch of Configuración (accounts.onboarding[<pid>].notify === false switches it off).
// Not a route (files starting with "_" are skipped by Vercel).
import { getState, stateReady, telegram, telegramReady } from "./_connectors.js";

// Links in a notice always point to the published app: Telegram refuses buttons to localhost.
export const APP_URL = (process.env.REINET_PUBLIC_URL || "https://reinet-working.vercel.app").replace(/\/$/, "") + "/app/";

// Service-role access to the REST API of Supabase (bypasses RLS: server only).
export async function db(path, init = {}) {
  const url = (process.env.SUPABASE_URL || "").replace(/\/$/, ""), key = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  const r = await fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...(init.headers || {}) },
    signal: AbortSignal.timeout(10000),
  });
  if (!r.ok) throw new Error(`db_${r.status}: ${(await r.text()).slice(0, 200)}`);
  return r.status === 204 ? null : r.json().catch(() => null);
}

export async function accountOf(userId) {
  const rows = await db(`accounts?id=eq.${encodeURIComponent(userId)}&select=id,name,email,app_pid,person_id,contact,onboarding`);
  return rows && rows[0] ? rows[0] : null;
}

// notify(userId, text, path, buttons?) -> true if it went out, false if the person has no tool linked or
// switched notices off. `path` is the hash of the screen without "#/" and with {pid} for their profile id,
// e.g. "solicitudes/{pid}". `buttons` are extra Telegram inline buttons, one row: [{ text, callback_data }].
export async function notify(userId, text, path = "", buttons = null) {
  if (!userId || !telegramReady() || !stateReady()) return false;
  const [tg, acc] = await Promise.all([getState(userId, "telegram"), accountOf(userId)]);
  if (!tg || !tg.chat_id) return false;
  const pid = (acc && acc.app_pid) || tg.pid || "";
  if (acc && pid && acc.onboarding && acc.onboarding[pid] && acc.onboarding[pid].notify === false) return false;
  const rows = [];
  if (buttons && buttons.length) rows.push(buttons);
  if (path) rows.push([{ text: "Abrir en ReiNet", url: APP_URL + "#/" + path.replace("{pid}", encodeURIComponent(pid)) }]);
  await telegram("sendMessage", {
    chat_id: tg.chat_id, text: String(text).slice(0, 4000), link_preview_options: { is_disabled: true },
    ...(rows.length ? { reply_markup: { inline_keyboard: rows } } : {}),
  });
  return true;
}
