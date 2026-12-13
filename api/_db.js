// Server-side access to the Supabase database, shared by the agent and the match requests.
// Not a route (files starting with "_" are skipped by Vercel).

// Links sent to other people (e.g. an invitation) always point to the published app, never to localhost.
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
