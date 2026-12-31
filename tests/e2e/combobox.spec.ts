import { test, expect } from "@playwright/test";

// ARIA combobox in the builder (NDA-392): arrows move the highlight without
// stealing focus, Enter commits, one persistent live region announces counts.

test("builder search is an ARIA combobox: arrows move, Enter adds", async ({
  page,
}) => {
  await page.goto("/decks/new");
  await page.getByLabel("Legal only").uncheck();
  // role="combobox" (NDA-392) overrides the implicit searchbox role.
  const input = page.getByRole("combobox", { name: "Search cards" });
  await input.fill("sol ring");

  const listbox = page.getByRole("listbox", { name: "Card search results" });
  await expect(listbox).toBeVisible({ timeout: 15_000 });
  await expect(input).toHaveAttribute("aria-expanded", "true");
  await expect(input).toHaveAttribute("aria-autocomplete", "list");
  await expect(input).toHaveAttribute("aria-controls", "card-search-listbox");

  // ArrowDown: highlight first option via aria-activedescendant (focus stays
  // on the input).
  await input.press("ArrowDown");
  await expect(input).toHaveAttribute("aria-activedescendant", "card-option-0");
  await expect(page.locator("#card-option-0")).toHaveAttribute(
    "aria-selected",
    "true",
  );
  // Wraps past the end back to the start.
  await input.press("ArrowUp");
  await expect(input).not.toHaveAttribute(
    "aria-activedescendant",
    "card-option-0",
  );

  await input.press("ArrowDown");
  await input.press("Enter");
  await expect(page.getByText("1 card", { exact: true })).toBeVisible();
  await expect(input).not.toHaveAttribute(
    "aria-activedescendant",
    "card-option-0",
  );

  // Pointer selection also adds (option owns the click).
  await expect(listbox).toBeVisible();
  await page.locator("#card-option-0").click();
  await expect(page.getByText("2 cards", { exact: true })).toBeVisible();
});

test("axe passes with the listbox open (NDA-392 verify regression)", async ({
  page,
}) => {
  const AxeBuilder = (await import("@axe-core/playwright")).default;
  await page.goto("/decks/new");
  await page.getByLabel("Legal only").uncheck();
  await page.getByRole("combobox", { name: "Search cards" }).fill("sol ring");
  await expect(
    page.getByRole("listbox", { name: "Card search results" }),
  ).toBeVisible({ timeout: 15_000 });
  // Highlight a row so the active-bg contrast path is covered too.
  await page.getByRole("combobox", { name: "Search cards" }).press("ArrowDown");
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();
  expect(
    results.violations.map((v) => ({ id: v.id, nodes: v.nodes.length })),
  ).toEqual([]);
});

test("search states announce through one persistent status region", async ({
  page,
}) => {
  await page.goto("/decks/new");
  await page.getByLabel("Legal only").uncheck();
  const status = page
    .getByRole("status")
    .filter({ hasText: /found|Searching/ });
  const input = page.getByRole("combobox", { name: "Search cards" });

  await input.fill("lightning bolt");
  await expect(status).toContainText(/Searching…|cards? found\./, {
    timeout: 15_000,
  });
  await expect(status).toContainText(/cards? found\./);

  await input.fill("zzzznotarealcardzzzz");
  await expect(status).toContainText("No cards found.");

  // Escape clears the query and closes the list.
  await input.fill("sol ring");
  const listbox = page.getByRole("listbox", { name: "Card search results" });
  await expect(listbox).toBeVisible({ timeout: 15_000 });
  await input.press("Escape");
  await expect(input).toHaveValue("");
  await expect(listbox).toBeHidden();
});
