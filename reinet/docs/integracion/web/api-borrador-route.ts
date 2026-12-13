// Copy to web/app/api/borrador/route.ts
// First message to someone outside the room, drafted by Claude in the engine from cited facts only. Nothing is sent.
import { roomAllowed } from "@/lib/access";
import { roomPerson } from "@/lib/data";
import { hasMotor, motor, perfilDe } from "@/lib/motor";

export const maxDuration = 60;

type Draft = { modo: string; mensaje: string | null; datos_usados?: string[]; aviso?: string | null; nota?: string | null };

export async function POST(req: Request) {
  if (!(await roomAllowed())) return Response.json({ error: "Escanea el QR de la sala para entrar." }, { status: 403 });
  const body = (await req.json()) as { id?: string; url?: string; goal?: string };
  const person = body.id ? roomPerson(body.id) : undefined;
  const url = (body.url ?? "").trim();
  if (!person || !/^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/in\/[^/?#]+\/?$/i.test(url)) {
    return Response.json({ error: "Falta la persona a la que escribir." }, { status: 400 });
  }
  if (!hasMotor()) return Response.json({ error: "El redactor no está conectado todavía." }, { status: 503 });
  try {
    const draft = await motor<Draft>("redactar_mensaje", { perfil: perfilDe(person), url, objetivo: body.goal, idioma: "es" });
    if (!draft.mensaje) return Response.json({ error: draft.nota ?? "No hay datos suficientes para escribirle." }, { status: 422 });
    return Response.json({ text: draft.mensaje, used: draft.datos_usados ?? [], warning: draft.aviso ?? null });
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : String(err) }, { status: 502 });
  }
}
