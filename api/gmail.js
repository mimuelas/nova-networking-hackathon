// POST /api/gmail  { access_token, to?, subject?, text, name? } -> { message_id }
// Saves a draft in the person's own Gmail with the Google token their browser holds (used for this request
// only, never stored). This is the "Guardar en mi Gmail" key of a draft card. Nothing is sent: they send it.
import { caller } from "./_auth.js";
import { gmailDraft } from "./_connectors.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = null; } }
  if (!b || typeof b.access_token !== "string" || typeof b.text !== "string" || !b.text.trim()) return res.status(400).json({ error: "access_token and text are required" });
  const who = await caller(req);
  if (!who.ok) return res.status(401).json({ error: "Sign in first" });
  try {
    const first = String(b.name || "").split(" ")[0];
    const saved = await gmailDraft(b.access_token, { to: b.to || "", subject: b.subject || (first ? `Hola, ${first}` : "Hola"), text: b.text.slice(0, 20000) });
    return res.status(200).json({ message_id: saved.message_id || "" });
  } catch (e) {
    const expired = e.message === "gmail_expired" || e.message === "gmail_forbidden";
    return res.status(expired ? 401 : 502).json({ error: expired ? "The Gmail permission expired: connect Gmail again" : "Gmail did not accept the draft" });
  }
}
