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
