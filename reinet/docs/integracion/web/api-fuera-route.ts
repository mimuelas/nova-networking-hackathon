// Copy to web/app/api/fuera/route.ts
// People outside the room for one room person. The engine decides who and why; nothing is stored.
import { roomAllowed } from "@/lib/access";
import { roomPerson } from "@/lib/data";
import { hasMotor, isLive, motor, perfilDe } from "@/lib/motor";

export const maxDuration = 60;

const GOALS = new Set(["contratar", "vender", "socio", "inversion"]);

type Found = {
  modo: string;
  nota?: string;
  aviso?: string;
  gente: { nombre: string; titular: string | null; por_que: string; motivos: { dato: string; fuente: string }[]; url: string }[];
};

export async function POST(req: Request) {
  if (!(await roomAllowed())) return Response.json({ error: "Escanea el QR de la sala para entrar." }, { status: 403 });
  const body = (await req.json()) as { id?: string; goal?: string; looking_for?: string };
  const person = body.id ? roomPerson(body.id) : undefined;
  if (!person) return Response.json({ error: "No encuentro tu ficha." }, { status: 400 });
  if (!hasMotor()) return Response.json({ error: "La búsqueda fuera de la sala no está conectada todavía." }, { status: 503 });

  const lookingFor = (body.looking_for ?? "").trim().slice(0, 400);
  const perfil = perfilDe({ ...person, looking_for: lookingFor || person.looking_for });
  const args: Record<string, unknown> = { perfil, limite: 5 };
  if (body.goal && GOALS.has(body.goal)) args.objetivo = body.goal;

  try {
    const found = await motor<Found>("buscar_fuera", args);
    if (!isLive(found)) return Response.json({ error: found.nota ?? "No he podido buscar fuera de la sala." }, { status: 503 });
    // puntos stays on the server: the brand book wants no score on screen.
    const people = found.gente.map((g) => ({ name: g.nombre, headline: g.titular, reason: g.por_que, facts: g.motivos, url: g.url }));
    return Response.json({ people, notice: found.aviso ?? null });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    // The card names no sector the engine knows and the person has not said what they look for.
    if (message.startsWith("perfil:")) return Response.json({ error: "Cuéntame antes qué buscas y busco fuera con eso." }, { status: 422 });
    return Response.json({ error: message }, { status: 502 });
  }
}
