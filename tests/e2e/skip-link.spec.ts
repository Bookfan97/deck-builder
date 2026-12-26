import { test, expect } from "@playwright/test";

// SC 2.4.1 bypass blocks (NDA-390): the skip link must be the first tab stop
// and must move focus into main, on every page (spot-check across routes —
// the link lives in the root layout).

const pages = ["/", "/decks/new", "/pro"];

for (const path of pages) {
  test(`skip link on ${path} is first tab stop and moves focus to main`, async ({
    page,
  }) => {
    await page.goto(path);
    await page.keyboard.press("Tab");
    const focused = page.locator(":focus");
    await expect(focused).toHaveText(/Skip to main content/);
    await page.keyboard.press("Enter");
    await expect(page.locator("#main")).toBeFocused();
  });
}
