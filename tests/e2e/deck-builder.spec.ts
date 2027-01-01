import { test, expect } from "@playwright/test";

test("MTG deck build happy path: search, add, adjust, count", async ({ page }) => {
  await page.goto("/decks/new");
  await page.getByLabel("Legal only").uncheck();

  await page.getByLabel("Search cards").fill("sol ring");

  const addSolRing = page.getByRole("option", { name: "Sol Ring" });
  await expect(addSolRing).toBeVisible({ timeout: 10_000 });
  await addSolRing.click();

  await expect(page.getByText("1 card", { exact: true })).toBeVisible();
  await expect(
    page.getByText("Deck needs 59 more cards (minimum 60)."),
  ).toBeVisible();
  await expect(page.getByText("Mana curve")).toBeVisible();
  await expect(page.getByText("Balance", { exact: true })).toBeVisible();

  // Add a second copy via the deck pane's + button
  await page.getByRole("button", { name: "Add one Sol Ring" }).click();
  await expect(page.getByText("2 cards", { exact: true })).toBeVisible();

  // Remove one copy
  await page.getByRole("button", { name: "Remove one Sol Ring" }).click();
  await expect(page.getByText("1 card", { exact: true })).toBeVisible();
});

// ADR 0003 AC-1: Pokémon search must serve hydrated TCGdex cards — a bare
// CardBrief would render rows with no subtitle and add incomplete deck data.
test("Pokemon search on TCGdex: hydrated rows render and add to deck", async ({
  page,
}) => {
  await page.goto("/decks/new");
  await page.getByLabel("Game").selectOption("pokemon");
  await page.getByLabel("Search cards").fill("dragapult");

  const add = page.getByRole("option", { name: /Dragapult/ }).first();
  await expect(add).toBeVisible({ timeout: 15_000 });

  // Subtitle only exists on a hydrated full card (CardBrief has none)
  await expect(page.getByText(/Pokémon — (Basic|Stage)/).first()).toBeVisible();
  // Images come from the TCGdex asset host
  await expect(page.locator('img[src*="assets.tcgdex.net"]').first()).toBeVisible();

  await add.click();
  await expect(page.getByText("1 card", { exact: true })).toBeVisible();
  await expect(
    page.getByText("Deck needs 59 more cards (exactly 60)."),
  ).toBeVisible();
});
