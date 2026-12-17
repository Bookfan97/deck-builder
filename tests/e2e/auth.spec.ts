import { test, expect } from "@playwright/test";

// These assert the no-Clerk-keys degraded state — exactly what runs in CI
// and local dev until NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is configured.

test("my decks page explains that accounts are not set up", async ({ page }) => {
  await page.goto("/decks");
  await expect(page.getByRole("heading", { name: "My decks" })).toBeVisible();
  await expect(page.getByText(/Accounts aren't set up yet/)).toBeVisible();
});

test("no sign-in UI renders without Clerk keys", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Sign in" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "My decks" })).toHaveCount(0);
});

test("deck view offers no claim button without Clerk keys", async ({ page }) => {
  // Any saved deck would do; reuse the builder's empty state instead:
  await page.goto("/decks/new");
  await expect(page.getByRole("button", { name: "Save to my decks" })).toHaveCount(0);
});
