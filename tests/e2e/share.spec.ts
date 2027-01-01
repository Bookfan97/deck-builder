import { test, expect } from "@playwright/test";

test("deck view offers share link, QR, and a real share image", async ({
  page,
}) => {
  test.skip(!!process.env.CI, "DATABASE_URL not configured in CI");

  // Build and save a deck to reach a view page
  await page.goto("/decks/new");
  await page.getByLabel("Legal only").uncheck();
  await page.getByLabel("Search cards").fill("sol ring");
  const addSolRing = page.getByRole("option", { name: "Sol Ring" });
  await expect(addSolRing).toBeVisible({ timeout: 10_000 });
  await addSolRing.click();
  await page.getByLabel("Deck name").fill("Share Test Deck");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.waitForURL(/\/decks\/[0-9a-f-]{36}\?edit=/);

  // Open the read-only share view (strip the edit token)
  await page.goto(new URL(page.url()).pathname);
  await expect(page.getByRole("heading", { name: "Share Test Deck" })).toBeVisible();

  // Copy link + QR
  await expect(page.getByRole("button", { name: "Copy share link" })).toBeVisible();
  await page.getByRole("button", { name: "Show QR" }).click();
  const qr = page.getByRole("img", { name: /QR code/ });
  await expect(qr).toBeVisible();
  expect(await qr.getAttribute("src")).toContain("data:image/png");

  // The share image route serves a real PNG
  const deckPath = new URL(page.url()).pathname;
  const og = await page.request.get(`${deckPath}/opengraph-image`);
  expect(og.status()).toBe(200);
  expect(og.headers()["content-type"]).toBe("image/png");

  // SEO metadata carries the deck name
  await expect(page).toHaveTitle(/Share Test Deck/);

  // og:image must be absolute (metadataBase) or social crawlers get a
  // relative URL they cannot fetch.
  const ogImage = page.locator('meta[property="og:image"]');
  await expect(ogImage).toHaveAttribute("content", /^https?:\/\//);
});

// The proxy checks deck existence before the Cache Components shell
// streams: a request-time notFound() could only ever render the 404 UI
// with HTTP 200 (soft 404 — full-check 2026-12-25, priority "Production
// HTTP smoke check").
test("a missing deck answers with a real 404, view and edit alike", async ({
  page,
}) => {
  test.skip(!!process.env.CI, "DATABASE_URL not configured in CI");

  const missing = "/decks/99999999-9999-4999-8999-999999999999";
  const view = await page.goto(missing);
  expect(view?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();

  const edit = await page.goto(`${missing}/edit?edit=nope`);
  expect(edit?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});
