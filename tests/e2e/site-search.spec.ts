import { test, expect } from "@playwright/test";

// Site-wide scoped search with the "/" hotkey (NDA-392).

test('"/" focuses the site search from any route', async ({ page }) => {
  await page.goto("/decks/gallery");
  // The hotkey listener attaches on hydration; the theme toggle only renders
  // client-side, so its visibility is the deterministic hydration gate.
  await expect(
    page.getByRole("button", { name: /Toggle theme/ }),
  ).toBeVisible();
  await page.keyboard.press("/");
  await expect(page.locator("#site-search-input")).toBeFocused();

  // While a field already has focus, "/" types a slash instead of refocusing.
  const input = page.locator("#site-search-input");
  await input.focus();
  await page.keyboard.press("/");
  await expect(input).toHaveValue("/");
});

test("Cards scope routes to the catalog with the query", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("/");
  await page.locator("#site-search-input").fill("lightning bolt");
  await page.keyboard.press("Enter");
  await page.waitForURL(/\/cards\?q=lightning(%20|\+)bolt/);
  await expect(page.locator('input[name="q"]')).toBeVisible();
});

test("Community scope filters the directory by name", async ({ page }) => {
  test.skip(!!process.env.CI, "DATABASE_URL not configured in CI");

  await page.goto("/");
  await page.keyboard.press("/");
  await page.locator("#site-search-scope").selectOption("community");
  await page.locator("#site-search-input").fill("zzznonexistentdeckzzz");
  await page.keyboard.press("Enter");
  await page.waitForURL(/\/decks\/community\?q=zzznonexistentdeckzzz/);
  await expect(page.getByText("No decks match these filters.")).toBeVisible();
  // The on-page name search shows the landed query.
  await expect(page.locator("#community-q")).toHaveValue(
    "zzznonexistentdeckzzz",
  );
});
