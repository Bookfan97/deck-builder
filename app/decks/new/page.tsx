import { redirect } from "next/navigation";
import { findGalleryDeck } from "@/content/gallery";
import { getDeck } from "@/lib/decks";
import { DeckBuilder } from "@/components/deck-builder";
import type { StoredCard } from "@/lib/decks";

type SearchParams = Promise<{ gallery?: string; copy?: string }>;

// Gallery prefill is request bound (ADR 0001 AC-3): ?gallery= resolves
// server side; unknown slugs land on the gallery, never an error page.
export const instant = false;

export default async function NewDeckPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { gallery, copy } = await searchParams;

  let prefill:
    | { name: string; game: "mtg" | "pokemon"; format: string; cards: StoredCard[] }
    | undefined;
  if (copy !== undefined) {
    // Community copy flow (ADR 0002 AC-3): published decks only, read only.
    const deck = await getDeck(copy).catch(() => null);
    if (!deck || !deck.publishedAt) redirect("/decks/community");
    prefill = { name: deck.name, game: deck.game, format: deck.format, cards: deck.cards };
  } else if (gallery !== undefined) {
    const deck = findGalleryDeck(gallery);
    if (!deck) redirect("/decks/gallery");
    prefill = { name: deck.name, game: deck.game, format: deck.format, cards: deck.cards };
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-semibold">Build a Deck</h1>
      {prefill && (
        <p className="mb-4 text-sm text-muted-foreground">
          Copying “{prefill.name}” — nothing is saved until you save it.
        </p>
      )}
      <DeckBuilder
        initialGame={prefill?.game}
        initialFormat={prefill?.format}
        initialName={prefill?.name}
        initialDeck={prefill?.cards}
      />
    </div>
  );
}
