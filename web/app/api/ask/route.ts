import { introPath, network, networkPerson } from "@/lib/data";
import { draftIntro, hasModel, representativeReply, shortlist, type Usage } from "@/lib/claude";
import { keywordSearch } from "@/lib/search";
import type { AskEvent } from "@/lib/types";

export const maxDuration = 120;

const ASK_UP_TO = 8;

export async function POST(req: Request) {
  const body = (await req.json()) as { request?: string; from?: string };
  const request = (body.request ?? "").trim().slice(0, 600);
  if (!request) return Response.json({ error: "Escribe a quién buscas." }, { status: 400 });
  const from = body.from ? (networkPerson(body.from) ?? null) : null;
  const cards = network().filter((c) => c.id !== from?.id);
  const started = Date.now();
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: AskEvent) => controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
      const usage: Usage = { calls: 0, input_tokens: 0, output_tokens: 0 };
      try {
        if (!hasModel()) {
          // No model configured: say so and show what a plain keyword search finds.
          send({ type: "mode", mode: "keywords", note: "Claude no está conectado: esto es una búsqueda por palabras, sin representantes." });
          for (const { card } of keywordSearch(request, cards, ASK_UP_TO)) {
            send({
              type: "answer",
              answer: {
                id: card.id, name: card.name, role: card.role, city: card.city, fits: true,
                reason: `Coincide por palabras con su perfil. Busca: ${card.looking_for}`,
                cites: [], wants_in_return: "", path: from ? introPath(from.id, card.id) : null,
              },
            });
          }
        } else {
          send({ type: "mode", mode: "representatives" });
          const ids = await shortlist(request, cards, ASK_UP_TO, usage);
          send({ type: "shortlist", count: ids.length, of: cards.length, ms: Date.now() - started });
          const fits: { id: string; reason: string; path: string | null }[] = [];
          await Promise.all(
            ids.map(async (id) => {
              const card = networkPerson(id)!;
              const reply = await representativeReply(request, from, card, usage);
              const path = from ? introPath(from.id, id) : null;
              if (reply.fits) fits.push({ id, reason: reply.reason, path });
              send({ type: "answer", answer: { id, name: card.name, role: card.role, city: card.city, ...reply, path } });
            }),
          );
          // Draft the introduction for the best fit, in the order the coordinator ranked them.
          const best = ids.map((id) => fits.find((f) => f.id === id)).find(Boolean);
          if (best) {
            const to = networkPerson(best.id)!;
            send({ type: "draft", to: to.name, text: await draftIntro(request, from, to, best.reason, best.path, usage) });
          }
        }
        send({ type: "done", ms: Date.now() - started, ...usage });
      } catch (err) {
        send({ type: "error", message: err instanceof Error ? err.message : String(err) });
      } finally {
        controller.close();
      }
    },
  });
  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" } });
}
