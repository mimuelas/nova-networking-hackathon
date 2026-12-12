"use client";

import { useState } from "react";
import type { Answer, AskEvent } from "@/lib/types";

type Payer = { id: string; name: string; role: string; city: string; looking_for: string };

const CITE_LABEL: Record<string, string> = {
  looking_for: "lo que busca",
  can_offer: "lo que ofrece",
  replies_when: "qué le hace contestar",
  role: "su puesto",
  background: "su trayectoria",
  challenge: "su reto actual",
  goals: "sus objetivos",
  hiring: "si está contratando",
};

const DEFAULT_PAYER = "R017";

export function Ask({ payers, live }: { payers: Payer[]; live: boolean }) {
  const start = payers.find((p) => p.id === DEFAULT_PAYER) ?? payers[0];
  const [from, setFrom] = useState(start.id);
  const [request, setRequest] = useState(start.looking_for);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [keywords, setKeywords] = useState(false);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [draft, setDraft] = useState<{ to: string; text: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  function pick(id: string) {
    setFrom(id);
    const p = payers.find((x) => x.id === id);
    if (p) setRequest(p.looking_for);
  }

  function handle(event: AskEvent) {
    if (event.type === "mode") {
      setNote(event.note ?? null);
      setKeywords(event.mode === "keywords");
    }
    else if (event.type === "shortlist")
      setStatus(`He elegido ${event.count} representantes de ${event.of} a los que preguntar. Esperando sus respuestas…`);
    else if (event.type === "answer") setAnswers((prev) => [...prev, event.answer].sort((a, b) => Number(b.fits) - Number(a.fits)));
    else if (event.type === "draft") setDraft({ to: event.to, text: event.text });
    else if (event.type === "error") setError(event.message);
    else if (event.type === "done")
      setStatus(
        event.calls
          ? `Hecho en ${(event.ms / 1000).toFixed(1)} s, con ${event.calls} llamadas a Claude (${event.input_tokens + event.output_tokens} tokens).`
          : null,
      );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!request.trim() || busy) return;
    setBusy(true);
    setAnswers([]);
    setDraft(null);
    setError(null);
    setNote(null);
    setStatus("Leyendo la red…");
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request, from }),
      });
      if (!res.ok || !res.body) throw new Error((await res.json()).error ?? "No he podido preguntar.");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) if (line.trim()) handle(JSON.parse(line) as AskEvent);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setStatus(null);
    } finally {
      setBusy(false);
    }
  }

  const fits = answers.filter((a) => a.fits).length;

  return (
    <>
      <form onSubmit={submit} className="stack">
        <div>
          <label htmlFor="from">Quién pregunta</label>
          <select id="from" value={from} onChange={(e) => pick(e.target.value)}>
            {payers.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}, {p.role} ({p.city})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="request">A quién busca</label>
          <textarea id="request" value={request} onChange={(e) => setRequest(e.target.value)} maxLength={600} />
        </div>
        <button className="btn" disabled={busy || !request.trim()}>
          {busy ? "Preguntando…" : "Preguntar a los representantes"}
        </button>
        {!live ? (
          <p className="small muted">Claude aún no está conectado en este prototipo: verás una búsqueda por palabras, no respuestas.</p>
        ) : null}
      </form>

      {error ? <p className="error">{error}</p> : null}
      {note ? <p className="notice">{note}</p> : null}
      {status ? (
        <p className="small muted" role="status">
          {status}
        </p>
      ) : null}

      {answers.length ? (
        <section>
          <h2>{keywords ? `${answers.length} coincidencias por palabras` : `${fits} de ${answers.length} dicen que sí`}</h2>
          <div style={{ marginTop: "1rem" }}>
            {answers.map((a) => (
              <article key={a.id} className={a.fits ? "answer" : "answer no"}>
                <span className="verdict">{keywords ? "Coincide" : a.fits ? "Encaja" : "No encaja"}</span>
                <h3>{a.name}</h3>
                <p className="small muted">
                  {a.role}, {a.city}
                </p>
                <p>{a.reason}</p>
                {a.cites.length ? (
                  <p className="kv">
                    Se basa en <b>{a.cites.map((c) => CITE_LABEL[c] ?? c).join(", ")}</b>
                  </p>
                ) : null}
                {a.wants_in_return ? (
                  <p className="kv">
                    Qué gana: <b>{a.wants_in_return}</b>
                  </p>
                ) : null}
                {a.fits && a.path ? <p className="kv">{a.path}</p> : null}
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {draft ? (
        <section className="draft">
          <h3>Borrador de presentación para {draft.to}</h3>
          <p>{draft.text}</p>
          <p className="small muted">No se ha enviado nada. Solo sale si {draft.to} lo aprueba.</p>
        </section>
      ) : null}
    </>
  );
}
