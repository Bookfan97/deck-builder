import { test, expect } from "@playwright/test";

// iPhone-ish viewport — asserts the responsive layout claims
test.use({ viewport: { width: 375, height: 812 } });

test("deck builder keeps the deck in a sheet without horizontal overflow", async ({
  page,
}) => {
  await page.goto("/decks/new");

  await expect(page.getByLabel("Search cards")).toBeVisible();

  // The deck lives in a sheet behind a bar below the search
  const bar = page.getByRole("button", { name: "View deck · 0 cards" });
  const searchTop = (await page.getByLabel("Card search").boundingBox())?.y;
  const barTop = (await bar.boundingBox())?.y;
  expect(barTop!).toBeGreaterThan(searchTop!);
  await bar.click();
  const sheet = page.getByRole("dialog", { name: "Your deck" });
  await expect(sheet.getByLabel("Deck list")).toBeVisible();
  await sheet.getByRole("button", { name: "Close" }).click();
  await expect(sheet).toBeHidden();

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
