import { describe, it, expect } from "vitest";
import { extractKeywords, buildSuggestQuery } from "./index";

describe("extractKeywords", () => {
  it("returns the most frequent keywords, capped at 3", () => {
    const texts = [
      "Create two 1/1 token creatures. Sacrifice a creature: draw a card.",
      "Tokens you control get +1/+1.",
      "Exile target permanent.",
    ];
    expect(extractKeywords(texts)).toEqual(["token", "sacrifice", "exile"]);
  });

  it("matches whole words only (drawbridge does not match draw)", () => {
    expect(extractKeywords(["Open the drawbridge."])).toEqual([]);
  });

  it("is case-insensitive", () => {
    expect(extractKeywords(["SACRIFICE a permanent."])).toEqual(["sacrifice"]);
  });

  it("returns empty for empty input", () => {
    expect(extractKeywords([])).toEqual([]);
    expect(extractKeywords(["", "no relevant text here"])).toEqual([]);
  });
});

describe("buildSuggestQuery", () => {
  it("builds an OR query restricted to Standard", () => {
    expect(buildSuggestQuery(["token", "sacrifice"])).toBe(
      "(o:token or o:sacrifice) f:standard",
    );
  });

  it("drops keywords outside the allowlist", () => {
    expect(buildSuggestQuery(["token", "evil-query-syntax"])).toBe(
      "(o:token) f:standard",
    );
  });

  it("returns empty when nothing valid remains", () => {
    expect(buildSuggestQuery([])).toBe("");
    expect(buildSuggestQuery(["nope"])).toBe("");
  });
});
