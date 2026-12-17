// TCGplayer link builders — the affiliate surface (NDA-276 placement rules:
// card detail = price + Buy CTA; deck view = one search-based text link;
// never gated, always with the disclosure line underneath).

// shortcut: the Impact affiliate query param is unverified until the
// TCGplayer/Impact account is approved — wire the tag in here when it exists.
export function tcgplayerProductUrl(tcgplayerId: number | string): string {
  return `https://www.tcgplayer.com/product/${tcgplayerId}`;
}

export function tcgplayerSearchUrl(
  game: "mtg" | "pokemon",
  query?: string,
): string {
  const base = `https://www.tcgplayer.com/search/${game === "mtg" ? "magic" : "pokemon"}/product`;
  return query ? `${base}?q=${encodeURIComponent(query)}` : base;
}

/** Standing proximity disclosure — required under every CTA (FTC/ASA/EU + Impact contract). */
export const AFFILIATE_DISCLOSURE_LINE =
  "We may earn a commission if you buy — at no extra cost to you.";
