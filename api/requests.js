// Match requests (double yes) of the signed-in person. Logic in api/_requests.js.
//   GET   /api/requests                                               -> { enviadas, recibidas }
//   POST  /api/requests { from_pid, from_name, to_ref, to_name, to_url, motivo }
//         -> { ok, usuario, estado: pending|invited, id, avisado, invitacion?, publico? }
//   PATCH /api/requests { id, respuesta: "si" | "no" }                 -> { ok, estado, contacto? }
// The other side's preferred channel only comes back once both said yes.
import { caller } from "./_auth.js";
import { stateReady } from "./_connectors.js";
import { answerRequest, createRequest, listRequests } from "./_requests.js";

export default async function handler(req, res) {
  const who = await caller(req);
  if (!(who.ok && who.user)) return res.status(401).json({ ok: false, error: "Entra en ReiNet primero." });
  if (!stateReady()) return res.status(503).json({ ok: false, error: "La base de datos no está configurada." });
  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } }
  try {
    if (req.method === "GET") return res.status(200).json({ ok: true, ...(await listRequests(who.user.id)) });
    if (req.method === "POST") { const r = await createRequest(who.user.id, b); return res.status(r.ok ? 200 : 400).json(r); }
    if (req.method === "PATCH") {
      const r = await answerRequest(who.user.id, b && b.id, ["si", "sí", "yes", true].includes(b && b.respuesta));
      return res.status(r.ok ? 200 : 400).json(r);
    }
    return res.status(405).json({ ok: false, error: "GET, POST or PATCH" });
  } catch (e) {
    console.error("requests:", e);
    return res.status(502).json({ ok: false, error: "No he podido hablar con la base de datos. Prueba otra vez." });
  }
}
