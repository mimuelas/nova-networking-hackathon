import type { NetworkCard } from "./types";

// Keyword retrieval over the dataset cards. It is the baseline the representatives
// are compared against, and what the app shows (labelled) when no model is available.

const STOP = new Set(
  "a al algo ante busco buscando como con de del el en es esta este la las lo los me mi mis para por que quien quiero se sin sobre su sus un una uno y o".split(" "),
);

export function tokens(text: string): string[] {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 2 && !STOP.has(t));
}

function fields(card: NetworkCard): [string, number][] {
  return [
    [card.role, 3],
    [card.sector, 2],
    [card.can_offer.join(" "), 3],
    [card.mentoring_topic ?? "", 2],
    [card.background, 1],
    [card.situation_detail, 1],
    [card.experience.map((e) => `${e.role} ${e.about}`).join(" "), 1],
  ];
}

export function keywordSearch(request: string, cards: NetworkCard[], limit: number): { card: NetworkCard; score: number }[] {
  const wanted = new Set(tokens(request));
  return cards
    .map((card) => {
      let score = 0;
      for (const [text, weight] of fields(card)) {
        const seen = new Set(tokens(text));
        for (const t of wanted) if (seen.has(t)) score += weight;
      }
      return { card, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
