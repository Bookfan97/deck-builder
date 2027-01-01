import { test, expect } from "@playwright/test";

test("deck view prints as a clean list, even in dark mode", async ({ page }) => {
  test.skip(!!process.env.CI, "DATABASE_URL not configured in CI");

  // Build and save a deck to reach a view page
  await page.goto("/decks/new");
  await page.getByLabel("Legal only").uncheck();
  await page.getByLabel("Search cards").fill("sol ring");
  const addSolRing = page.getByRole("option", { name: "Sol Ring" });
  await expect(addSolRing).toBeVisible({ timeout: 10_000 });
  await addSolRing.click();
  await page.getByLabel("Deck name").fill("Print Test Deck");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.waitForURL(/\/decks\/[0-9a-f-]{36}\?edit=/);
  await page.goto(new URL(page.url()).pathname);
  await expect(page.getByRole("heading", { name: "Print Test Deck" })).toBeVisible();

  await expect(page.getByRole("button", { name: "Print", exact: true })).toBeVisible();

  // Force dark mode, then emulate printing: the dark palette must not reach
  // the paper (light-on-white ink would be unreadable) and chrome must go.
  await page.evaluate(() => document.documentElement.classList.add("dark"));
  await page.emulateMedia({ media: "print" });

  await expect(page.locator("header")).toBeHidden();
  await expect(page.locator("footer")).toBeHidden();
  await expect(page.getByRole("button", { name: "Print", exact: true })).toBeHidden();
  await expect(page.getByRole("button", { name: "Copy text" })).toBeHidden();
  await expect(page.getByRole("heading", { name: "Print Test Deck" })).toBeVisible();

  const ink = await page.evaluate(() => {
    const body = getComputedStyle(document.body);
    return { bg: body.backgroundColor, fg: body.color };
  });
  // Chromium serializes the oklch tokens as lab(...) or rgb(...) depending on
  // version — assert on the first numeric component: white prints as 100/255,
  // near-black ink as a small number either way.
  const first = (s: string) => parseFloat(s.slice(s.indexOf("(") + 1));
  expect(first(ink.bg)).toBeGreaterThan(90);
  expect(first(ink.fg)).toBeLessThan(50);
});
