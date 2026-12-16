// Deck exports — dialects users shuttle lists through other tools with.
// Round-trip fidelity is the quality bar: parse(export(x)) must equal x
// (see lib/export/export.test.ts).

import type { StoredCard } from "@/lib/decks";

function mtgLine(c: StoredCard): string {
  let line = `${c.count} ${c.name}`;
  if (c.set) {
    line += ` (${c.set})${c.collectorNumber ? ` ${c.collectorNumber}` : ""}`;
  }
  if (c.foil) line += " *F*";
  return line;
}

/** Plain-text interchange: `4 Name (SET) collector` per line. */
export function exportMtgText(cards: StoredCard[]): string {
  return cards.map(mtgLine).join("\n");
}

const PTCGL_ORDER = ["Pokémon", "Trainer", "Energy"] as const;

function sectionOf(card: StoredCard): string {
  const head = card.subtitle?.split(" — ")[0] ?? "";
  return (PTCGL_ORDER as readonly string[]).includes(head) ? head : "Trainer";
}

/**
 * PTCGL clipboard format — sectioned, space-separated set codes, trailing
 * Total Cards line. This is what Limitless and RK9 accept verbatim.
 */
export function exportPokemonText(cards: StoredCard[]): string {
  const groups = new Map<string, StoredCard[]>();
  for (const card of cards) {
    const section = sectionOf(card);
    const list = groups.get(section) ?? [];
    list.push(card);
    groups.set(section, list);
  }

  const lines: string[] = [];
  let total = 0;
  for (const section of PTCGL_ORDER) {
    const list = groups.get(section);
    if (!list || list.length === 0) continue;
    const sectionTotal = list.reduce((sum, c) => sum + c.count, 0);
    total += sectionTotal;
    lines.push(`${section}: ${sectionTotal}`);
    for (const c of list) {
      let line = `${c.count} ${c.name}`;
      if (c.set) line += ` ${c.set}${c.collectorNumber ? ` ${c.collectorNumber}` : ""}`;
      if (c.foil) line += " PH";
      lines.push(line);
    }
  }
  lines.push(`Total Cards: ${total}`);
  return lines.join("\n");
}

/** Full-fidelity backup. */
export function exportJson(deck: {
  name: string;
  game: string;
  cards: StoredCard[];
}): string {
  return JSON.stringify(
    { name: deck.name, game: deck.game, cards: deck.cards },
    null,
    2,
  );
}
