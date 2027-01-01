import { safeCardImage } from "@/lib/card-image-url";

interface CoverCandidate {
  id: string;
  image?: string;
  subtitle?: string;
  count: number;
  cmc?: number;
  basicEnergy?: boolean;
}

/**
 * The cards that identify a deck: lands and Energy are left out, Pokémon
 * come before Trainers, `ex` first, then by copies and mana value. Only
 * images on a known card host are returned, because published decks are
 * shown to other visitors.
 */
export function pickCoverCards(
  cards: CoverCandidate[],
  limit = 4,
): Array<{ id: string; image: string }> {
  const rank = (c: CoverCandidate) => {
    if (c.subtitle?.startsWith("Trainer")) return 2;
    return c.subtitle?.endsWith("— ex") ? 0 : 1;
  };
  return cards
    .filter((c) => !c.basicEnergy && !/^Energy|\bLand\b/.test(c.subtitle ?? ""))
    .sort(
      (a, b) =>
        rank(a) - rank(b) || b.count - a.count || (b.cmc ?? 0) - (a.cmc ?? 0),
    )
    .flatMap((c) => {
      const image = safeCardImage(c.image);
      return image ? [{ id: c.id, image }] : [];
    })
    .slice(0, limit);
}
