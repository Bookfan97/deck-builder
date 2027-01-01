// One list of card-image hosts: next.config.ts builds `remotePatterns` from it,
// and saved-deck images are checked against it. The check is ours because
// `images.unoptimized` means Next.js never enforces `remotePatterns`.
export const CARD_IMAGE_HOSTS = [
  "cards.scryfall.io",
  "api.scryfall.com",
  "images.pokemontcg.io",
  // pokemontcg.io's own data serves some printings (Judge, POR) from
  // this host; images.pokemontcg.io 404s those set ids.
  "images.scrydex.com",
  // TCGdex card images (ADR 0003 card source); stored decks keep the
  // old hosts above as well.
  "assets.tcgdex.net",
];

/** The normalized URL if `value` is an https card image on a listed host. */
export function safeCardImage(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return undefined;
  }
  const allowed =
    url.protocol === "https:" &&
    !url.port &&
    !url.username &&
    !url.password &&
    CARD_IMAGE_HOSTS.includes(url.hostname);
  // `href`, not the input: `https:cards.scryfall.io/x` parses here but resolves
  // as a relative path in a browser on an https page.
  return allowed ? url.href : undefined;
}
