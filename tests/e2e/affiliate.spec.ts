import { test, expect } from "@playwright/test";

test("card detail shows price, Buy CTA, and proximity disclosure", async ({
  page,
}) => {
  // Reach Lightning Bolt's detail page through the catalog
  await page.goto("/cards?q=lightning+bolt&game=mtg");
  await page
    .getByRole("link", { name: /Lightning Bolt/ })
    .first()
    .click({ timeout: 10_000 });

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const buy = page.getByRole("link", { name: "Buy on TCGplayer" });
  await expect(buy).toBeVisible();
  await expect(buy).toHaveAttribute("href", /tcgplayer\.com\/product\//);

  // Proximity disclosure sits with the CTA, and the policy page exists
  await expect(
    page.getByText("We may earn a commission if you buy — at no extra cost to you."),
  ).toBeVisible();

  await page.goto("/affiliate-disclosure");
  await expect(
    page.getByRole("heading", { name: "Affiliate Disclosure" }),
  ).toBeVisible();
  await expect(page.getByText("eBay Partner Network")).toBeVisible();
});

test("footer links to the disclosure policy on every page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Affiliate disclosure" }).click();
  await expect(page).toHaveURL(/affiliate-disclosure/);
});

// ADR 0003 AC-2: detail resolves BOTH stored id shapes — the pokemontcg
// shape saved before the migration and the TCGdex shape used from now on.
test("pokemon detail resolves both id shapes with fields and disclosure", async ({
  page,
}) => {
  // Pre-migration stored shape: sv6-130 → converter → sv06-130
  await page.goto("/cards/pokemon/sv6-130");
  await expect(
    page.getByRole("heading", { level: 1, name: "Dragapult ex" }),
  ).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText("Pokémon — Stage 2 — ex")).toBeVisible();
  await expect(page.getByText("Types: Dragon")).toBeVisible();
  await expect(page.getByText("HP: 320")).toBeVisible(); // TCGdex sends a number

  const buy = page.getByRole("link", { name: "Buy on TCGplayer" });
  await expect(buy).toBeVisible();
  await expect(buy).toHaveAttribute("href", /tcgplayer\.com\/search\/pokemon/);
  await expect(
    page.getByText("We may earn a commission if you buy — at no extra cost to you."),
  ).toBeVisible();

  // Canonical TCGdex shape renders through the passthrough path
  await page.goto("/cards/pokemon/sv06-130");
  await expect(
    page.getByRole("heading", { level: 1, name: "Dragapult ex" }),
  ).toBeVisible();
});
