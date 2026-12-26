import { test, expect } from "@playwright/test";

// Filter persistence + syntax guide (NDA-397). localStorage survives within
// a test's context; each test starts on a fresh context.

test("facet state auto-restores on a later bare catalog visit", async ({
  page,
}) => {
  await page.goto("/cards?game=mtg&type=creature");
  await expect(page.locator("#f-type")).toHaveValue("creature");
  // AC4 literal: set filters → reload → filters intact (URL-as-truth).
  await page.reload();
  await expect(page.locator("#f-type")).toHaveValue("creature");
  // Gate on the PERSIST EFFECT'S OUTPUT, not React commit: ThemeToggle can be
  // visible while passive effects are still pending, and navigating before
  // they flush loses the write (reproduced: storage stayed null).
  await page.waitForFunction(
    () => localStorage.getItem("cards:filters") !== null,
  );
  // Store the last facet view, then arrive bare — the restore rule fires.
  await page.goto("/cards");
  await page.waitForURL(/type=creature/);
  await expect(page.locator("#f-type")).toHaveValue("creature");
  // No loop: Clear filters (href keeps game) never re-restores.
  await page.goto("/cards?game=mtg");
  await page.waitForTimeout(500);
  await expect(page.locator("#f-type")).toHaveValue("");
});

test("named filter sets: save, apply, remove", async ({ page }) => {
  await page.goto("/cards?game=mtg&rarity=mythic");
  await page.getByLabel("Filter set name").fill("My mythics");
  await page.getByRole("button", { name: "Save filters" }).click();
  await expect(page.getByLabel("Saved filter sets")).toBeVisible();

  // Leave and come back bare; the saved set can be re-applied on demand.
  await page.goto("/cards");
  await page.waitForURL(/rarity=mythic/); // last was also stored
  await page.getByLabel("Saved filter sets").selectOption("My mythics");
  await page.getByRole("button", { name: "Apply" }).click();
  await page.waitForURL(/rarity=mythic/);
  await expect(page.locator("#f-rarity")).toHaveValue("mythic");

  // Remove empties the set list.
  await page.getByLabel("Saved filter sets").selectOption("My mythics");
  await page.getByRole("button", { name: "Remove" }).click();
  await expect(page.getByLabel("Saved filter sets")).toHaveCount(0);
});

test("syntax guide: linked from the search UI and documents both games", async ({
  page,
}) => {
  await page.goto("/cards?game=mtg");
  await page.getByRole("link", { name: "Query syntax guide" }).click();
  await page.waitForURL(/\/cards\/syntax/);
  await expect(
    page.getByRole("heading", { name: "Query syntax" }),
  ).toBeVisible();
  // MTG tokens + Pokémon tokens + the honesty note + persistence section.
  await expect(page.getByText("t:creature").first()).toBeVisible();
  await expect(page.getByText("-t:creature").first()).toBeVisible();
  await expect(page.getByText("hp=gte:").first()).toBeVisible();
  await expect(page.getByText("Price cannot filter").first()).toBeVisible();
  await expect(page.getByText(/Filter persistence/).first()).toBeVisible();

  // axe on the guide page
  const AxeBuilder = (await import("@axe-core/playwright")).default;
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();
  expect(
    results.violations.map((v) => ({ id: v.id, nodes: v.nodes.length })),
  ).toEqual([]);
});
