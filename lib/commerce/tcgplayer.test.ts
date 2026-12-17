import { describe, it, expect } from "vitest";
import {
  tcgplayerProductUrl,
  tcgplayerSearchUrl,
  AFFILIATE_DISCLOSURE_LINE,
} from "./tcgplayer";

describe("tcgplayer link builders", () => {
  it("builds product URLs from the Scryfall tcgplayer id", () => {
    expect(tcgplayerProductUrl(144727)).toBe(
      "https://www.tcgplayer.com/product/144727",
    );
    expect(tcgplayerProductUrl("abc")).toBe(
      "https://www.tcgplayer.com/product/abc",
    );
  });

  it("maps game names to TCGplayer search paths", () => {
    expect(tcgplayerSearchUrl("mtg")).toBe(
      "https://www.tcgplayer.com/search/magic/product",
    );
    expect(tcgplayerSearchUrl("pokemon")).toBe(
      "https://www.tcgplayer.com/search/pokemon/product",
    );
  });

  it("encodes the search query", () => {
    expect(tcgplayerSearchUrl("mtg", "lightning bolt")).toBe(
      "https://www.tcgplayer.com/search/magic/product?q=lightning%20bolt",
    );
    expect(tcgplayerSearchUrl("pokemon", 'charizard "ex"')).toBe(
      "https://www.tcgplayer.com/search/pokemon/product?q=charizard%20%22ex%22",
    );
  });

  it("keeps the disclosure line in its decided wording", () => {
    expect(AFFILIATE_DISCLOSURE_LINE).toBe(
      "We may earn a commission if you buy — at no extra cost to you.",
    );
  });
});
