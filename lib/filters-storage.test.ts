// Filter persistence rules (NDA-397): the restore/no-loop contract lives here.
import { describe, expect, it } from "vitest";

import {
  hasFacetKeys,
  readFilters,
  removeNamed,
  saveNamed,
  shouldRestore,
} from "./filters-storage";

describe("hasFacetKeys", () => {
  it("true only when a facet key carries a value", () => {
    expect(hasFacetKeys("?type=creature")).toBe(true);
    expect(hasFacetKeys("hpMin=90&game=pokemon")).toBe(true);
    expect(hasFacetKeys("?game=mtg&page=2&q=bolt")).toBe(false);
    expect(hasFacetKeys("")).toBe(false);
    expect(hasFacetKeys("type=")).toBe(false);
  });
});

describe("readFilters", () => {
  it("survives junk: null, bad JSON, wrong shapes", () => {
    expect(readFilters(null)).toBeNull();
    expect(readFilters("not json")).toBeNull();
    expect(readFilters('"a string"')).toBeNull();
    expect(readFilters('{"last": 42, "named": "nope"}')).toEqual({
      last: undefined,
      named: undefined,
    });
  });

  it("keeps well-formed entries and drops malformed named rows", () => {
    const stored = readFilters(
      JSON.stringify({
        last: "type=creature",
        named: [
          { name: "Burn", params: "type=sorcery" },
          { name: "", params: "type=x" },
          { name: "Broken" },
          { name: 7, params: "x" },
        ],
      }),
    );
    expect(stored?.last).toBe("type=creature");
    expect(stored?.named).toEqual([{ name: "Burn", params: "type=sorcery" }]);
  });
});

describe("shouldRestore (the no-loop contract)", () => {
  const stored = { last: "type=creature&rarity=rare" };

  it("restores only a completely bare visit", () => {
    expect(shouldRestore("", stored)).toBe("type=creature&rarity=rare");
  });

  it("never restores when any param is present (queries, games, Clear filters)", () => {
    expect(shouldRestore("?game=mtg", stored)).toBeNull(); // Clear filters' href
    expect(shouldRestore("?q=bolt", stored)).toBeNull();
    expect(shouldRestore("?page=2", stored)).toBeNull();
  });

  it("refuses a stale last without facet keys (no pointless loop)", () => {
    expect(shouldRestore("", { last: "game=mtg" })).toBeNull();
    expect(shouldRestore("", { last: "q=bolt" })).toBeNull();
    expect(shouldRestore("", null)).toBeNull();
  });
});

describe("named sets", () => {
  it("upserts by name and preserves last", () => {
    let stored = saveNamed(
      { last: "type=land" },
      { name: "Lands", params: "type=land" },
    );
    stored = saveNamed(stored, { name: "Burn", params: "type=sorcery" });
    stored = saveNamed(stored, { name: "Lands", params: "type=land&ci=r" });
    expect(stored.last).toBe("type=land");
    expect(stored.named?.map((n) => n.name)).toEqual(["Burn", "Lands"]);
    expect(stored.named?.find((n) => n.name === "Lands")?.params).toBe(
      "type=land&ci=r",
    );
  });

  it("removes one set, tolerating missing storage", () => {
    const after = removeNamed(saveNamed(null, { name: "A", params: "x" }), "A");
    expect(after.named).toEqual([]);
    expect(removeNamed(null, "ghost").named).toEqual([]);
  });
});
