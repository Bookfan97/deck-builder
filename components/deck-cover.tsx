import { CardImage } from "@/components/card-image";
import { pickCoverCards } from "@/lib/deck-cover";

/** Key-card strip for a deck tile. Decorative: the deck name carries it. */
export function DeckCover({
  cards,
}: {
  cards: Parameters<typeof pickCoverCards>[0];
}) {
  const covers = pickCoverCards(cards);
  if (covers.length === 0) return null;
  return (
    <div aria-hidden="true" className="mb-3 grid grid-cols-4 gap-1.5">
      {covers.map((card) => (
        <div
          key={card.id}
          className="relative aspect-[5/7] overflow-hidden rounded bg-muted"
        >
          <CardImage src={card.image} alt="" sizes="(max-width: 640px) 25vw, 120px" />
        </div>
      ))}
    </div>
  );
}
