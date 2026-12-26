// Card-level format badges (NDA-394): the detail page reads the same
// per-card data the deck validators consume.
import { describe, expect, it } from "vitest";

import { mtgFormatBadges, pokemonStandardBadge } from "./index";

describe("mtgFormatBadges", () => {
  it("returns nothing without a legalities map", () => {
    expect(mtgFormatBadges(undefined)).toEqual([]);
    expect(mtgFormatBadges({})).toEqual([]);
  });

  it("badges every supported format from a full map", () => {
    const badges = mtgFormatBadges({
      standard: "legal",
      pioneer: "legal",
      modern: "legal",
    });
    expect(badges.map((b) => b.format)).toEqual([
      "standard",
      "pioneer",
      "modern",
    ]);
    expect(badges.every((b) => b.legal)).toBe(true);
    expect(badges.every((b) => b.reason === undefined)).toBe(true);
  });

  it("marks non-legal statuses illegal with a visible reason", () => {
    const badges = mtgFormatBadges({
      standard: "not_legal",
      pioneer: "banned",
      modern: "legal",
    });
    const standard = badges.find((b) => b.format === "standard")!;
    expect(standard.legal).toBe(false);
    expect(standard.reason).toBe("This printing is not legal.");
    expect(badges.find((b) => b.format === "pioneer")!.reason).toBe(
      "This printing is banned.",
    );
    expect(badges.find((b) => b.format === "modern")!.legal).toBe(true);
  });

  it("skips formats with no status at all", () => {
    expect(mtgFormatBadges({ modern: "legal" })).toEqual([
      { format: "modern", legal: true },
    ]);
  });
});

describe("pokemonStandardBadge", () => {
  it("accepts every mark in the current Standard window, case-insensitively", () => {
    for (const mark of ["H", "I", "J", "j"]) {
      expect(pokemonStandardBadge(mark)).toEqual({
        format: "standard",
        legal: true,
      });
    }
  });

  it("rotated-out marks are illegal with the rotation reason", () => {
    expect(pokemonStandardBadge("G")).toEqual({
      format: "standard",
      legal: false,
      reason: "Regulation mark G has rotated out of Standard.",
    });
    expect(pokemonStandardBadge("D")!.legal).toBe(false);
  });

  it("no captured mark renders no badge (validator stays permissive)", () => {
    expect(pokemonStandardBadge(undefined)).toBeNull();
    expect(pokemonStandardBadge(null)).toBeNull();
    expect(pokemonStandardBadge("")).toBeNull();
  });
});
