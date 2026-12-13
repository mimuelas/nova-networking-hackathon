// Who is calling. Same rule as signed_in() in api/_motor.py: when Supabase auth is configured, the request
// must carry `Authorization: Bearer <supabase access token>`, checked against Supabase itself.
// REINET_OPEN_API=1 switches the check off (local development only).
// Not a route (files starting with "_" are skipped by Vercel).

export async function caller(req) {
  const url = process.env.SUPABASE_URL, anon = process.env.SUPABASE_ANON_KEY;
  const auth = req.headers.authorization || "";
  const open = process.env.REINET_OPEN_API === "1" || !(url && anon);
  if (!auth.startsWith("Bearer ")) return { ok: open, user: null, auth: "" };
  if (!(url && anon)) return { ok: true, user: null, auth };
  try {
    const r = await fetch(url.replace(/\/$/, "") + "/auth/v1/user", {
      headers: { Authorization: auth, apikey: anon }, signal: AbortSignal.timeout(8000),
    });
    if (r.ok) { const u = await r.json(); return { ok: true, user: { id: u.id, email: u.email || "", anonymous: !!u.is_anonymous }, auth }; }
  } catch { /* Supabase unreachable: treated as not signed in */ }
  return { ok: open, user: null, auth: "" };
}
