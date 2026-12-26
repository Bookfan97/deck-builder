import { describe, expect, it } from "vitest";
import { openingHandOdds } from "./odds";

// 60-card test deck: a playset, a two-of, a one-of, and 53 fillers.
function sixty(variant: { name: string; count: number }[]) {
  const fillers = 60 - variant.reduce((s, c) => s + c.count, 0);
  return [...variant, { name: "Filler", count: fillers }];
}

describe("openingHandOdds", () => {
  it("matches the classic hypergeometric constants for a 60-card deck", () => {
    const tiers = openingHandOdds(
      sixty([
        { name: "Sol Ring", count: 4 },
        { name: "Swords to Plowshares", count: 2 },
        { name: "Black Lotus", count: 1 },
      ]),
    );
    const t4 = tiers.find((t) => t.count === 4)!;
    // 4-of in an opening 7: the well-known 39.9%.
    expect(t4.inOpening).toBeCloseTo(0.3995, 3);
    // Opening 7 plus three draws (first ten cards seen).
    expect(t4.inTen).toBeCloseTo(0.5277, 3);
    const t2 = tiers.find((t) => t.count === 2)!;
    expect(t2.inOpening).toBeCloseTo(0.22147, 4);
    const t1 = tiers.find((t) => t.count === 1)!;
    // Exact: P(seen at least one of a singleton) = H / D.
    expect(t1.inOpening).toBeCloseTo(7 / 60, 6);
    expect(t1.inTen).toBeCloseTo(10 / 60, 6);
  });

  it("groups by copy count, most copies first, names alphabetical", () => {
    const tiers = openingHandOdds(
      sixty([
        { name: "Beta", count: 1 },
        { name: "Alpha", count: 4 },
        { name: "Charlie", count: 4 },
        { name: "Delta", count: 2 },
      ]),
    );
    expect(tiers.map((t) => t.count)).toEqual([49, 4, 2, 1]); // 49 fillers lead
    expect(tiers.find((t) => t.count === 4)!.names).toEqual([
      "Alpha",
      "Charlie",
    ]);
  });

  it("guarantees the draw once the seen hand outgrows the misses", () => {
    // Ten cards seen from a ten-card deck: everything is seen.
    const tiers = openingHandOdds([
      { name: "Key", count: 4 },
      { name: "Filler", count: 6 },
    ]);
    expect(tiers[0].inTen).toBe(1);
    expect(tiers[0].inOpening).toBe(1);
  });

  it("skips zero counts and survives an empty deck", () => {
    expect(openingHandOdds([])).toEqual([]);
    expect(
      openingHandOdds([
        { name: "Ghost", count: 0 },
        { name: "Real", count: 4 },
      ]).map((t) => t.names),
    ).toEqual([["Real"]]);
  });
});
