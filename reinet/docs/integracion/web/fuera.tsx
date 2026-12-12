// Copy to web/app/sala/[id]/fuera.tsx and render <Fuera me={{ id: person.id }} /> in page.tsx, below <Suggestions />.
// Class names follow the ones page.tsx already uses (says, facts, src, notice, small, muted): adjust to globals.css.
"use client";

import { useState } from "react";

type Person = { name: string; headline: string | null; reason: string; facts: { dato: string; fuente: string }[]; url: string };
type Draft = { text: string; used: string[]; warning: string | null };

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "No ha funcionado.");
  return data as T;
}

export function Fuera({ me }: { me: { id: string } }) {
  const [people, setPeople] = useState<Person[] | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function search() {
    setBusy("search");
    setError(null);
    try {
      const lookingFor = window.localStorage.getItem(`reinet:looking:${me.id}`) ?? "";
      const data = await post<{ people: Person[]; notice: string | null }>("/api/fuera", { id: me.id, looking_for: lookingFor });
      setPeople(data.people);
      setNotice(data.notice);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(null);
    }
  }

  async function draft(url: string) {
    setBusy(url);
    setError(null);
    try {
      const data = await post<Draft>("/api/borrador", { id: me.id, url });
      setDrafts((d) => ({ ...d, [url]: data }));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(null);
    }
  }

  return (
    <section className="says">
      <h2>Fuera de esta sala</h2>
      <p>Si me lo pides, busco en la web pública a gente de fuera que encaje con lo que buscas. Lo leo ahora y no lo guardo.</p>
      <button onClick={search} disabled={busy !== null}>
        {busy === "search" ? "Buscando…" : people ? "Buscar otra vez" : "Buscar fuera de la sala"}
      </button>
      {error && <p className="notice">{error}</p>}
      {people && people.length === 0 && <p className="notice">No ha salido nadie con un motivo que pueda enseñarte.</p>}
      {people?.map((p) => (
        <article key={p.url}>
          <h3>{p.name}</h3>
          <p className="small muted">{p.headline}</p>
          <p>{p.reason}</p>
          <ul className="facts">
            {p.facts.map((f, i) => (
              <li key={i}>
                <span>{f.dato}</span>
                <span className="src">{f.fuente}</span>
              </li>
            ))}
          </ul>
          <button onClick={() => draft(p.url)} disabled={busy !== null}>
            {busy === p.url ? "Leyendo y escribiendo…" : drafts[p.url] ? "Escribirlo otra vez" : "Escribir un primer mensaje"}
          </button>{" "}
          <a href={p.url} target="_blank" rel="noopener noreferrer">
            Perfil público
          </a>
          {drafts[p.url] && (
            <>
              <p>{drafts[p.url].text}</p>
              {drafts[p.url].warning && <p className="notice">Revísalo antes de enviar. {drafts[p.url].warning}</p>}
              <p className="small muted">Lo envías tú, no ReiNet. Desde aquí no sale nada.</p>
            </>
          )}
        </article>
      ))}
      {notice && <p className="small muted">{notice}</p>}
    </section>
  );
}
