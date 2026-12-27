import { test, expect } from "@playwright/test";

// No-Paddle-env degraded state (ADR 0004 AC-4) — what runs in CI and local dev
// until the PADDLE_* variables are configured. Live checkout/portal paths need
// a Paddle sandbox + Clerk keys and are on the ADR's HITL list.

test("/pro renders no checkout affordance without Paddle env", async ({ page }) => {
  await page.goto("/pro");
  await expect(page.getByRole("heading", { name: "Deck Builder Pro" })).toBeVisible();
  await expect(page.getByText(/Pro isn't available yet/)).toBeVisible();
  await expect(page.getByRole("button", { name: /month|year|upgrade/i })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Manage subscription" })).toHaveCount(0);
});

test("the success URL alone never claims Pro", async ({ page }) => {
  await page.goto("/pro?checkout=complete");
  await expect(page.getByText(/can take a moment/)).toBeVisible();
  await expect(page.getByText("You have Pro")).toHaveCount(0);
});

test("the Paddle webhook is dormant without a signing secret", async ({ request }) => {
  const res = await request.post("/api/webhooks/paddle", {
    headers: { "paddle-signature": "ts=1;h1=abc" },
    data: { event_type: "subscription.created" },
  });
  expect(res.status()).toBe(503);
});

test("saving a deck is never capped without billing configured", async ({ page }) => {
  // The cap is dormant (and signed-out saves are uncapped anyway): the builder
  // must show no upgrade prompt.
  await page.goto("/decks/new");
  await expect(page.getByRole("link", { name: "See Pro" })).toHaveCount(0);
});

test("deck history does not exist without billing configured (ADR 0005)", async ({ page }) => {
  // Dormant gate: the route is a 404 for everyone, whatever the deck id.
  const res = await page.goto("/decks/11111111-1111-1111-1111-111111111111/history");
  expect(res?.status()).toBe(404);
});

test("the version diff does not exist without billing configured (NDA-361)", async ({ page }) => {
  // Dormant gate: same 404 as the history page, with or without query params.
  const base = "/decks/11111111-1111-1111-1111-111111111111/history/diff";
  expect((await page.goto(base))?.status()).toBe(404);
  expect(
    (await page.goto(`${base}?from=aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa&to=bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb`))?.status(),
  ).toBe(404);
});

test("collection does not exist without billing configured (NDA-319)", async ({ page }) => {
  // Born inside Pro: dormant route + no nav affordance without billing env.
  const res = await page.goto("/collection");
  expect(res?.status()).toBe(404);
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Collection" })).toHaveCount(0);
});
