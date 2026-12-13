// Match requests (double yes) of the signed-in person. Logic in api/_requests.js.
//   GET   /api/requests                                               -> { enviadas, recibidas }
//   POST  /api/requests { from_pid, from_name, to_ref, to_name, to_url, motivo }
//         -> { ok, usuario, estado: pending|invited, id, avisado, invitacion?, publico? }
//   PATCH /api/requests { id, respuesta: "si" | "no" }                 -> { ok, estado, contacto? }
//   POST  /api/requests { nova, nova_url }  (someone found by Nova)     -> { ok, estado: "nova", lista }: they go to the
//         "ReiNet · quieren conocerte" list in Nova, from where Nova's outreach would ask them (api/_nova.js)
// The other side's preferred channel only comes back once both said yes.
import { caller } from "./_auth.js";
import { stateReady } from "./_connectors.js";
import { answerRequest, answerUseful, confirmMeeting, createRequest, listRequests, proposeMeeting, remindRequest, tick } from "./_requests.js";
import { novaMatch } from "./_nova.js";

// After the request (all PATCH, same route):
//   { id, recordar: true }            -> one reminder to someone who has not answered (only who asked, once)
//   { id, cita: "<ISO date>" }        -> propose a time once both said yes; the other side gets "Confirmo / No puedo"
//   { id, confirmar: true | false }   -> confirm the proposed time, or cancel it for both
//   { id, util: "si"|"no"|"plantado" }-> "was it useful?"; each side answers for themselves
// GET /api/requests?tick=1 is the daily job (vercel.json › crons): day-before confirmation and the question after.
export default async function handler(req, res) {
  if (req.method === "GET" && req.query && req.query.tick) {
    const secret = process.env.CRON_SECRET;
    if (secret && req.headers.authorization !== `Bearer ${secret}`) return res.status(401).json({ ok: false });
    if (!stateReady()) return res.status(503).json({ ok: false });
    try { return res.status(200).json(await tick()); } catch (e) { console.error("tick:", e); return res.status(502).json({ ok: false }); }
  }
  const who = await caller(req);
  if (!(who.ok && who.user)) return res.status(401).json({ ok: false, error: "Entra en ReiNet primero." });
  if (!stateReady()) return res.status(503).json({ ok: false, error: "La base de datos no está configurada." });
  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } }
  try {
    if (req.method === "GET") return res.status(200).json({ ok: true, ...(await listRequests(who.user.id)) });
    if (req.method === "POST" && b && b.nova) { const r = await novaMatch({ nova: String(b.nova), url: String(b.nova_url || "") }); return res.status(r.ok ? 200 : 400).json(r); }
    if (req.method === "POST") { const r = await createRequest(who.user.id, b); return res.status(r.ok ? 200 : 400).json(r); }
    if (req.method === "PATCH" && b && ("recordar" in b || "cita" in b || "confirmar" in b || "util" in b)) {
      const me = who.user.id;
      const r = "recordar" in b ? await remindRequest(me, b.id)
        : "cita" in b ? await proposeMeeting(me, b.id, b.cita)
        : "confirmar" in b ? await confirmMeeting(me, b.id, b.confirmar === true)
        : await answerUseful(me, b.id, String(b.util));
      return res.status(r.ok ? 200 : 400).json(r);
    }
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
