import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";

// Strategy §4: base analysis (mana curve, balance) stays free forever. Static
// guard — the free analysis module and its renderer carry no billing code, so
// a future entitlement check fails here. (The Pro deep pass lives in
// lib/analysis/deep.ts and is gated at the render boundary, not in here.)
const FREE_FILES = [
  "lib/analysis/index.ts",
  "lib/analysis/odds.ts",
  "components/deck-stats.tsx",
];
const BILLING = /isPro|getEntitlement|deckCapFor|isAtDeckCap|CAP_MESSAGE|from ["']@\/lib\/billing|billing\//;

describe("base curve/balance never gated (strategy §4)", () => {
  it("contains no entitlement or cap references in the free analysis path", () => {
    const files = FREE_FILES.map((f) => path.join(process.cwd(), f));
    const offenders = files.filter((f) => BILLING.test(readFileSync(f, "utf8")));
    expect(offenders).toEqual([]);
  });
});
