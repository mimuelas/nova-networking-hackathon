// ReiNet front <-> Supabase: sign-in, and the account data that used to live only in this browser
// (who you are in the app, onboarding, deck progress, coach marks, sent messages).
// Loaded before app.js; exposes window.ReiNetDB. Schema and rules: supabase/README.md.
//
//   await ReiNetDB.ready            -> { account, messages } of the signed-in user, or null
//   await ReiNetDB.token()          -> Supabase access token for `Authorization: Bearer`, or null
//   ReiNetDB.account()              -> the accounts row ({ id, email, name, picture, app_pid, person_id, ... }) or null
//
// If Supabase cannot be reached the app keeps working with what it has in this browser.
window.ReiNetDB = (() => {
  // Project "reinet". The anon key is public by design: row level security decides what it can read.
  const URL = "https://aviyhhabuudbnuqrakjp.supabase.co";
  const ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF2aXloaGFidXVkYm51cXJha2pwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcxMDY0MTgsImV4cCI6MjExMjY4MjQxOH0.rcBzi__rk8ieogroIozoSj09jOM5Jxop-ZjqN_S8Y7I";
  const sb = window.supabase
    ? window.supabase.createClient(URL, ANON, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } })
    : null;

  let account = null;
  const saved = { onboarding: "{}", progress: "{}", tips: "{}" };   // JSON of what the database holds
  const ids = new WeakMap();                                         // sent entry -> messages.id, "saving" or a failure count
  let writing = false;

  const within = (promise, ms) => Promise.race([promise, new Promise((resolve) => setTimeout(() => resolve(null), ms))]);

  // The account row and the messages of whoever is signed in.
  async function load(uid) {
    const [acc, msgs] = await Promise.all([
      sb.from("accounts").select("*").eq("id", uid).maybeSingle(),
      sb.from("messages").select("id,payload").order("sent_at"),
    ]);
    if (acc.error || !acc.data) { account = null; return null; }
    account = acc.data;
    for (const k of Object.keys(saved)) saved[k] = JSON.stringify(account[k] || {});
    const messages = (msgs.data || []).map((m) => { const entry = m.payload || {}; ids.set(entry, m.id); return entry; });
    sb.from("accounts").update({ last_seen_at: new Date().toISOString() }).eq("id", uid).then(() => {});
    return { account, messages };
  }

  const ready = (async () => {
    if (!sb) return null;
    const { data } = await sb.auth.getSession();
    if (!data || !data.session) return null;
    const snap = await load(data.session.user.id);
    if (!snap) await sb.auth.signOut({ scope: "local" });           // the user no longer exists
    return snap;
  })().catch(() => null);

  async function token() {
    if (!sb) return null;
    const { data } = await sb.auth.getSession();
    return data && data.session ? data.session.access_token : null;
  }

  // Google hands the page an ID token that carries the hash of a nonce; Supabase gets the nonce itself.
  async function nonce() {
    const raw = Array.from(crypto.getRandomValues(new Uint8Array(24)), (b) => b.toString(16).padStart(2, "0")).join("");
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
    return { raw, hashed: Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("") };
  }

  // Sign in with the Google ID token. Resolves to { account, messages } or null if it failed.
  async function google(idToken, rawNonce) {
    if (!sb) return null;
    const { data, error } = await sb.auth.signInWithIdToken({ provider: "google", token: idToken, nonce: rawNonce });
    if (error || !data.user) { console.warn("ReiNetDB: Google sign-in failed", error && error.message); return null; }
    return load(data.user.id);
  }

  // Entering by picking a name: an anonymous account, so onboarding and messages are kept too.
  // Calls made while one is being opened share it; a stored account whose session is gone opens a new one.
  let opening = null;
  async function anonymous(name) {
    if (!sb) return null;
    if (opening) return opening;
    opening = (async () => {
      const { data: cur } = await sb.auth.getSession();
      if (account && cur && cur.session) return account;
      account = null;
      const { data, error } = await sb.auth.signInAnonymously({ options: { data: { name: name || "" } } });
      if (error || !data.user) { console.warn("ReiNetDB: anonymous sign-in failed", error && error.message); return null; }
      const snap = await load(data.user.id);
      return snap && snap.account;
    })().catch(() => null).finally(() => { opening = null; });
    return opening;
  }

  // The server refused the token (expired, or the user was deleted): drop it and open a new anonymous account.
  async function renew(name) {
    if (!sb) return null;
    if (opening) return opening;
    account = null;
    await sb.auth.signOut({ scope: "local" }).catch(() => {});
    return anonymous(name);
  }

  // Someone who picks another name before finishing onboarding: the anonymous account takes the new name.
  function rename(name) {
    if (!sb || !account || account.email || account.name === name) return;
    account.name = name;
    sb.from("accounts").update({ name }).eq("id", account.id).then(() => {}, () => {});
  }

  // The profile the person chose in the app; the database resolves the people row from it.
  function bind(pid) {
    if (!sb || !account || account.app_pid === pid) return;
    account.app_pid = pid;
    sb.from("accounts").update({ app_pid: pid }).eq("id", account.id).select("person_id").maybeSingle()
      .then(({ data }) => { if (data && account) account.person_id = data.person_id; });
  }

  // Called often by the app with its current state: writes only what changed since the last write.
  function save(state, sent) {
    if (!sb || !account) return;
    const body = {}, next = {};
    for (const k of Object.keys(saved)) {
      const json = JSON.stringify(state[k] || {});
      if (json !== saved[k]) { body[k] = state[k] || {}; next[k] = json; }
    }
    if (Object.keys(body).length && !writing) {
      writing = true;
      sb.from("accounts").update(body).eq("id", account.id)
        .then(({ error }) => { if (!error) Object.assign(saved, next); }, () => {})
        .then(() => { writing = false; });
    }
    for (const entry of sent || []) {
      const mark = ids.get(entry);
      if (typeof mark === "string" || mark >= 3) continue;         // stored, being stored, or failed three times
      ids.set(entry, "saving");
      sb.from("messages").insert({
        app_pid: String(entry.pid || account.app_pid || ""), kind: entry.kind,
        to_ref: entry.id || entry.card || null, to_name: entry.name || null, detail: entry.sub || null, payload: entry,
      }).select("id").single()
        .then(({ data, error }) => ids.set(entry, error || !data ? (mark || 0) + 1 : data.id), () => ids.set(entry, (mark || 0) + 1));
    }
  }

  async function signOut() {
    account = null;
    if (sb) await sb.auth.signOut({ scope: "local" }).catch(() => {});
  }

  // "Reiniciar": empties what the account keeps (profile, onboarding, progress, messages) and signs out.
  async function reset() {
    if (sb && account) {
      const id = account.id;
      await within(Promise.all([
        sb.from("messages").delete().eq("account_id", id),
        sb.from("accounts").update({ app_pid: null, onboarding: {}, progress: {}, tips: {} }).eq("id", id),
      ]).catch(() => {}), 4000);
    }
    await signOut();
  }

  return { ready: within(ready, 5000), token, account: () => account, nonce, google, anonymous, renew, rename, bind, save, signOut, reset, client: sb };
})();
