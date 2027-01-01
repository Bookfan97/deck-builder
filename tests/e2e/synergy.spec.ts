import { test, expect } from "@playwright/test";

test("suggests synergy cards from the deck's keywords", async ({ page }) => {
  await page.goto("/decks/new");
  await page.getByLabel("Legal only").uncheck();

  // Divination's oracle text contains "draw" → drives the suggest query
  await page.getByLabel("Search cards").fill("divination");
  const addDivination = page.getByRole("option", { name: /^Divination\b/ });
  await expect(addDivination).toBeVisible({ timeout: 10_000 });
  await addDivination.click();

  await page.getByRole("button", { name: "Suggest synergy cards" }).click();

  await expect(page.getByText("Synergy suggestions")).toBeVisible({
    timeout: 15_000,
  });
  const firstSuggestion = page
    .getByRole("heading", { name: "Synergy suggestions" })
    .locator("xpath=following-sibling::ul//button")
    .first();
  await expect(firstSuggestion).toBeVisible();
});
