import { test, expect } from "@playwright/test";

// Legality confidence core (NDA-395): structured failures surface on add
// (loud acceptance), and the chip reads the same validateDeck output in the
// builder and on the deck view. Skullclamp is a stable stand-in: never
// Standard-legal in any printing, so the alert text is deterministic.

test("adding an off-format card surfaces the rule and the card (AC3)", async ({
  page,
}) => {
  await page.goto("/decks/new");
  await page.getByLabel("Legal only").uncheck();
  // Empty deck: no chip yet (matches DeckStats' empty behavior).
  await expect(page.getByText(/^✓ Legal$|^✗ \d+ issue/)).toHaveCount(0);

  const input = page.getByRole("combobox", { name: "Search cards" });
  await input.fill("skullclamp");
  const option = page.getByRole("option", { name: /^Skullclamp/ }).first();
  await expect(option).toBeVisible({ timeout: 15_000 });
  // NDA-398: the reason is visible BEFORE the add — same contract message.
  await expect(option).toContainText("Not Standard-legal: Skullclamp");
  await option.click();

  // Loud acceptance: the card IS added…
  await expect(page.getByText("1 card", { exact: true })).toBeVisible();
  // …and the shared checker's issue surfaces as an alert naming rule + card.
  const alert = page
    .getByRole("alert")
    .filter({ hasText: "Not Standard-legal: Skullclamp" });
  await expect(alert).toBeVisible();

  // Builder chip now reads the same validation output (deck-size + legality).
  await expect(page.getByText(/✗ 2 issues/)).toBeVisible();
});

test("catalog tiles flag Standard-illegal cards (AC1)", async ({ page }) => {
  // Skullclamp: never Standard-legal in ANY printing → flag with reason.
  // (The legal→null direction is unit-proven in lib/validation/structured.test.ts;
  // every card has era-dependent printings, so a "no flags" E2E card choice
  // would be data-fragile — verified there, not here.)
  await page.goto("/cards?game=mtg&q=skullclamp");
  await expect(
    page.getByText(/Not Standard-legal: Skullclamp/).first(),
  ).toBeVisible({ timeout: 30_000 });
});

test("Pokemon catalog flags rotated-out printings from the same contract (AC1)", async ({
  page,
}) => {
  // swsh4 cards carry regulation mark D — outside the H/I/J window.
  await page.goto("/cards?game=pokemon&set=swsh4");
  await expect(page.getByText(/\d+ cards/).first()).toBeVisible({
    timeout: 60_000,
  });
  // cardFormatIssue's message contract: "(regulation mark D has rotated out)."
  await expect(page.getByText(/has rotated out/).first()).toBeVisible();
});

test("save accepts an illegal deck and the view chip shows the same verdict (AC4)", async ({
  page,
}) => {
  test.skip(!!process.env.CI, "DATABASE_URL not configured in CI");

  await page.goto("/decks/new");
  await page.getByLabel("Legal only").uncheck();
  const input = page.getByRole("combobox", { name: "Search cards" });
  await input.fill("skullclamp");
  const option = page.getByRole("option", { name: /^Skullclamp/ }).first();
  await expect(option).toBeVisible({ timeout: 15_000 });
  await option.click();

  await page.getByRole("textbox", { name: "Deck name" }).fill("Alert Deck");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.waitForURL(/\/decks\/[A-Za-z0-9_-]+\?edit=/);

  // The saved view recomputes via the same validateDeck: chip verdict matches
  // (illegal here), and saving an illegal deck succeeded — building is not
  // gated, publishing is.
  await expect(page.getByText(/✗ \d+ issue/).first()).toBeVisible();
  await expect(
    page.getByText("Not Standard-legal: Skullclamp", { exact: false }).first(),
  ).toBeVisible();
});

test("chip on a seeded deck view is driven by validateDeck", async ({
  page,
}) => {
  test.skip(!!process.env.CI, "DATABASE_URL not configured in CI");

  await page.goto("/decks/00000000-0000-4000-8000-000000000001");
  // Non-empty deck always carries a verdict: legal ✓ or ✗ n issues.
  await expect(page.getByText(/^✓ Legal$|^✗ \d+ issue/).first()).toBeVisible();
});
