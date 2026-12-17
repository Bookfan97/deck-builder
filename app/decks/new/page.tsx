import { redirect } from "next/navigation";
import { findGalleryDeck } from "@/content/gallery";
import { DeckBuilder } from "@/components/deck-builder";
import type { StoredCard } from "@/lib/decks";

type SearchParams = Promise<{ gallery?: string }>;

// Gallery prefill is request bound (ADR 0001 AC-3): ?gallery= resolves
// server side; unknown slugs land on the gallery, never an error page.
export const instant = false;

export default async function NewDeckPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { gallery } = await searchParams;

  let prefill:
    | { name: string; game: "mtg" | "pokemon"; format: string; cards: StoredCard[] }
    | undefined;
  if (gallery !== undefined) {
    const deck = findGalleryDeck(gallery);
    if (!deck) redirect("/decks/gallery");
    prefill = { name: deck.name, game: deck.game, format: deck.format, cards: deck.cards };
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-semibold">Build a Deck</h1>
      {prefill && (
        <p className="mb-4 text-sm text-muted-foreground">
          Copying “{prefill.name}” from the gallery — nothing is saved until you
          save it.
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
