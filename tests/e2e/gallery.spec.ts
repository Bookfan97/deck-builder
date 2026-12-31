import { test, expect } from "@playwright/test";

test("gallery renders showcase cards with metadata and JSON LD (AC-1)", async ({
  page,
}) => {
  const res = await page.goto("/decks/gallery");
  expect(res?.status()).toBe(200);

  await expect(page).toHaveTitle(/Pre-built decks/);
  await expect(
    page.getByRole("heading", { name: "Pre-built decks", level: 1 }),
  ).toBeVisible();

  // Nine curated decks (4 Magic, 5 Pokémon) as Showcase articles with the copy CTA
  const articles = page.locator("article");
  await expect(articles).toHaveCount(9);
  await expect(
    page.getByRole("link", { name: "Open a copy in the builder" }).first(),
  ).toBeVisible();

  // ItemList JSON LD
  const jsonLd = page.locator('script[type="application/ld+json"]');
  await expect(jsonLd).toHaveCount(1);
  const parsed = JSON.parse((await jsonLd.textContent()) ?? "{}");
  expect(parsed["@type"]).toBe("ItemList");
  expect(parsed.itemListElement).toHaveLength(9);

  // Sitemap entry
  const sitemap = await page.request.get("/sitemap.xml");
  expect(await sitemap.text()).toContain("/decks/gallery");
});

test("game filter narrows without reload (AC-2)", async ({ page }) => {
  await page.goto("/decks/gallery");

  // Both games now have decks, so no filter empties the list in E2E —
  // the empty line itself is covered by tests/gallery-index.test.ts.
  await expect(page.locator("article")).toHaveCount(9);

  await page.getByRole("button", { name: "Pokémon" }).click();
  await expect(page.locator("article")).toHaveCount(5);
  await expect(page.getByText("No decks match this filter.")).toHaveCount(0);

  await page.getByRole("button", { name: "Magic" }).click();
  await expect(page.locator("article")).toHaveCount(4);

  await page.getByRole("button", { name: "All" }).click();
  await expect(page.locator("article")).toHaveCount(9);
});

test("unknown gallery slug redirects to the gallery (AC-3)", async ({
  page,
}) => {
  await page.goto("/decks/new?gallery=does-not-exist");
  await page.waitForURL(/\/decks\/gallery$/);
  await expect(
    page.getByRole("heading", { name: "Pre-built decks", level: 1 }),
  ).toBeVisible();
});

test("copy CTA prefills the builder with the exact list (AC-3)", async ({
  page,
}) => {
  await page.goto("/decks/gallery");
  await page
    .getByRole("link", { name: "Open a copy in the builder" })
    .first()
    .click();

  await page.waitForURL(/\/decks\/new\?gallery=/);
  await expect(page.getByText(/Copying “/)).toBeVisible();

  // The full 60 card list lands in the deck pane with no save (no DB write)
  await expect(page.getByText("60 cards", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Deck name")).toHaveValue("Boros Tokens Aggro");
  // Format select carries the gallery deck's format
  await expect(page.getByLabel("Format")).toHaveValue("standard");
});

test("header nav works at 320px (AC-9)", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/decks/gallery");
  await expect(page.getByRole("link", { name: "Decklint home" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Gallery" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Cards" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Build" })).toBeVisible();
});

test("home links to the gallery discovery section (AC-10)", async ({ page }) => {
  await page.goto("/");
  const link = page.getByRole("link", { name: "Start from a pre-built deck" });
  await expect(link).toBeVisible();
  await link.click();
  await page.waitForURL(/\/decks\/gallery$/);
});

test("deck view shows the price total and as-of line (AC-5)", async ({ page }) => {
  test.skip(!!process.env.CI, "DATABASE_URL not configured in CI");

  await page.goto("/decks/new");
  await page.getByLabel("Legal only").uncheck();
  await page.getByLabel("Search cards").fill("sol ring");
  const add = page.getByRole("option", { name: "Sol Ring" });
  await expect(add).toBeVisible({ timeout: 10_000 });
  await add.click();
  await page.getByLabel("Deck name").fill("Price Line Test");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.waitForURL(/\/decks\/[0-9a-f-]{36}\?edit=/);

  await page.goto(new URL(page.url()).pathname);

  // As-of line always renders; total is either a price or the honest fallback
  await expect(page.getByText(/Prices as of [A-Z][a-z]+ \d+, \d{4}/)).toBeVisible();
  await expect(
    page.getByText(/≈ \$[\d,]+\.\d{2}|Price unavailable/),
  ).toBeVisible();
  // Per-card price cell exists (price or the muted unavailable dash)
  await expect(page.getByText("×1")).toBeVisible();
  // Free analysis: grouped opening-hand odds render on the deck view (MTG).
  await expect(
    page.getByRole("heading", { name: "Opening hand odds" }),
  ).toBeVisible();
});

test("zero coverage deck renders Price unavailable with links intact (AC-6, AC-8)", async ({
  page,
}) => {
  test.skip(!!process.env.CI, "DATABASE_URL not configured in CI");

  // Permanent DB fixture: deck id 00000000-0000-4000-8000-000000000001 with
  // ids no price source knows → deterministic zero coverage. Ownerless and
  // unlisted, so it is invisible outside this URL (see verify.md).
  await page.goto("/decks/00000000-0000-4000-8000-000000000001");

  await expect(page.getByRole("heading", { name: "Seed Zero Coverage" })).toBeVisible();
  await expect(page.getByText("Price unavailable", { exact: true })).toBeVisible();
  await expect(page.getByText(/Prices as of [A-Z][a-z]+ \d+, \d{4}/)).toBeVisible();
  // Affiliate surface stays intact in the degraded state
  await expect(
    page.getByRole("link", { name: "Find these cards on TCGplayer" }),
  ).toBeVisible();
  // Per-card cells show the accessible unavailable marker, not a wrong number
  await expect(page.getByText("price unavailable").first()).toBeVisible();
  await expect(page.getByText(/\$\d+\.\d{2}/)).toHaveCount(0);
});

test("gallery cards show a price estimate under the partial rules (AC-7)", async ({
  page,
}) => {
  await page.goto("/decks/gallery");

  // Every card carries an estimate: a price or the honest unavailable state
  const cards = page.locator("article");
  const count = await cards.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    const text = (await cards.nth(i).textContent()) ?? "";
    expect(text).toMatch(/≈ \$[\d,]+\.\d{2}|Price unavailable/);
  }
  await expect(page.getByText(/Prices as of [A-Z][a-z]+ \d+, \d{4}/)).toBeVisible();
});

test("deck view keeps the disclosure immediately after the buy link (AC-11)", async ({
  page,
}) => {
  test.skip(!!process.env.CI, "DATABASE_URL not configured in CI");

  await page.goto("/decks/new");
  await page.getByLabel("Legal only").uncheck();
  await page.getByLabel("Search cards").fill("sol ring");
  const add = page.getByRole("option", { name: "Sol Ring" });
  await expect(add).toBeVisible({ timeout: 10_000 });
  await add.click();
  await page.getByLabel("Deck name").fill("Disclosure Order Test");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.waitForURL(/\/decks\/[0-9a-f-]{36}\?edit=/);
  await page.goto(new URL(page.url()).pathname);

  const link = page.getByRole("link", { name: "Find these cards on TCGplayer" });
  await expect(link).toBeVisible();
  // The disclosure is the first paragraph after the link (proximity rule)
  const disclosureAfterLink = link.locator(
    "xpath=following::p[1]",
  );
  await expect(disclosureAfterLink).toContainText(
    "We may earn a commission if you buy",
  );
});
