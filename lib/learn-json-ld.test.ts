import { describe, expect, it } from "vitest";
import { learnGames } from "@/content/learn";
import { breadcrumbJsonLd, lessonArticleJsonLd } from "./learn-json-ld";

const BASE = "https://decklint.com";

describe("learn json-ld", () => {
  it("numbers breadcrumbs from 1 with absolute URLs", () => {
    const ld = breadcrumbJsonLd(BASE, [
      { name: "Learn", path: "/learn" },
      { name: "Magic", path: "/learn/mtg" },
    ]);
    expect(ld["@type"]).toBe("BreadcrumbList");
    expect(ld.itemListElement.map((i) => i.position)).toEqual([1, 2]);
    expect(ld.itemListElement[1].item).toBe("https://decklint.com/learn/mtg");
  });

  it("builds an Article for every lesson with its canonical URL", () => {
    for (const g of learnGames) {
      for (const l of g.lessons) {
        const ld = lessonArticleJsonLd(BASE, g, l);
        expect(ld["@type"]).toBe("Article");
        expect(ld.mainEntityOfPage).toBe(`${BASE}/learn/${g.game}/${l.slug}`);
        expect(ld.dateModified).toBe(g.lastReviewed);
      }
    }
  });
});
