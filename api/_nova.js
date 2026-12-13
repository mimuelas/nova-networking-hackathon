// Nova Recruiter as the source of people from outside the room ("fuera" mode) and as the way to reach them.
// Nova's public API (https://staging-aurora.preview.novatalent.com/v1, key NOVA_API_KEY, header "X-Api-Key: Nova <key>")
// does not search profiles: it reads and fills the account's lists. Nova's own search agent filled one list per goal
// (CTO, founders, AI engineers, forward deployed engineers, product, investors, B2B sales; api/_gen_nova_data.py), and here:
//   novaCandidates() reads those lists live through the API and ranks the people for what the user is looking for;
//   novaMatch() puts someone in the "ReiNet · quieren conocerte" list, from where Nova's own outreach would reach them.
// Staging profiles come anonymised by Nova (first name + initial, fake LinkedIn URL); careers and companies are real.
// Not a route.
import { NOVA } from "./_nova_data.js";

const BASE = process.env.NOVA_API_URL || "https://staging-aurora.preview.novatalent.com/v1";
const NOTE = "Nova Recruiter, entorno de pruebas: identidad anonimizada por Nova; puesto, empresa y trayectoria reales";
// Which of Nova's lists answer each goal of ronda_de_agentes (keys of NOVA.listas)
const BY_GOAL = { contratar: ["cto", "ia", "forward", "producto", "ventas"], socio: ["cto", "fundadores", "ia"], vender: ["fundadores", "ventas", "producto"], inversion: ["inversores", "fundadores"] };
const cache = new Map(); // list id -> { at, ids } while the function stays warm
const TTL = 10 * 60 * 1000;

export const novaReady = () => !!process.env.NOVA_API_KEY;

async function api(path, init = {}) {
  const r = await fetch(BASE + path, {
    ...init,
    headers: { "X-Api-Key": `Nova ${process.env.NOVA_API_KEY}`, "Content-Type": "application/json", ...(init.headers || {}) },
    signal: AbortSignal.timeout(8000),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Nova ${r.status}: ${(j.error && j.error.message) || "error"}`);
  return j;
}

// The people of one Nova list, read live (100 per page, up to 5 pages), kept for a few minutes
async function listPeople(listId) {
  const hit = cache.get(listId);
  if (hit && Date.now() - hit.at < TTL) return hit.ids;
  const ids = [];
  let after = "";
  for (let page = 0; page < 5; page++) {
    const j = await api(`/lists/${listId}/people?limit=100${after}`);
    const data = j.data || [];
    for (const p of data) ids.push(p.id);
    if (!j.hasMore || !data.length) break;
    after = `&startingAfter=${encodeURIComponent(data[data.length - 1].id)}`;
  }
  cache.set(listId, { at: Date.now(), ids });
  return ids;
}

const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const STOP = new Set("de la el en y a para con por los las un una que o del al the and of in for with at to busco buscar alguien persona personas gente madrid".split(" "));

// People from Nova for a goal and the user's own words, best first, shaped like the round's outside profiles.
export async function novaCandidates({ objetivo, consulta, n = 20, have = new Set() }) {
  if (!novaReady()) return { modo: "no conectado", personas: [] };
  const keys = BY_GOAL[objetivo] || Object.keys(NOVA.listas);
  const lists = keys.map((k) => ({ k, ...NOVA.listas[k] })).filter((l) => l.id);
  const live = await Promise.all(lists.map((l) => listPeople(l.id).then((ids) => ({ l, ids })).catch((e) => ({ l, ids: null, error: e.message }))));
  if (live.every((x) => !x.ids)) throw new Error(live.map((x) => x.error).join("; "));
  const words = norm(consulta).split(/[^a-z0-9+#]+/).filter((w) => w.length > 2 && !STOP.has(w));
  const seen = new Set();
  const scored = [];
  live.forEach(({ l, ids }, rank) => {
    for (const id of ids || []) {
      const p = NOVA.personas[id];
      if (!p || seen.has(id) || have.has(norm(p.n))) continue;
      seen.add(id);
      const text = norm([p.h, p.e, p.ed].join(" "));
      const hits = words.filter((w) => text.includes(w)).length;
      scored.push({ id, p, l, score: hits * 100 + (p.m || 0) - rank * 5 });
    }
  });
  scored.sort((a, b) => b.score - a.score);
  return {
    modo: "nova", aviso: NOTE,
    personas: scored.slice(0, n).map(({ id, p, l }) => ({
      nombre: p.n, titular: p.h || p.e || "", url: p.u || "", nova: id, lista: l.titulo,
      datos: [
        p.e && { dato: `Puesto actual: ${p.e}`, fuente: "Nova Recruiter" },
        p.y != null && { dato: `${p.y} años de experiencia`, fuente: "Nova Recruiter" },
        p.ed && { dato: `Formación: ${p.ed}`, fuente: "Nova Recruiter" },
        p.l && { dato: `Ubicación: ${p.l}`, fuente: "Nova Recruiter" },
        { dato: `Encontrado por el agente de búsqueda de Nova («${l.titulo}»)`, fuente: "Nova Recruiter" },
      ].filter(Boolean),
      trayectoria: p.e ? [p.e] : [],
    })),
  };
}

// Match with someone from Nova: they go to the "ReiNet · quieren conocerte" list of the account, from where
// Nova's outreach would ask them. Nothing is sent from here (and in staging nobody real would receive it).
export async function novaMatch({ nova, url }) {
  if (!novaReady() || !NOVA.conocer) return { ok: false, error: "Nova no está conectado." };
  const p = NOVA.personas[nova] || {};
  const link = url || p.u;
  if (!link) return { ok: false, error: "Falta su enlace de Nova." };
  const j = await api(`/lists/${NOVA.conocer}/people`, { method: "POST", body: JSON.stringify({ linkedinUrls: [link] }) });
  return { ok: true, estado: "nova", lista: "ReiNet · quieren conocerte", respuesta: j.data || j, aviso: NOTE };
}
