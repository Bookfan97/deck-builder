import { describe, expect, it } from "vitest";
import { galleryDecks } from "@/content/gallery";
import { fixTcgdexImage, tcgdexImage } from "./tcgdex-image";

const base = "https://assets.tcgdex.net/en/sv/sv06/130";

describe("tcgdexImage", () => {
  it("builds {base}/{quality}.webp, low by default", () => {
    expect(tcgdexImage(base)).toBe(`${base}/low.webp`);
    expect(tcgdexImage(base, "high")).toBe(`${base}/high.webp`);
  });
});

describe("fixTcgdexImage", () => {
  it("rewrites the old {base}.png form", () => {
    expect(fixTcgdexImage(`${base}.png`)).toBe(`${base}/low.webp`);
    expect(fixTcgdexImage("https://assets.tcgdex.net/en/sv/sv06.5/018.png")).toBe(
      "https://assets.tcgdex.net/en/sv/sv06.5/018/low.webp",
    );
  });

  it.each([
    `${base}/low.webp`,
    `${base}/high.png`,
    "https://assets.tcgdex.net/en/swsh/swsh3/symbol.png",
    "https://assets.tcgdex.net/en/swsh/swsh3/logo.png",
    "https://images.pokemontcg.io/sv6/130.png",
    "https://cards.scryfall.io/small/front/x.jpg",
    "",
  ])("leaves %j alone", (url) => {
    expect(fixTcgdexImage(url)).toBe(url);
  });
});

describe("gallery card images", () => {
  it("uses the {quality}.{extension} form for every TCGdex URL", () => {
    const urls = galleryDecks
      .flatMap((d) => d.cards.map((c) => c.image))
      .filter((url) => url?.startsWith("https://assets.tcgdex.net/"));
    expect(urls.length).toBeGreaterThan(0);
    for (const url of urls) expect(url).toMatch(/\/(low|high)\.webp$/);
  });
});
