import { describe, expect, it } from "vitest";
import { CARD_IMAGE_HOSTS, safeCardImage } from "./card-image-url";

describe("safeCardImage", () => {
  it.each(CARD_IMAGE_HOSTS)("keeps an https image on %s", (host) => {
    expect(safeCardImage(`https://${host}/a/b.png?v=1`)).toBe(`https://${host}/a/b.png?v=1`);
  });

  it.each([
    "http://cards.scryfall.io/a.jpg",
    "https://example.com/pixel.gif",
    "https://cards.scryfall.io.example.com/a.jpg",
    "https://evil.cards.scryfall.io/a.jpg",
    "https://cards.scryfall.io@example.com/a.jpg",
    "https://user:pw@cards.scryfall.io/a.jpg",
    "https://cards.scryfall.io:8443/a.jpg",
    "//cards.scryfall.io/a.jpg",
    "/api/cards",
    "data:image/png;base64,AAAA",
    "javascript:alert(1)",
    "",
  ])("drops %j", (value) => {
    expect(safeCardImage(value)).toBeUndefined();
  });

  it("drops non-strings", () => {
    expect(safeCardImage(undefined)).toBeUndefined();
    expect(safeCardImage(42)).toBeUndefined();
  });

  it("returns the absolute form, never a browser-relative one", () => {
    expect(safeCardImage("https:cards.scryfall.io/a.jpg")).toBe(
      "https://cards.scryfall.io/a.jpg",
    );
  });
});
