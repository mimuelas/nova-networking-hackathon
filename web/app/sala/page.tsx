import { Gate } from "@/components/gate";
import { roomAllowed } from "@/lib/access";
import { room } from "@/lib/data";
import { PeopleList } from "./people-list";

export const dynamic = "force-dynamic";

export default async function Sala() {
  if (!(await roomAllowed())) return <Gate />;
  const people = room().map((p) => ({
    id: p.id,
    name: p.name,
    avatar_url: p.avatar_url,
    detail: p.role === "judge" ? `Jurado, ${p.org}` : (p.team ?? "Sin equipo"),
  }));
  return (
    <>
      <section className="stack" style={{ paddingTop: "0.6rem" }}>
        <h1>¿Quién eres?</h1>
        <p className="muted">Busca tu nombre. Tu representante ya ha hecho los deberes con lo que es público de ti.</p>
      </section>
      <PeopleList people={people} />
    </>
  );
}
