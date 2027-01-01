// Contrast guard (NDA-390): computes WCAG ratios straight from the oklch
// tokens in app/globals.css, so the measured failures the UX audit found
// (focus ring 1.54:1, control borders 1.26:1, placeholder tile 4.34:1) cannot
// return. Thresholds are the SC values themselves.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");

function tokensIn(selector: string): Record<string, string> {
  // Several :root blocks exist (radius vars first); pick the one that holds
  // the color tokens (--background) so we read the real palette.
  let start = -1;
  let from = 0;
  while (true) {
    const i = css.indexOf(selector, from);
    if (i === -1) break;
    const block = css.slice(i, css.indexOf("}", i));
    if (block.includes("--background:")) {
      start = i;
      break;
    }
    from = i + selector.length;
  }
  if (start === -1)
    throw new Error(`color block for ${selector} missing from globals.css`);
  const body = css.slice(start, css.indexOf("}", start));
  const out: Record<string, string> = {};
  for (const m of body.matchAll(/--([a-z0-9-]+):\s*oklch\(([^)]+)\)/g)) {
    out[m[1]] = m[2];
  }
  return out;
}

// oklch -> sRGB (0..1), per CSS Color 4 pipeline.
function oklchToSrgb(oklch: string): [number, number, number] {
  const alphaStr = oklch.includes("/") ? oklch.split("/")[1] : "";
  const [l, c, h] = oklch.split("/")[0].trim().split(/\s+/).map(Number);
  const hr = (h * Math.PI) / 180;
  const a = c * Math.cos(hr);
  const b = c * Math.sin(hr);
  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;
  const L = l_ ** 3,
    M = m_ ** 3,
    S = s_ ** 3;
  const r = +4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S;
  const g = -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S;
  const bl = -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S;
  const enc = (x: number) =>
    x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055;
  const rgb: [number, number, number] = [r, g, bl].map((v) =>
    Math.min(1, Math.max(0, enc(v))),
  ) as [number, number, number];
  // Alpha is carried for over(); callers of this fn directly assume opaque.
  void alphaStr;
  return rgb;
}

// Composite a possibly-transparent token over an opaque backdrop (CSS
// composites alpha in gamma-encoded sRGB space).
function over(
  fgRaw: string,
  bg: [number, number, number],
): [number, number, number] {
  const alpha = fgRaw.includes("/") ? parseFloat(fgRaw.split("/")[1]) / 100 : 1;
  const fg = oklchToSrgb(fgRaw);
  return [
    alpha * fg[0] + (1 - alpha) * bg[0],
    alpha * fg[1] + (1 - alpha) * bg[1],
    alpha * fg[2] + (1 - alpha) * bg[2],
  ];
}

function luminance([r, g, b]: [number, number, number]): number {
  const lin = (v: number) =>
    v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function ratio(fgRaw: string, bgRaw: string): number {
  const bg = oklchToSrgb(bgRaw);
  const a = luminance(over(fgRaw, bg));
  const b = luminance(bg);
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}

const light = tokensIn(":root");
const dark = tokensIn(".dark");

describe("token contrast (SC 1.4.11 / 1.4.3)", () => {
  it("focus ring meets 3:1 on background, both themes, at full strength", () => {
    expect(ratio(light.ring, light.background)).toBeGreaterThanOrEqual(3);
    expect(ratio(dark.ring, dark.background)).toBeGreaterThanOrEqual(3);
  });

  it("control borders meet 3:1 on background, both themes", () => {
    expect(
      ratio(light["control-border"], light.background),
    ).toBeGreaterThanOrEqual(3);
    expect(
      ratio(dark["control-border"], dark.background),
    ).toBeGreaterThanOrEqual(3);
  });

  it("placeholder tile text meets 4.5:1, both themes", () => {
    expect(ratio(light.foreground, light.muted)).toBeGreaterThanOrEqual(4.5);
    expect(ratio(dark.foreground, dark.muted)).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps decorative border light (sanity: tokens stay distinct)", () => {
    expect(light.border).not.toBe(light["control-border"]);
  });

  // UX-10 regression net: the card grid's "No image" tile must pair
  // text-foreground with bg-muted — the token pair alone passed 4.5:1 before
  // the class fix, so the guard has to pin the class choice.
  it('card grid "No image" tile uses text-foreground on bg-muted', () => {
    const cards = readFileSync(
      join(process.cwd(), "app/cards/page.tsx"),
      "utf8",
    );
    const at = cards.indexOf("No image");
    expect(at).toBeGreaterThan(-1);
    // The div's className opens just before the text content.
    const markup = cards.slice(Math.max(0, at - 400), at);
    expect(markup).toContain("bg-muted");
    expect(markup).toContain("text-foreground");
    expect(markup).not.toContain("text-muted-foreground");
  });

  it.each([
    ["light", light],
    ["dark", dark],
  ])("text and chart tints stay legible on %s surfaces", (_, t) => {
    for (const surface of [t.background, t.card]) {
      for (const text of [t.foreground, t["muted-foreground"], t.success, t.destructive]) {
        expect(ratio(text, surface)).toBeGreaterThanOrEqual(4.5);
      }
      expect(ratio(t["control-border"], surface)).toBeGreaterThanOrEqual(3);
      expect(ratio(t.ring, surface)).toBeGreaterThanOrEqual(3);
      for (let n = 1; n <= 5; n++) {
        expect(ratio(t[`chart-${n}`], surface)).toBeGreaterThanOrEqual(3);
      }
    }
  });
});
