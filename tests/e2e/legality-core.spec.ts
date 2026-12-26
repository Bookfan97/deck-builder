import { test, expect } from "@playwright/test";

// Legality confidence core (NDA-395): structured failures surface on add
// (loud acceptance), and the chip reads the same validateDeck output in the
// builder and on the deck view. Skullclamp is a stable stand-in: never
// Standard-legal in any printing, so the alert text is deterministic.

test("adding an off-format card surfaces the rule and the card (AC3)", async ({
  page,
}) => {
  await page.goto("/decks/new");
  // Empty deck: no chip yet (matches DeckStats' empty behavior).
  await expect(page.getByText(/^✓ Legal$|^✗ \d+ issue/)).toHaveCount(0);

  const input = page.getByRole("combobox", { name: "Search cards" });
  await input.fill("skullclamp");
  const option = page.getByRole("option", { name: /^Skullclamp/ }).first();
  await expect(option).toBeVisible({ timeout: 15_000 });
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

test("save accepts an illegal deck and the view chip shows the same verdict (AC4)", async ({
  page,
}) => {
  await page.goto("/decks/new");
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
  await page.goto("/decks/00000000-0000-4000-8000-000000000001");
  // Non-empty deck always carries a verdict: legal ✓ or ✗ n issues.
  await expect(page.getByText(/^✓ Legal$|^✗ \d+ issue/).first()).toBeVisible();
});
