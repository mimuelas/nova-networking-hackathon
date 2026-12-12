"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Avatar } from "@/components/avatar";

type Row = { id: string; name: string; avatar_url: string | null; detail: string };

const plain = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function PeopleList({ people }: { people: Row[] }) {
  const [query, setQuery] = useState("");
  const shown = useMemo(() => {
    const q = plain(query.trim());
    return q ? people.filter((p) => plain(`${p.name} ${p.detail}`).includes(q)) : people;
  }, [people, query]);
  return (
    <section>
      <input
        className="search"
        type="search"
        placeholder="Tu nombre o tu equipo"
        aria-label="Buscar por nombre o equipo"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <ul className="people">
        {shown.map((p) => (
          <li key={p.id}>
            <Link href={`/sala/${p.id}`}>
              <Avatar name={p.name} url={p.avatar_url} />
              <span>
                <span className="name">{p.name}</span>
                <span className="small muted" style={{ display: "block" }}>
                  {p.detail}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {shown.length === 0 ? <p className="muted">No hay nadie con ese nombre en la lista de la sala.</p> : null}
    </section>
  );
}
