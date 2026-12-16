import { test, expect } from "@playwright/test";

test("MTG deck build happy path: search, add, adjust, count", async ({ page }) => {
  await page.goto("/decks/new");

  await page.getByLabel("Search cards").fill("sol ring");

  const addSolRing = page.getByRole("button", { name: "Add Sol Ring to deck" });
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
