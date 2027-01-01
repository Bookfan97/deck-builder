import { Breadcrumbs } from "@/components/breadcrumbs";
import { notFound } from "next/navigation";
import { getDeck } from "@/lib/decks";
import { DeckBuilder } from "@/components/deck-builder";

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ edit?: string }>;

// Editing is granted by possessing the edit token (?edit=), checked here
// server-side; share links without it are read-only (view page).
export const instant = false;

export default async function EditDeckPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { id } = await params;
  const { edit } = await searchParams;
  const deck = await getDeck(id).catch(() => null);
  if (!deck || !edit || deck.editToken !== edit) notFound();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <Breadcrumbs trail={[{ href: `/decks/${id}`, label: "Deck" }]} />
      <h1 className="mb-6 text-2xl font-semibold">Edit Deck</h1>
      <DeckBuilder
        deckId={deck.id}
        editToken={edit}
        initialGame={deck.game}
        initialFormat={deck.format}
        initialName={deck.name}
        initialDeck={deck.cards}
      />
    </div>
  );
}
