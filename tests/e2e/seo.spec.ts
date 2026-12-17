import { test, expect } from "@playwright/test";

test("SEO: card detail metadata, robots.txt, and sitemap.xml", async ({
  page,
}) => {
  // Card detail carries a real title
  await page.goto("/cards?q=sol+ring&game=mtg");
  await page
    .getByRole("link", { name: /Sol Ring/ })
    .first()
    .click({ timeout: 10_000 });
  await expect(page).toHaveTitle(/Sol Ring — Deck Builder/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    /Sol Ring/,
  );

  // robots points at the sitemap
  const robots = await page.request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain("Sitemap:");

  // sitemap lists the core routes
  const sitemap = await page.request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  const xml = await sitemap.text();
  expect(xml).toContain("<urlset");
  expect(xml).toContain("/cards");
});
