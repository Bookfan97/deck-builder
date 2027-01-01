import { test, expect } from "@playwright/test";

test("save → edit → update → share link stays read-only", async ({ page }) => {
  // CI has no DATABASE_URL (gitignored .env, no secret configured yet)
  test.skip(!!process.env.CI, "DATABASE_URL not configured in CI");

  // Build and save
  await page.goto("/decks/new");
  await page.getByLabel("Legal only").uncheck();
  await page.getByLabel("Search cards").fill("sol ring");
  const addSolRing = page.getByRole("option", { name: "Sol Ring" });
  await expect(addSolRing).toBeVisible({ timeout: 10_000 });
  await addSolRing.click();
  await page.getByLabel("Deck name").fill("Edit Test Deck");
  await page.getByRole("button", { name: "Save", exact: true }).click();

  // Save redirect carries the edit token — Edit link appears
  await page.waitForURL(/\/decks\/[0-9a-f-]{36}\?edit=/);
  await expect(page.getByRole("link", { name: "Edit deck" })).toBeVisible();
  const shareUrl = new URL(page.url()).pathname; // strip ?edit= — this is the read-only link

  // Open the editor — deck and name load (visible filter: the previous
  // route lingers hidden in the DOM after client navigations)
  await page.getByRole("link", { name: "Edit deck" }).click();
  await expect(page.getByRole("heading", { name: "Edit Deck" })).toBeVisible();
  await expect(
    page.getByLabel("Deck name").filter({ visible: true }),
  ).toHaveValue("Edit Test Deck");
  await expect(
    page.getByLabel("count 1").filter({ visible: true }),
  ).toBeVisible();

  // Change it and update
  await page.getByRole("button", { name: "Add one Sol Ring" }).click();
  await page.getByRole("button", { name: "Update" }).click();
  await expect(page.getByRole("button", { name: "Saved ✓" })).toBeVisible();

  // The share URL (no token) reflects the change and offers no edit link
  await page.goto(shareUrl);
  await expect(page.getByText(/2 cards · Magic/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Edit deck" })).toHaveCount(0);
});

test("edit URL without a valid token is a 404", async ({ page }) => {
  test.skip(!!process.env.CI, "DATABASE_URL not configured in CI");

  await page.goto(
    "/decks/00000000-0000-4000-8000-000000000000/edit?edit=00000000-0000-4000-8000-000000000000",
  );
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});
