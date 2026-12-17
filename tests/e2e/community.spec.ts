import { test, expect } from "@playwright/test";

// Permanent DB fixtures (ownerless, unlisted outside these URLs):
// 00000000-0000-4000-8000-000000000003 = published deck (directory + copy)
// 00000000-0000-4000-8000-000000000001 = unpublished deck (copy redirect)
// See verify.md for ADR 0002.

const PUBLISHED = "/decks/00000000-0000-4000-8000-000000000003";

test("directory renders a published deck with badges, price, and metadata (AC-1)", async ({
  page,
}) => {
  test.skip(!!process.env.CI, "DATABASE_URL not configured in CI");

  const res = await page.goto("/decks/community");
  expect(res?.status()).toBe(200);

  await expect(page).toHaveTitle(/Community decks/);
  await expect(
    page.getByRole("heading", { name: "Community decks", level: 1 }),
  ).toBeVisible();

  const card = page.locator("article").filter({ hasText: "Seed Published Deck" });
  await expect(card).toBeVisible();
  await expect(card.getByText("Magic")).toBeVisible();
  await expect(card.getByText("8 cards")).toBeVisible();
  // Partial price rules: one card priced, one not → annotated total
  await expect(card.getByText(/unpriced/)).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Open a copy in the builder" }).first(),
  ).toBeVisible();

  // ItemList JSON LD + sitemap entry
  const jsonLd = page.locator('script[type="application/ld+json"]');
  const parsed = JSON.parse((await jsonLd.textContent()) ?? "{}");
  expect(parsed["@type"]).toBe("ItemList");
  const sitemap = await page.request.get("/sitemap.xml");
  expect(await sitemap.text()).toContain("/decks/community");
});

test("game and format filters narrow without a reload (AC-2)", async ({
  page,
}) => {
  test.skip(!!process.env.CI, "DATABASE_URL not configured in CI");

  await page.goto("/decks/community");

  await page.getByRole("link", { name: "Pokémon" }).click();
  await expect(page.getByText("No decks match these filters.")).toBeVisible();
  await expect(page).toHaveURL(/game=pokemon/);

  await page.getByRole("link", { name: "Magic" }).click();
  await expect(
    page.locator("article").filter({ hasText: "Seed Published Deck" }),
  ).toBeVisible();

  // Out of range page clamps back to page 1 instead of an empty error page
  await page.goto("/decks/community?page=99");
  await expect(
    page.locator("article").filter({ hasText: "Seed Published Deck" }),
  ).toBeVisible();
});

test("copy flow prefills from a published deck; unpublished decks redirect (AC-3)", async ({
  page,
}) => {
  test.skip(!!process.env.CI, "DATABASE_URL not configured in CI");

  await page.goto("/decks/community");
  await page
    .getByRole("link", { name: "Open a copy in the builder" })
    .first()
    .click();

  await page.waitForURL(/\/decks\/new\?copy=/);
  await expect(page.getByText(/Copying “Seed Published Deck”/)).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Deck list" }).getByText("8 cards", { exact: true }),
  ).toBeVisible();

  // Unpublished deck id → redirect to the directory, never an error page
  await page.goto(`/decks/new?copy=00000000-0000-4000-8000-000000000001`);
  await page.waitForURL(/\/decks\/community$/);
  await expect(
    page.getByRole("heading", { name: "Community decks", level: 1 }),
  ).toBeVisible();
});

test("no publish affordance renders without Clerk keys (AC-3 dormant state)", async ({
  page,
}) => {
  test.skip(!!process.env.CI, "DATABASE_URL not configured in CI");
  test.skip(
    Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY),
    "Clerk keys configured; dormant state not applicable",
  );

  await page.goto(PUBLISHED);
  await expect(
    page.getByRole("button", { name: "Sign in to publish" }),
  ).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Publish to community" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Delete" })).toHaveCount(0);
  // The share view still works
  await expect(page.getByRole("heading", { name: "Seed Published Deck" })).toBeVisible();
});

test("community nav link works at 320px (AC-8)", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/decks/community");
  const nav = page.getByRole("navigation", { name: "Main" });
  await expect(nav.getByRole("link", { name: "Community" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Gallery" })).toBeVisible();
});

test("newest published deck sorts first (AC-2 ordering)", async ({ page }) => {
  test.skip(!!process.env.CI, "DATABASE_URL not configured in CI");

  await page.goto("/decks/community");

  const names = await page.locator("article h2").allTextContents();
  expect(names.length).toBeGreaterThanOrEqual(2);
  expect(names.indexOf("Seed Published Deck")).toBeLessThan(
    names.indexOf("Seed Older Published Deck"),
  );

  // The copy CTA that ships first is therefore the newest deck
  const firstCta = page
    .getByRole("link", { name: "Open a copy in the builder" })
    .first();
  await expect(
    firstCta.locator("xpath=ancestor::article//h2"),
  ).toHaveText("Seed Published Deck");
});
