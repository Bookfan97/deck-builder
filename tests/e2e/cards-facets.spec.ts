import { test, expect } from "@playwright/test";

// Catalog facets, live counts, pagination (NDA-393). Uses the live Scryfall
// API per repo E2E convention.

test("facet filter → count → page walk", async ({ page }) => {
  await page.goto("/cards?game=mtg");
  await page.getByLabel("Type", { exact: true }).selectOption("creature");
  await page
    .locator('form[action="/cards"]')
    .getByRole("button", { name: "Search", exact: true })
    .click();
  await page.waitForURL(/type=creature/);

  // Live count line reflects the filtered result set.
  const count = page.getByText(/\d+ cards · Page 1 of \d+/);
  await expect(count).toBeVisible({ timeout: 15_000 });

  const next = page.getByRole("link", { name: "Next" });
  await expect(next).toBeVisible();
  await next.click();
  await page.waitForURL(/page=2/);
  await expect(page.getByText(/Page 2 of \d+/)).toBeVisible();
  // Facet rides into the page link.
  await expect(page.locator("#f-type")).toHaveValue("creature");
});

test("impossible price filter shows the shared empty state", async ({
  page,
}) => {
  await page.goto("/cards?game=mtg&usdMin=100000");
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "No cards match these filters." }),
  ).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole("link", { name: "Clear filters" })).toBeVisible();
});

test("negation checkbox excludes the chosen type", async ({ page }) => {
  await page.goto("/cards?game=mtg");
  await page.getByLabel("Type", { exact: true }).selectOption("land");
  await page.getByLabel("Exclude type").check();
  await page
    .locator('form[action="/cards"]')
    .getByRole("button", { name: "Search", exact: true })
    .click();
  await page.waitForURL(/type=land/);
  await page.waitForURL(/not=1/);
  await expect(page.getByText(/cards/).first()).toBeVisible({
    timeout: 15_000,
  });
  // Results render (non-land cards) rather than the land set.
  await expect(page.getByLabel("Exclude type")).toBeChecked();

  // Page links must carry the negation too (spec-review HIGH regression).
  const next = page.getByRole("link", { name: "Next" });
  if (await next.isVisible()) {
    await next.click();
    await page.waitForURL(/page=2/);
    await page.waitForURL(/not=1/);
    await expect(page.getByLabel("Exclude type")).toBeChecked();
  }
});

test("axe passes with the facet panel active", async ({ page }) => {
  const AxeBuilder = (await import("@axe-core/playwright")).default;
  await page.goto("/cards?game=mtg&type=creature&rarity=rare");
  await expect(page.getByText(/cards · Page 1 of/)).toBeVisible({
    timeout: 15_000,
  });
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();
  expect(
    results.violations.map((v) => ({ id: v.id, nodes: v.nodes.length })),
  ).toEqual([]);
});

test("facet panel is MTG-only", async ({ page }) => {
  await page.goto("/cards?game=pokemon&q=pikachu");
  await expect(page.getByLabel("Type", { exact: true })).toHaveCount(0);
  await expect(page.getByText(/cards|No cards found/).first()).toBeVisible({
    timeout: 15_000,
  });
});

test("Pokemon facets: set filter → exact count → page walk keeps the facet", async ({
  page,
}) => {
  // set.id=sv06: 325 cards / 34KB — fast full-set fetch, >48 so Next exists.
  await page.goto("/cards?game=pokemon&set=sv06");
  // Panel present for Pokémon (Set / Rarity / HP — no MTG-only controls).
  await expect(page.getByLabel("Set code")).toBeVisible();
  await expect(page.getByLabel("Minimum HP")).toBeVisible();
  await expect(page.getByLabel("Type", { exact: true })).toHaveCount(0);

  const count = page.getByText(/\d+ cards · Page 1 of \d+/);
  await expect(count).toBeVisible({ timeout: 60_000 });

  const next = page.getByRole("link", { name: "Next" });
  await expect(next).toBeVisible();
  await next.click();
  await page.waitForURL(/set=sv06/);
  await page.waitForURL(/page=2/);
  await expect(page.getByText(/Page 2 of \d+/)).toBeVisible();
  await expect(page.locator("#f-set")).toHaveValue("sv06");
});

test("rarity=Rare survives the encoded-id hydration trap (NDA-396 verify)", async ({
  page,
}) => {
  // Page 1 of this exact list contains brief id "exu-%3F" — raw interpolation
  // 404s the hydrate and used to error the whole search.
  await page.goto("/cards?game=pokemon&rarity=Rare");
  await expect(page.getByText(/\d+ cards · Page 1 of \d+/)).toBeVisible({
    timeout: 60_000,
  });
  await expect(
    page.getByText("Card search failed", { exact: false }),
  ).toHaveCount(0);
});

test("Pokemon HP range filters and the empty-filter state", async ({
  page,
}) => {
  // hp=gte:100 AND hp=lte:100 (duplicate keys AND — verified live): 1161 cards.
  await page.goto("/cards?game=pokemon&hpMin=100&hpMax=100");
  await expect(page.getByText(/\d+ cards/).first()).toBeVisible({
    timeout: 60_000,
  });

  // Impossible range → shared empty state + Clear filters (MTG parity).
  await page.goto("/cards?game=pokemon&hpMin=99999");
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "No cards match these filters." }),
  ).toBeVisible({ timeout: 60_000 });
  await expect(page.getByRole("link", { name: "Clear filters" })).toBeVisible();
});

test("axe passes with Pokemon facets active", async ({ page }) => {
  const AxeBuilder = (await import("@axe-core/playwright")).default;
  // sv06 ∩ Rare = 146 cards: rarity genuinely filters, fetch stays small.
  await page.goto("/cards?game=pokemon&set=sv06&rarity=Rare");
  await expect(page.getByText(/cards · Page 1 of/)).toBeVisible({
    timeout: 60_000,
  });
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();
  expect(
    results.violations.map((v) => ({ id: v.id, nodes: v.nodes.length })),
  ).toEqual([]);
});
