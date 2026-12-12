import { roomAllowed } from "@/lib/access";
import { hasModel, roomMatches, type Usage } from "@/lib/claude";
import { room, roomPerson } from "@/lib/data";

export const maxDuration = 60;

export async function POST(req: Request) {
  if (!(await roomAllowed())) return Response.json({ error: "Escanea el QR de la sala para entrar." }, { status: 403 });
  const body = (await req.json()) as { id?: string; looking_for?: string };
  const person = body.id ? roomPerson(body.id) : undefined;
  const lookingFor = (body.looking_for ?? "").trim().slice(0, 400);
  if (!person || !lookingFor) return Response.json({ error: "Cuenta qué buscas ahora." }, { status: 400 });
  if (!hasModel()) {
    return Response.json({ error: "Claude no está conectado todavía: no puedo recalcular con lo que me has contado." }, { status: 503 });
  }
  const usage: Usage = { calls: 0, input_tokens: 0, output_tokens: 0 };
  const started = Date.now();
  try {
    const matches = await roomMatches(person, lookingFor, room(), usage);
    return Response.json({ matches, ms: Date.now() - started });
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : String(err) }, { status: 502 });
  }
}
