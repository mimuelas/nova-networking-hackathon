// POST /api/chat -> the person's agent, streamed as NDJSON (one JSON object per line).
//
// Body: { message, transcript?, pid?, perfil?, eventos?, tarjetas?, connectors?: { gmail?: { access_token, email } } }
//   message      what the person wrote
//   transcript   the conversation so far, exactly as the last "done" event returned it (the browser keeps it)
//   perfil       who the person is: { nombre, rol, empresa, ciudad, busca, aspira, como, ... }
//   eventos      the Luma events the app is showing them this week: [{ nombre, inicio, lugar, url, encaje }]
//   tarjetas     the people the app already proposes in their decks: [{ baraja, nombre, rol, empresa, por_que, simulado }]
//   roadmap      the plan towards their goal the agent last proposed: { objetivo, pasos: [{ titulo, por_que, siguiente, hecho }] }
//   connectors   the person's own Google access token for Gmail; used for this request only, never stored
//
// Events: {t:"text",d} text as it is written · {t:"tool",id,name,label} / {t:"tool_done",id,ok,ms} a tool call ·
//         {t:"draft",draft} a draft card · {t:"agent",persona,pregunta,respuesta,simulado} another person's agent answered ·
//         {t:"round",id,pregunta,personas} / {t:"round_answer",id,persona,encaja,motivo,…} / {t:"round_done",id,ms} a round of agents ·
//         {t:"done",transcript,usage} · {t:"error",message}
import Anthropic from "@anthropic-ai/sdk";
import { caller } from "./_auth.js";
import { runAgent } from "./_agent.js";
import { getState, stateReady } from "./_connectors.js";

const MAX_BODY = 1_500_000; // characters of transcript the browser may send back

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = null; } }
  if (!body || typeof body.message !== "string" || !body.message.trim()) return res.status(400).json({ error: "message is required" });
  const transcript = Array.isArray(body.transcript) ? body.transcript : [];
  if (JSON.stringify(transcript).length > MAX_BODY) return res.status(413).json({ error: "Conversation too long: start a new one" });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(503).json({ error: "ANTHROPIC_API_KEY is not set on the server" });

  const who = await caller(req);
  if (!who.ok) return res.status(401).json({ error: "Sign in first: the agent runs on your account" });

  const gmail = body.connectors && body.connectors.gmail;
  const connectors = { gmail: gmail && typeof gmail.access_token === "string" ? { access_token: gmail.access_token, email: String(gmail.email || "") } : null, telegram: null };
  if (who.user && stateReady()) {
    try { connectors.telegram = await getState(who.user.id, "telegram"); } catch { /* table not there yet: Telegram shows as not linked */ }
  }

  res.writeHead(200, { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-cache, no-transform", "X-Accel-Buffering": "no" });
  const emit = (e) => res.write(JSON.stringify(e) + "\n");
  const proto = req.headers["x-forwarded-proto"] || "http";
  const messages = [...transcript, { role: "user", content: body.message.trim().slice(0, 8000) }];
  try {
    const usage = await runAgent({
      origin: `${proto}://${req.headers.host}`, auth: who.auth, pid: String(body.pid || ""), channel: "web", lang: body.lang === "en" ? "en" : "es",
      perfil: body.perfil && typeof body.perfil === "object" ? body.perfil : {}, connectors, emit,
      eventos: Array.isArray(body.eventos) ? body.eventos.slice(0, 6) : [],
      tarjetas: Array.isArray(body.tarjetas) ? body.tarjetas.slice(0, 12) : [],
      roadmap: body.roadmap && typeof body.roadmap === "object" && Array.isArray(body.roadmap.pasos) ? { objetivo: String(body.roadmap.objetivo || "").slice(0, 300), pasos: body.roadmap.pasos.slice(0, 4) } : null,
    }, messages);
    emit({ t: "done", transcript: messages, usage });
  } catch (e) {
    const message = e instanceof Anthropic.AuthenticationError ? "La clave de Claude del servidor no es válida."
      : e instanceof Anthropic.RateLimitError ? "Claude está saturado ahora mismo. Prueba en unos segundos."
      : e instanceof Anthropic.APIError ? `Claude devolvió un error (${e.status}).`
      : "Algo falló en el servidor.";
    console.error("chat:", e);
    emit({ t: "error", message });
  } finally {
    res.end();
  }
}
