import { test, expect } from "@playwright/test";

// iPhone-ish viewport — asserts the responsive layout claims
test.use({ viewport: { width: 375, height: 812 } });

test("deck builder stacks vertically without horizontal overflow", async ({
  page,
}) => {
  await page.goto("/decks/new");

  await expect(page.getByLabel("Search cards")).toBeVisible();
  await expect(page.getByLabel("Deck list")).toBeVisible();

  // Search pane sits above the deck pane when stacked
  const searchTop = (
    await page.getByLabel("Card search").boundingBox()
  )?.y;
  const deckTop = (await page.getByLabel("Deck list").boundingBox())?.y;
  expect(searchTop).toBeDefined();
  expect(deckTop).toBeDefined();
  expect(deckTop!).toBeGreaterThan(searchTop!);

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("card catalog fits the mobile viewport", async ({ page }) => {
  await page.goto("/cards?q=sol+ring&game=mtg");

  await expect(page.getByText("Sol Ring").first()).toBeVisible({
    timeout: 10_000,
  });

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
