"use client";

import { useEffect, useState } from "react";
import { Intro } from "@/components/intro";
import type { Match } from "@/lib/types";

type Me = { id: string; name: string; avatar_url: string | null };

export function Suggestions({
  me,
  initial,
  avatars,
  live,
}: {
  me: Me;
  initial: Match[];
  avatars: Record<string, string | null>;
  live: boolean;
}) {
  const key = `reinet:looking:${me.id}`;
  const [text, setText] = useState("");
  const [matches, setMatches] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [asked, setAsked] = useState(false);

  // What the person told their representative stays on their own phone.
  useEffect(() => {
    const saved = window.localStorage.getItem(key);
    if (saved) setText(saved);
  }, [key]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || busy) return;
    setBusy(true);
    setError(null);
    window.localStorage.setItem(key, text);
    try {
      const res = await fetch("/api/room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: me.id, looking_for: text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "No he podido recalcular.");
      setMatches(data.matches);
      setAsked(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <section>
        <form onSubmit={submit} className="stack">
          <label htmlFor="looking">Lo que no puedo saber: ¿qué buscas ahora?</label>
          <textarea
            id="looking"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Por ejemplo: un socio técnico, mis primeros clientes, alguien que ya haya levantado una ronda…"
            maxLength={400}
          />
          <button className="btn" disabled={busy || !text.trim()}>
            {busy ? "Buscando en la sala…" : "Buscar con quién hablar"}
          </button>
          {!live ? <p className="small muted">Claude aún no está conectado en este prototipo: de momento solo cruzo datos.</p> : null}
          {error ? <p className="error">{error}</p> : null}
        </form>
      </section>

      <section>
        <h2>Con quién hablar antes de irte</h2>
        <p className="small muted" style={{ margin: "0.4rem 0 1rem" }}>
          {asked
            ? "Elegidas con lo que me acabas de contar."
            : "De momento solo he cruzado datos: dónde habéis estudiado, trabajado o coincidido. Cuéntame qué buscas y afino."}
        </p>
        {matches.length ? (
          matches.map((m) => (
            <Intro key={m.id} me={me} other={{ ...m, avatar_url: avatars[m.id] }} reason={m.reason} />
          ))
        ) : (
          <p className="notice">Con lo público no me basta para proponerte a nadie. Dime qué buscas y lo intento de nuevo.</p>
        )}
      </section>
    </>
  );
}
