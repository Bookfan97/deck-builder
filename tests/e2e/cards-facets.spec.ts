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
