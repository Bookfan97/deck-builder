import { test, expect } from "@playwright/test";

test("import an MTG list: paste, resolve, review, commit", async ({ page }) => {
  await page.goto("/decks/new");

  await page.getByRole("button", { name: "Import a deck list" }).click();
  await page
    .getByLabel("Deck list to import")
    .fill("4 Lightning Bolt (M11) 149\n2 Sol Ring");

  await expect(
    page.getByText(/Detected Magic — 6 cards parsed/),
  ).toBeVisible();

  await page.getByRole("button", { name: "Find cards" }).click();

  // Review shows both resolved lines before anything enters the deck
  await expect(page.getByText(/✓ 4× Lightning Bolt/)).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByText(/✓ 2× Sol Ring/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Import 6 cards" })).toBeVisible();

  await page.getByRole("button", { name: "Import 6 cards" }).click();

  await expect(page.getByText("6 cards", { exact: true })).toBeVisible();
  await expect(page.getByText(/Deck needs 54 more cards/)).toBeVisible();
});

test("import flags unparseable lines instead of silently dropping them", async ({ page }) => {
  await page.goto("/decks/new");

  await page.getByRole("button", { name: "Import a deck list" }).click();
  await page
    .getByLabel("Deck list to import")
    .fill("Lightning Bolt x4\n4 Lightning Bolt");

  await expect(page.getByText(/1 line needs attention/)).toBeVisible();
  await expect(page.getByText(/Line 1: Quantity must come before the card name/)).toBeVisible();
});
