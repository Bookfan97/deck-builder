import { test, expect, type Page } from "@playwright/test";

// First slowness/failure mocks in the suite (NDA-389): the builder's card
// search hits the internal /api/cards route from the browser, so Playwright
// can delay or fail it. Route-level skeleton coverage lives in
// tests/loading-routes.test.ts; the shared Skeleton in
// tests/feedback-components.test.ts.

const SEARCH = "**/api/cards?**";

async function search(page: Page, text: string) {
  await page.goto("/decks/new");
  // role="combobox" (NDA-392) overrides the implicit searchbox role.
  await page.getByRole("combobox", { name: "Search cards" }).fill(text);
}

test("slow search shows an announced pending state", async ({ page }) => {
  await page.route(SEARCH, async (route) => {
    await new Promise((r) => setTimeout(r, 1500));
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ cards: [] }),
    });
  });
  await search(page, "lightning bolt");
  const status = page.getByRole("status").filter({ hasText: "Searching…" });
  await expect(status).toBeVisible();
  // Hold long enough to prove the state survives past the 300ms debounce.
  await expect(status).toBeVisible({ timeout: 4000 });
  await page.unroute(SEARCH);
});

test("failed search announces an alert and retry recovers", async ({ page }) => {
  let fail = true;
  const okBody = JSON.stringify({
    cards: [
      { id: "c1", name: "Lightning Bolt", mana_cost: "R", type_line: "Instant", image_uris: null },
    ],
  });
  await page.route(SEARCH, async (route) => {
    if (fail) {
      fail = false;
      await route.fulfill({ status: 500, body: "boom" });
      return;
    }
    // Stub the recovery too: the retry must not depend on a live card API.
    await route.fulfill({ status: 200, contentType: "application/json", body: okBody });
  });
  await search(page, "lightning bolt");
  const alert = page.getByRole("alert").filter({ hasText: "Search failed" });
  await expect(alert).toBeVisible();
  await alert.getByRole("button", { name: "Try again" }).click();
  // Retry re-runs the same query against the now-working service.
  await expect(page.getByRole("listbox").first()).toBeVisible();
  await expect(alert).toBeHidden();
  await page.unroute(SEARCH);
});

test("empty search only announces after the request resolves", async ({
  page,
}) => {
  let release!: () => void;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(SEARCH, async (route) => {
    await held;
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ cards: [] }),
    });
  });
  await search(page, "zzzz-not-a-real-card-zzzz");
  // One immediate read, no retrying: with zero completed requests the
  // region must never have shown "none" (the premature announcement the
  // full-check caught three times on 2026-12-25). An expect() here would
  // poll straight past the flash.
  const atTyping = (
    await page.getByRole("status").allTextContents()
  ).join(" ");
  expect(atTyping).not.toContain("No cards found.");
  await expect(
    page.getByRole("status").filter({ hasText: "Searching…" }),
  ).toBeVisible();
  release();
  await expect(
    page.getByRole("status").filter({ hasText: "No cards found." }),
  ).toBeVisible();
  await page.unroute(SEARCH);
});

test("empty catalog result announces politely on /cards", async ({ page }) => {
  await page.goto("/cards?q=zzzznotarealcardzzzz&game=mtg");
  await expect(
    page.getByRole("status").filter({ hasText: "No cards found for" }),
  ).toBeVisible({ timeout: 15000 });
});
