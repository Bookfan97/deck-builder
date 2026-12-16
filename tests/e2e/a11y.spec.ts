import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const pages = [
  { path: "/", name: "home" },
  { path: "/cards?q=sol+ring&game=mtg", name: "card catalog" },
  { path: "/decks/new", name: "deck builder" },
];

for (const { path, name } of pages) {
  test(`a11y: ${name} has no axe violations`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    expect(
      results.violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.length,
        target: v.nodes[0]?.target,
      })),
    ).toEqual([]);
  });
}
