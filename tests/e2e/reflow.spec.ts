import { test, expect } from "@playwright/test";

// WCAG 1.4.10 reflow: at 320px (400% zoom of 1280) and 640px (200% zoom) no
// route may scroll horizontally. The 2026-12-25 full-check flagged gallery
// and card-detail zoom overflow; a direct probe could not reproduce it, so
// this spec keeps the claim under measurement instead of trusting it.
const routes = [
  "/",
  "/cards?q=sol+ring&game=mtg",
  "/decks/new",
  "/decks/gallery",
  "/decks/community",
  "/pro",
  "/affiliate-disclosure",
  "/no-such-page",
  // One card per game; ids are stable (Scryfall oracle id, TCGdex id).
  "/cards/mtg/bebc14ff-cb46-431c-9d01-c8c76c80e8d6",
  "/cards/pokemon/basep-1",
];

for (const width of [640, 320]) {
  test(`reflow: no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const overflows: string[] = [];
    for (const route of routes) {
      await page.goto(route);
      const overflow = await page.evaluate(
        () =>
          document.scrollingElement!.scrollWidth -
          document.scrollingElement!.clientWidth,
      );
      if (overflow > 1) overflows.push(`${route} (+${overflow}px)`);
    }
    expect(overflows).toEqual([]);
  });
}
