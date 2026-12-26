import { renderToStaticMarkup } from "react-dom/server";
import { createElement as h } from "react";
import { describe, expect, it } from "vitest";
import { DeckStats } from "@/components/deck-stats";
import type { StatsCard } from "@/components/deck-stats";

const mtg = [
  { id: "a", name: "Sol Ring", count: 4, subtitle: "Artifact" },
  { id: "b", name: "Plains", count: 56, subtitle: "Land" },
] as unknown as StatsCard[];

describe("opening hand odds rendering (free analysis path)", () => {
  it("shows grouped odds for an MTG deck inside DeckStats", () => {
    const html = renderToStaticMarkup(
      h(DeckStats, { game: "mtg", cards: mtg }),
    );
    expect(html).toContain("Opening hand odds");
    expect(html).toContain("4 copies");
    expect(html).toContain("Sol Ring");
    // 4-of in a 60-card opener: the classic 39.9%.
    expect(html).toContain("39.9% in 7");
  });

  it("stays quiet for Pokémon (prizes are not modelled yet)", () => {
    const html = renderToStaticMarkup(
      h(DeckStats, { game: "pokemon", cards: mtg }),
    );
    expect(html).not.toContain("Opening hand odds");
  });
});
