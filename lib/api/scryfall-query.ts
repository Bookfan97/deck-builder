// Facet state → Scryfall query syntax (NDA-393). Pure and fetch-free: the
// only new seam in the search slice, unit-tested beside the card-source
// client. Facets arrive as flat URL params (parseMtgFacets) so the catalog
// stays a GET form like the community directory.

export interface MtgFacets {
  /** Controlled select value: creature | instant | sorcery | artifact |
   *  enchantment | land | planeswalker | battle | token */
  type?: string;
  /** Negation: render as -t:<type> instead of t:<type>. */
  typeExclude?: boolean;
  /** Color identity: single letters w/u/b/r/g, or "multi" for 2+ identities. */
  ci?: string;
  /** Set code (lowercased; Scryfall accepts lowercase). */
  set?: string;
  rarity?: string;
  usdMin?: string;
  usdMax?: string;
}

export function hasAnyFacet(f: MtgFacets): boolean {
  return Boolean(f.type || f.ci || f.set || f.rarity || f.usdMin || f.usdMax);
}

/** Facets plus the 1-based result page; unknown/blank params are ignored. */
export function parseMtgFacets(
  params: Record<string, string | string[] | undefined>,
): MtgFacets & {
  page: number;
} {
  const str = (k: string) => {
    const v = params[k];
    return typeof v === "string" && v.trim() ? v : undefined;
  };
  const pageRaw = str("page");
  const page = pageRaw ? Math.max(1, parseInt(pageRaw, 10) || 1) : 1;
  return {
    type: str("type"),
    typeExclude: str("not") === "1",
    ci: str("ci"),
    set: str("set"),
    rarity: str("rarity"),
    usdMin: str("usdMin"),
    usdMax: str("usdMax"),
    page,
  };
}

/**
 * Combine the free-text term and facet tokens into one Scryfall query
 * (space = AND). Non-numeric price bounds are dropped rather than passed
 * through — they come straight from user-editable inputs.
 */
export function buildScryfallQuery(q: string, f: MtgFacets): string {
  const parts: string[] = [];
  const name = q.trim();
  if (name) parts.push(name);
  if (f.type) parts.push(`${f.typeExclude ? "-" : ""}t:${f.type}`);
  if (f.ci) parts.push(f.ci === "multi" ? "ci>=2" : `ci:${f.ci}`);
  if (f.set?.trim()) parts.push(`s:${f.set.trim().toLowerCase()}`);
  if (f.rarity) parts.push(`r:${f.rarity}`);
  const min = Number(f.usdMin);
  if (f.usdMin && Number.isFinite(min) && min >= 0) parts.push(`usd>=${min}`);
  const max = Number(f.usdMax);
  if (f.usdMax && Number.isFinite(max) && max >= 0) parts.push(`usd<=${max}`);
  return parts.join(" ");
}
