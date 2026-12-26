import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// WCAG 1.4.11: the boundary of a control needs 3:1 against its page.
// Reads the real token values out of globals.css so any future token change
// that breaks the ratio fails here (the 2026-12-24 audit measured 1.26:1 /
// 1.25:1 for the old boundary in light / dark).
const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

function block(selector: string): string {
  const start = css.indexOf(`${selector} {`);
  expect(start, `${selector} block missing`).toBeGreaterThan(-1);
  return css.slice(start, css.indexOf("}", start));
}

function token(selector: string, name: string): string {
  const match = block(selector).match(new RegExp(`${name}:\\s*([^;]+);`));
  expect(match, `${name} missing in ${selector}`).toBeTruthy();
  return match![1];
}

/** oklch(L C H) → WCAG relative luminance (sRGB). */
function luminance(oklch: string): number {
  const [l, c, h] = oklch.match(/[\d.]+/g)!.slice(0, 3).map(Number);
  const rad = (h ?? 0) * (Math.PI / 180);
  const a = (c ?? 0) * Math.cos(rad);
  const b = (c ?? 0) * Math.sin(rad);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const r = 4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_;
  const g = -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_;
  const bl = -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_;
  return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
}

function contrast(a: number, b: number): number {
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}

describe("control boundary contrast (WCAG 1.4.11)", () => {
  it("clears 3:1 in the light theme", () => {
    const bg = luminance(token(":root", "--background"));
    const input = luminance(token(":root", "--control-border"));
    expect(contrast(bg, input)).toBeGreaterThanOrEqual(3);
  });

  it("clears 3:1 in the dark theme", () => {
    const bg = luminance(token(".dark", "--background"));
    const input = luminance(token(".dark", "--control-border"));
    expect(contrast(bg, input)).toBeGreaterThanOrEqual(3);
  });
});
