// POST /api/telegram -> webhook of the ReiNet bot. The same agent as the in-app chat, from Telegram.
// Telegram signs each call with the secret set in setWebhook (header X-Telegram-Bot-Api-Secret-Token).
//   /start <code>   links this chat to the account that asked for the code in the app (api/telegram-link.js)
//   /nueva          starts a new conversation
//   anything else   goes to the person's agent; the answer comes back as plain text
//   buttons         "Acepto / Ahora no" under a match request (api/_requests.js) answer it
// The bot only ever writes to the chat that wrote to it. Drafts come as text: the person copies and sends them.
import { timingSafeEqual } from "node:crypto";
import { runAgent } from "./_agent.js";
import { answerRequest, answerUseful, confirmMeeting } from "./_requests.js";
import { dropState, dropStateWhere, findState, getState, setState, stateReady, telegram, telegramReady, telegramSay } from "./_connectors.js";

const MAX_TRANSCRIPT = 400_000; // characters kept between turns; past that the conversation starts over

const same = (a, b) => { const x = Buffer.from(String(a || "")), y = Buffer.from(String(b || "")); return x.length === y.length && timingSafeEqual(x, y); };

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  if (!telegramReady() || !stateReady() || !process.env.TELEGRAM_WEBHOOK_SECRET) return res.status(503).json({ error: "Telegram is not set up" });
  if (!same(req.headers["x-telegram-bot-api-secret-token"], process.env.TELEGRAM_WEBHOOK_SECRET)) return res.status(401).json({ error: "Bad secret" });
  let up = req.body;
  if (typeof up === "string") { try { up = JSON.parse(up); } catch { up = null; } }
  if (up && up.callback_query) {
    await onButton(up.callback_query).catch((e) => console.error("telegram button:", e));
    return res.status(200).json({ ok: true });
  }
  const msg = up && up.message;
  // Telegram retries anything that is not a 200, so every path below answers 200.
  if (!msg || !msg.chat || msg.chat.type !== "private" || typeof msg.text !== "string") return res.status(200).json({ ok: true });
  const chatId = String(msg.chat.id), text = msg.text.trim();
  try {
    await handle(req, up.update_id, chatId, msg, text);
  } catch (e) {
    console.error("telegram:", e);
    await telegramSay(chatId, "Algo ha fallado por mi lado. Vuelve a intentarlo en un momento.").catch(() => {});
  }
  return res.status(200).json({ ok: true });
}

const CANAL = { linkedin: "LinkedIn", email: "Correo", telefono: "Teléfono", whatsapp: "WhatsApp" };

// Buttons after the double yes: "cita:<id>:y|n" confirms or cancels the agreed time; "fb:<id>:y|n|p" answers
// "was it useful?" (p: the other did not show up). Logic in api/_requests.js.
async function onFollowUp(cq, kind, id, v) {
  const chatId = cq.message && cq.message.chat && String(cq.message.chat.id);
  const owner = chatId ? await findState("telegram", "chat_id", chatId) : null;
  if (!owner) return telegram("answerCallbackQuery", { callback_query_id: cq.id, text: "No encuentro esa solicitud." });
  const r = kind === "cita" ? await confirmMeeting(owner.user_id, id, v === "y") : await answerUseful(owner.user_id, id, { y: "si", n: "no", p: "plantado" }[v]);
  await telegram("answerCallbackQuery", { callback_query_id: cq.id, text: r.ok ? "Anotado" : r.error });
  if (!r.ok) return null;
  const keep = ((cq.message.reply_markup && cq.message.reply_markup.inline_keyboard) || []).filter((row) => row.some((b) => b.url));
  await telegram("editMessageReplyMarkup", { chat_id: chatId, message_id: cq.message.message_id, reply_markup: { inline_keyboard: keep } }).catch(() => {});
  return telegramSay(chatId, r.dicho || "Anotado.");
}

// A button under a notice: "req:<id>:y" accepts the match request, "req:<id>:n" is "ahora no".
async function onButton(cq) {
  const follow = String(cq.data || "").match(/^(cita|fb):([0-9a-f-]{36}):([ynp])$/i);
  if (follow) return onFollowUp(cq, follow[1].toLowerCase(), follow[2], follow[3].toLowerCase());
  const m = String(cq.data || "").match(/^req:([0-9a-f-]{36}):([yn])$/i);
  const chatId = cq.message && cq.message.chat && String(cq.message.chat.id);
  const owner = m && chatId ? await findState("telegram", "chat_id", chatId) : null;
  if (!owner) return telegram("answerCallbackQuery", { callback_query_id: cq.id, text: "No encuentro esa solicitud." });
  const r = await answerRequest(owner.user_id, m[1], m[2] === "y");
  await telegram("answerCallbackQuery", { callback_query_id: cq.id, text: r.ok ? (r.estado === "accepted" ? "Aceptada" : "Respondida") : r.error });
  if (!r.ok) return null;
  // The question is answered: only the link to the app stays under it.
  const keep = ((cq.message.reply_markup && cq.message.reply_markup.inline_keyboard) || []).filter((row) => row.some((b) => b.url));
  await telegram("editMessageReplyMarkup", { chat_id: chatId, message_id: cq.message.message_id, reply_markup: { inline_keyboard: keep } }).catch(() => {});
  const name = (r.otro && r.otro.nombre) || "esa persona";
  if (r.estado !== "accepted") return telegramSay(chatId, `Hecho: le he dicho a ${name} que ahora no. No le llega nada más.`);
  const c = r.contacto;
  return telegramSay(chatId, `Hecho: ${name} y tú habéis dicho que sí. Ya tiene tu canal preferido para escribirte.${c ? `

El suyo: ${CANAL[c.canal] || c.canal} · ${c.valor}${c.publico ? " (dato público)" : ""}` : ""}`);
}

async function handle(req, updateId, chatId, msg, text) {
  const start = text.match(/^\/start(?:@\w+)?(?:\s+(\S+))?$/);
  if (start && start[1]) {
    const link = await findState("telegram_link", "code", start[1]);
    if (!link || !(link.value.expires_at > Date.now())) {
      return telegramSay(chatId, "Ese enlace ha caducado. En ReiNet, abre Configuración › Herramientas y pulsa «Enlazar» en Telegram otra vez.");
    }
    await dropStateWhere("telegram", "chat_id", chatId); // this chat may have been linked to another account before
    await setState(link.user_id, "telegram", { chat_id: chatId, username: (msg.from && msg.from.username) || "", pid: link.value.pid || "", perfil: link.value.perfil || {}, last_update: updateId });
    await Promise.all([dropState(link.user_id, "telegram_link"), dropState(link.user_id, "chat:telegram")]);
    const nombre = String((link.value.perfil && link.value.perfil.nombre) || "").split(" ")[0];
    return telegramSay(chatId, `Listo${nombre ? `, ${nombre}` : ""}. Soy tu agente de ReiNet y ya puedes escribirme por aquí: a quién escribir hoy, qué sabe la sala de alguien, o que te prepare un mensaje. Yo preparo y tú envías.\n\nCon /nueva empiezo una conversación desde cero.`);
  }
  const owner = await findState("telegram", "chat_id", chatId);
  if (!owner) return telegramSay(chatId, "Hola. Soy el agente de ReiNet, pero todavía no sé de quién. Abre ReiNet (reinet-working.vercel.app), entra en Configuración › Herramientas y pulsa «Enlazar» en Telegram.");
  if (start) return telegramSay(chatId, "Ya estamos enlazados. Escríbeme lo que necesites.");
  // Telegram delivers an update again if the answer takes long: each one is handled once.
  if (owner.value.last_update === updateId) return null;
  await setState(owner.user_id, "telegram", { ...owner.value, last_update: updateId });
  if (/^\/nueva(?:@\w+)?$/.test(text)) { await dropState(owner.user_id, "chat:telegram"); return telegramSay(chatId, "Conversación nueva. ¿Qué necesitas?"); }

  telegram("sendChatAction", { chat_id: chatId, action: "typing" }).catch(() => {});
  const saved = await getState(owner.user_id, "chat:telegram");
  const messages = [...((saved && Array.isArray(saved.transcript) && saved.transcript) || []), { role: "user", content: text.slice(0, 4000) }];
  const parts = []; // what goes back, in the order the agent produced it
  const rounds = {}; // rounds of agents in progress: id -> { pregunta, personas, answers }
  const emit = (e) => {
    if (e.t === "text") { if (typeof parts[parts.length - 1] === "string") parts[parts.length - 1] += e.d; else parts.push(e.d); }
    else if (e.t === "tool") telegram("sendChatAction", { chat_id: chatId, action: "typing" }).catch(() => {});
    else if (e.t === "agent") parts.push({ block: `Agente de ${e.persona.nombre} (simulado, solo con sus datos públicos; ${e.persona.nombre.split(" ")[0]} no ha intervenido):\n${e.respuesta}` });
    else if (e.t === "round") rounds[e.id] = { pregunta: e.pregunta, personas: e.personas || [], answers: {} };
    else if (e.t === "round_answer") { if (rounds[e.id]) rounds[e.id].answers[e.persona] = e; }
    else if (e.t === "round_done" && rounds[e.id]) {
      const r = rounds[e.id];
      const who = (fit) => r.personas.filter((p) => (r.answers[p.id] || { encaja: "error" }).encaja === fit);
      const why = (fit) => who(fit).map((p) => `
- ${p.nombre}: ${r.answers[p.id].motivo}`).join(""); // yes and maybe carry their reason
      const names = (fit) => who(fit).map((p) => p.nombre).join(" · ");
      const lines = [["Sí", why("si")], ["Quizá", why("quiza")], ["No", names("no") && ` ${names("no")}`], ["Sin respuesta", names("error") && ` ${names("error")}`]].filter(([, v]) => v).map(([k, v]) => `${k}:${v}`);
      parts.push({ block: `He preguntado a la vez a los agentes de ${r.personas.length} personas: ${r.pregunta}\n\n${lines.join("\n\n")}\n\n(Simulado: representantes construidos con datos públicos; nadie ha intervenido.)` });
    }
    else if (e.t === "draft") parts.push({ block: `Borrador para ${e.draft.para_nombre}${e.draft.para_email ? ` (${e.draft.para_email})` : ""}${e.draft.asunto ? `\nAsunto: ${e.draft.asunto}` : ""}\n\n${e.draft.texto}\n\n(Lo envías tú.)` });
  };
  const proto = req.headers["x-forwarded-proto"] || "http";
  // No browser here, so no user token: the engine is called server to server with the service role key.
  await runAgent({
    origin: `${proto}://${req.headers.host}`, auth: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
    pid: owner.value.pid || "", perfil: owner.value.perfil || {}, channel: "telegram",
    connectors: { gmail: null, telegram: { chat_id: chatId } }, emit,
  }, messages);
  for (const p of parts) await telegramSay(chatId, typeof p === "string" ? p.replace(/\*\*/g, "") : p.block);
  if (!parts.length) await telegramSay(chatId, "No tengo respuesta para eso. Prueba a pedírmelo de otra forma.");
  const transcript = JSON.stringify(messages).length > MAX_TRANSCRIPT ? [] : messages;
  await setState(owner.user_id, "chat:telegram", { transcript });
  if (!transcript.length) await telegramSay(chatId, "(La conversación se había hecho muy larga y he empezado una nueva.)");
  return null;
}
