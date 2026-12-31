import { test, expect } from "@playwright/test";

test("save a deck and open its shareable URL", async ({ page }) => {
  // CI has no DATABASE_URL (gitignored .env, no secret configured yet)
  test.skip(!!process.env.CI, "DATABASE_URL not configured in CI");

  await page.goto("/decks/new");
  await page.getByLabel("Legal only").uncheck();

  await page.getByLabel("Search cards").fill("sol ring");
  const addSolRing = page.getByRole("option", { name: "Sol Ring" });
  await expect(addSolRing).toBeVisible({ timeout: 10_000 });
  await addSolRing.click();

  await page.getByLabel("Deck name").fill("E2E Test Deck");
  await page.getByRole("button", { name: "Save", exact: true }).click();

  await page.waitForURL(/\/decks\/[0-9a-f-]{36}/);
  await expect(page.getByRole("heading", { name: "E2E Test Deck" })).toBeVisible();
  await expect(page.getByText(/1 card · Magic · Standard/)).toBeVisible();
  await expect(
    page
      .getByText("Deck needs 59 more cards (minimum 60).")
      .filter({ visible: true }),
  ).toBeVisible();
});
