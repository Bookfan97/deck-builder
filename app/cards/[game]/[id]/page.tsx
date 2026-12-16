import Image from "next/image";
import { notFound } from "next/navigation";
import { getCard as getMtgCard, type ScryfallCard } from "@/lib/api/scryfall";
import { getCard as getPokemonCard, type PokemonCard } from "@/lib/api/pokemontcg";

type Params = Promise<{ game: string; id: string }>;

// The card id decides the whole render — request-bound, no static shell.
export const instant = false;

export default async function CardDetailPage({ params }: { params: Params }) {
  const { game, id } = await params;

  if (game !== "mtg" && game !== "pokemon") notFound();

  let card: ScryfallCard | PokemonCard | null;
  try {
    card = game === "mtg" ? await getMtgCard(id) : await getPokemonCard(id);
  } catch {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <p className="text-destructive text-sm">
          Failed to load this card — the data service may be unavailable.
        </p>
      </div>
    );
  }
  if (!card) notFound();

  const image =
    game === "mtg"
      ? (card as ScryfallCard).image_uris?.normal
      : (card as PokemonCard).images.large;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="flex flex-col gap-6 sm:flex-row">
        {image && (
          <div className="relative aspect-[5/7] w-56 shrink-0 self-start overflow-hidden rounded-lg border">
            <Image
              src={image}
              alt={card.name}
              fill
              sizes="224px"
              className="object-contain"
              priority
            />
          </div>
        )}
        <div>
          <h1 className="text-2xl font-semibold">{card.name}</h1>

          {game === "mtg" ? (
            <MtgDetails card={card as ScryfallCard} />
          ) : (
            <PokemonDetails card={card as PokemonCard} />
          )}
        </div>
      </div>
    </div>
  );
}

function MtgDetails({ card }: { card: ScryfallCard }) {
  const oracle = typeof card.oracle_text === "string" ? card.oracle_text : null;
  return (
    <>
      {card.mana_cost && (
        <p className="mt-1 text-sm text-muted-foreground">{card.mana_cost}</p>
      )}
      <p className="mt-2 text-sm">{card.type_line}</p>
      {oracle && (
        <p className="mt-4 whitespace-pre-line rounded-md border p-3 text-sm">
          {oracle}
        </p>
      )}
    </>
  );
}

function PokemonDetails({ card }: { card: PokemonCard }) {
  const hp = typeof card.hp === "string" ? card.hp : null;
  return (
    <>
      <p className="mt-1 text-sm text-muted-foreground">
        {[card.supertype, ...card.subtypes].join(" — ")}
      </p>
      {card.types && card.types.length > 0 && (
        <p className="mt-2 text-sm">Types: {card.types.join(", ")}</p>
      )}
      {hp && <p className="mt-2 text-sm">HP: {hp}</p>}
    </>
  );
}
