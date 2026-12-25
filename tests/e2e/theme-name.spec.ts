import { test, expect } from "@playwright/test";

// SC 2.5.3 Label in Name (NDA-390): the accessible name must contain the
// visible label, in both themes.
test("theme toggle name contains its visible text in both themes", async ({
  page,
}) => {
  await page.goto("/");
  const toggle = page.getByRole("button", { name: /^Toggle theme/ });
  for (const visible of ["Dark", "Light"]) {
    await expect(toggle).toHaveText(visible);
    const name = (await toggle.getAttribute("aria-label")) ?? "";
    expect(name).toContain(visible);
    await toggle.click();
  }
});
