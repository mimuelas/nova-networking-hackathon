// Links the signed-in person's Telegram to their account, so they can talk to their agent from the ReiNet bot.
//   GET    /api/telegram-link                   -> { available, linked, username }
//   POST   /api/telegram-link { pid, perfil }   -> { url }   opens the bot with a one-time code (valid 15 minutes)
//   DELETE /api/telegram-link                   -> { linked: false }
// Only with a real account (Google): an anonymous one lives in one browser, so the link would be lost with it.
// The link lives in agent_state (server only): key "telegram" = { chat_id, username, pid, perfil }.
import { randomBytes } from "node:crypto";
import { caller } from "./_auth.js";
import { dropState, getState, setState, stateReady, telegramReady } from "./_connectors.js";

export default async function handler(req, res) {
  const who = await caller(req);
  const available = telegramReady() && stateReady() && !!process.env.TELEGRAM_BOT_NAME && !!(who.ok && who.user);
  try {
    if (req.method === "GET") {
      const tg = available ? await getState(who.user.id, "telegram") : null;
      return res.status(200).json({ available, linked: !!(tg && tg.chat_id), username: (tg && tg.username) || "", needs_login: !!(who.user && who.user.anonymous) });
    }
    if (!available) return res.status(who.ok && who.user ? 503 : 401).json({ error: who.ok && who.user ? "Telegram is not set up on the server yet" : "Sign in first" });
    if (req.method === "DELETE") {
      await Promise.all([dropState(who.user.id, "telegram"), dropState(who.user.id, "telegram_link"), dropState(who.user.id, "chat:telegram")]);
      return res.status(200).json({ available, linked: false });
    }
    if (req.method === "POST") {
      if (who.user.anonymous) return res.status(403).json({ needs_login: true, error: "Entra con Google para enlazar Telegram: así queda unido a ti en cualquier dispositivo." });
      let b = req.body;
      if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } }
      const code = randomBytes(12).toString("hex");
      await setState(who.user.id, "telegram_link", {
        code, expires_at: Date.now() + 15 * 60 * 1000, pid: String((b && b.pid) || ""),
        perfil: b && b.perfil && typeof b.perfil === "object" ? b.perfil : {},
      });
      return res.status(200).json({ url: `https://t.me/${process.env.TELEGRAM_BOT_NAME}?start=${code}` });
    }
    return res.status(405).json({ error: "GET, POST or DELETE" });
  } catch (e) {
    console.error("telegram-link:", e);
    return res.status(502).json({ error: "Could not reach the database" });
  }
}
