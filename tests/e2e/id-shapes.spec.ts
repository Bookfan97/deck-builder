import { test, expect } from "@playwright/test";

// Id-shape resolution (NDA-434): getCard now tries the raw/native form
// first, then the ADR 0003 conversion. Shapes verified live at build time:
// base2-1 and swsh4-1 resolve RAW (their padded forms 404); sv6-130 resolves
// only via conversion (covered daily by affiliate.spec's dual-shape test).

test("pre-SWSH unpadded ids resolve (base2-1)", async ({ page }) => {
  await page.goto("/cards/pokemon/base2-1");
  await expect(page.getByRole("heading", { name: "Clefable" })).toBeVisible();
  // Attacks/rules render too (NDA-394) — full card, not a soft-404.
  await expect(
    page.getByText("Metronome", { exact: false }).first(),
  ).toBeVisible();
});

test("SWSH-era unpadded ids resolve (swsh4-1)", async ({ page }) => {
  await page.goto("/cards/pokemon/swsh4-1");
  await expect(page.getByRole("heading", { name: "Weedle" })).toBeVisible();
});

test("an unmappable id still renders the not-found page", async ({ page }) => {
  await page.goto("/cards/pokemon/not-a-card");
  await expect(page.getByText(/Page not found/i).first()).toBeVisible();
});
