import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Card detail rules text + per-format badges (NDA-394). Card ids verified
// live against TCGdex/Scryfall at build time:
//   sv6-130   Dragapult ex — attacks w/ damage + effect, mark H (Standard ✔)
//   sv03-125  Charizard ex — Ability w/ rules text, mark G (rotated → ✘ + reason)

test("Pokemon card page renders attacks with cost/damage/effect and a legal badge", async ({
  page,
}) => {
  await page.goto("/cards/pokemon/sv6-130");
  await expect(
    page.getByRole("heading", { name: "Dragapult ex" }),
  ).toBeVisible();
  // Attacks: cost, name, damage, attack effect.
  await expect(page.getByText("Jet Headbutt")).toBeVisible();
  await expect(page.getByText("Phantom Dive")).toBeVisible();
  await expect(
    page.getByText("Put 6 damage counters", { exact: false }),
  ).toBeVisible();
  // Regulation mark H is inside the window → Standard badge passes.
  await expect(page.getByText(/Standard\s*✔/)).toBeVisible();
});

test("Pokemon card page shows abilities and a rotation reason on an illegal badge", async ({
  page,
}) => {
  await page.goto("/cards/pokemon/sv03-125");
  await expect(
    page.getByRole("heading", { name: "Charizard ex" }),
  ).toBeVisible();
  await expect(
    page.getByText("Infernal Reign", { exact: false }),
  ).toBeVisible();
  await expect(page.getByText(/Standard\s*✘/)).toBeVisible();
  await expect(
    page.getByText(/Regulation mark G has rotated out/),
  ).toBeVisible();
});

test("MTG card page keeps oracle text and badges every supported format, axe clean", async ({
  page,
}) => {
  await page.goto("/cards?q=sol+ring&game=mtg");
  await page
    .getByRole("link", { name: "Sol Ring", exact: false })
    .first()
    .click();
  await page.waitForURL(/\/cards\/mtg\//);
  await expect(page.getByRole("heading", { name: "Sol Ring" })).toBeVisible();
  // Oracle box (mana cost line) still renders.
  await expect(page.getByText(/\{1\}/)).toBeVisible();
  // All three supported formats badge; reason visible on the illegal one.
  await expect(page.getByText(/Standard\s*[✔✘]/)).toBeVisible();
  await expect(page.getByText(/Pioneer\s*[✔✘]/)).toBeVisible();
  await expect(page.getByText(/Modern\s*[✔✘]/)).toBeVisible();
  // The resolved printing may be illegal in all three (Commander-only
  // printing) — reason text appears on every illegal badge.
  await expect(page.getByText(/This printing is/).first()).toBeVisible();

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();
  expect(
    results.violations.map((v) => ({ id: v.id, nodes: v.nodes.length })),
  ).toEqual([]);
});
