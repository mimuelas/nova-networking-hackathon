import { notFound } from "next/navigation";
import { Avatar } from "@/components/avatar";
import { Gate } from "@/components/gate";
import { roomAllowed } from "@/lib/access";
import { hasModel } from "@/lib/claude";
import { room, roomPerson } from "@/lib/data";
import { Suggestions } from "./suggestions";

export const dynamic = "force-dynamic";

export default async function Person({ params }: { params: Promise<{ id: string }> }) {
  if (!(await roomAllowed())) return <Gate />;
  const { id } = await params;
  const person = roomPerson(id);
  if (!person) notFound();
  const first = person.name.split(" ")[0];
  const avatars = Object.fromEntries(room().map((p) => [p.id, p.avatar_url]));
  return (
    <>
      <section className="who">
        <Avatar name={person.name} url={person.avatar_url} big />
        <div>
          <h1 style={{ fontSize: "var(--step-2)" }}>{person.name}</h1>
          <p className="small muted">{person.headline}</p>
        </div>
      </section>

      <section className="says">
        <h2>Soy tu representante, {first}</h2>
        <p>
          Esto es lo que sé de ti y de dónde lo he sacado. Todo es público; no he leído nada privado ni he escrito a nadie en tu
          nombre.
        </p>
        {person.facts.length ? (
          <ul className="facts">
            {person.facts.map((f, i) => (
              <li key={i}>
                <span>{f.text}</span>
                <span className="src">{f.source.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="notice">De ti casi no hay nada público. Cuéntame abajo qué buscas y trabajo con eso.</p>
        )}
      </section>

      <Suggestions
        me={{ id: person.id, name: person.name, avatar_url: person.avatar_url }}
        initial={person.matches}
        avatars={avatars}
        live={hasModel()}
      />
    </>
  );
}
