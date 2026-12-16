import { DeckBuilder } from "@/components/deck-builder";

export default function NewDeckPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold">Build a Deck</h1>
      <DeckBuilder />
    </div>
  );
}
