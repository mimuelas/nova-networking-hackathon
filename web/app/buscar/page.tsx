import { hasModel } from "@/lib/claude";
import { network } from "@/lib/data";
import { Ask } from "./ask";

export const dynamic = "force-dynamic";

const PAYERS = new Set(["Fundador/a o socio/a", "Autónomo/a o freelance"]);

export default function Buscar() {
  const people = network();
  const payers = people
    .filter((p) => PAYERS.has(p.situation))
    .map((p) => ({ id: p.id, name: p.name, role: p.role, city: p.city, looking_for: p.looking_for }));
  return (
    <>
      <section className="stack" style={{ paddingTop: "0.6rem" }}>
        <h1>¿A quién quieres llegar?</h1>
        <p className="muted">
          No escribes a la persona. Preguntas, y los representantes de las {people.length} personas de la red contestan por ellas:
          sí o no, y por qué.
        </p>
      </section>
      <Ask payers={payers} live={hasModel()} />
      <p className="small muted">
        Las {people.length} personas son las del dataset del reto: perfiles anónimos con respuestas simuladas.
      </p>
    </>
  );
}
