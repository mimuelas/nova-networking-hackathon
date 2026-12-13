// The signed-in person's own MCP address, to plug their ReiNet agent into their AI (Grok Bot, Claude, ChatGPT…).
//   GET    /api/mcp-link                   -> { available, connected, url? }
//   POST   /api/mcp-link { pid, perfil }   -> { url }   creates the key the first time, refreshes who they are after
//   DELETE /api/mcp-link                   -> { connected: false }   the old address stops working
// Only with a real account (Google): an anonymous one lives in one browser, so the address would be lost with it.
// The key lives in agent_state (server only): key "mcp" = { token, pid, perfil }. api/mcp.js checks it.
import { randomBytes } from "node:crypto";
import { caller } from "./_auth.js";
import { dropState, getState, setState, stateReady } from "./_connectors.js";

export default async function handler(req, res) {
  const who = await caller(req);
  const available = stateReady() && !!(who.ok && who.user);
  const proto = req.headers["x-forwarded-proto"] || "http";
  const address = (token) => `${proto}://${req.headers.host}/api/mcp?k=${token}`;
  try {
    if (req.method === "GET") {
      const m = available ? await getState(who.user.id, "mcp") : null;
      return res.status(200).json({ available, connected: !!(m && m.token), needs_login: !!(who.user && who.user.anonymous), ...(m && m.token ? { url: address(m.token) } : {}) });
    }
    if (!available) return res.status(401).json({ error: "Sign in first" });
    if (req.method === "DELETE") { await dropState(who.user.id, "mcp"); return res.status(200).json({ available, connected: false }); }
    if (req.method === "POST") {
      if (who.user.anonymous) return res.status(403).json({ needs_login: true, error: "Entra con Google para conectar tu IA: así queda unida a ti en cualquier dispositivo." });
      let b = req.body;
      if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } }
      const old = await getState(who.user.id, "mcp");
      const token = (old && old.token) || randomBytes(24).toString("hex");
      await setState(who.user.id, "mcp", { token, pid: String((b && b.pid) || ""), perfil: b && b.perfil && typeof b.perfil === "object" ? b.perfil : {} });
      return res.status(200).json({ url: address(token) });
    }
    return res.status(405).json({ error: "GET, POST or DELETE" });
  } catch (e) {
    console.error("mcp-link:", e);
    return res.status(502).json({ error: "Could not reach the database" });
  }
}
