// Client for the ReiNet data engine (Python, reinet/scripts/serve.py --publico).
// Server-side only: MOTOR_TOKEN must never reach the browser.
// Copy to web/lib/motor.ts and set MOTOR_URL and MOTOR_TOKEN in the environment.

type Card = {
  name: string;
  headline?: string | null;
  org?: string | null;
  location?: string | null;
  about?: string | null;
  skills?: string[];
  looking_for?: string | null;
  can_offer?: string | null;
};

export type Perfil = {
  nombre: string;
  rol?: string;
  empresa?: string;
  ciudad?: string;
  busca?: string[];
  ofrece?: string[];
  texto?: string;
};

const TIMEOUT_MS: Record<string, number> = {
  buscar_fuera: 30_000,
  enriquecer_perfil: 30_000,
  redactar_mensaje: 30_000,
  anuncios_marca: 60_000,
};

export function hasMotor(): boolean {
  return Boolean(process.env.MOTOR_URL && process.env.MOTOR_TOKEN);
}

/** A room card as the engine's free-standing profile. The engine reads the sector from rol, texto, busca and ofrece. */
export function perfilDe(card: Card): Perfil {
  return {
    nombre: card.name,
    rol: card.headline ?? undefined,
    empresa: card.org ?? undefined,
    ciudad: card.location?.split(",")[0]?.trim() || undefined,
    busca: card.looking_for ? [card.looking_for] : [],
    ofrece: card.can_offer ? [card.can_offer] : [],
    texto: [card.about, ...(card.skills ?? [])].filter(Boolean).join(". ").slice(0, 2000),
  };
}

/** Runs one engine tool and returns its result. Throws with the engine's own message on a 4xx. */
export async function motor<T = Record<string, unknown>>(name: string, args: Record<string, unknown>): Promise<T> {
  if (!hasMotor()) throw new Error("The data engine is not connected (MOTOR_URL, MOTOR_TOKEN).");
  const res = await fetch(`${process.env.MOTOR_URL!.replace(/\/$/, "")}/api/tool`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.MOTOR_TOKEN}` },
    body: JSON.stringify({ name, arguments: args }),
    signal: AbortSignal.timeout(TIMEOUT_MS[name] ?? 20_000),
    cache: "no-store",
  });
  const json = (await res.json().catch(() => null)) as { result?: T; error?: string } | null;
  if (!res.ok || !json?.result) throw new Error(json?.error ?? `The data engine answered ${res.status}.`);
  return json.result;
}

/** True when the result carries real data. Otherwise show result.nota instead of the list. */
export function isLive(result: { modo?: string }): boolean {
  return /^(live|cached)/.test(result.modo ?? "");
}
