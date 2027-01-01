// TCGdex asset URLs are `{base}/{quality}.{extension}` (tcgdex.dev/assets):
// the API returns only `{base}`, and most `{base}.png` URLs 404.

// Only card paths: {lang}/{series}/{set}/{localId}.
const LEGACY_PNG = /^(https:\/\/assets\.tcgdex\.net(?:\/[^/]+){4})\.png$/;
// Documented asset file names: these `.png` URLs are already well-formed.
const ASSET_FILE = /\/(low|high|symbol|logo)$/;

/** "low" is 245x337 for lists and thumbnails, "high" is 600x825. */
export function tcgdexImage(base: string, quality: "low" | "high" = "low"): string {
  return `${base}/${quality}.webp`;
}

/** Saved decks hold the old `{base}.png` form; anything else passes through. */
export function fixTcgdexImage(url: string): string {
  const base = LEGACY_PNG.exec(url)?.[1];
  return base && !ASSET_FILE.test(base) ? tcgdexImage(base) : url;
}
