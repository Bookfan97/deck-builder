import { Breadcrumbs } from "@/components/breadcrumbs";
import { CardImage } from "@/components/card-image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ErrorState } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";
import { getCard as getMtgCard, type ScryfallCard } from "@/lib/api/scryfall";
import { getCard as getPokemonCard, type TcgdexCard } from "@/lib/api/tcgdex";
import { toResult } from "@/lib/cards/normalize";
import { mtgFormatBadges, pokemonStandardBadge } from "@/lib/validation";
import {
  tcgplayerProductUrl,
  tcgplayerSearchUrl,
  AFFILIATE_DISCLOSURE_LINE,
} from "@/lib/commerce/tcgplayer";

type Params = Promise<{ game: string; id: string }>;

// TCGdex serves one extension-less image URL; the app slots want a file.
const pokeImage = (c: TcgdexCard) => (c.image ? `${c.image}.png` : undefined);

// The card id decides the whole render — request-bound, no static shell.
export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<import("next").Metadata> {
  const { game, id } = await params;
  if (game !== "mtg" && game !== "pokemon") return { title: "Card not found" };

  let card: ScryfallCard | TcgdexCard | null = null;
  try {
    card = game === "mtg" ? await getMtgCard(id) : await getPokemonCard(id);
  } catch {
    return { title: "Card", description: "Card details unavailable." };
  }
  if (!card) return { title: "Card not found" };

  const image =
    game === "mtg"
      ? (card as ScryfallCard).image_uris?.normal
      : pokeImage(card as TcgdexCard);
  const subtitle =
    game === "mtg"
      ? (card as ScryfallCard).type_line
      : toResult(card as TcgdexCard, "pokemon").subtitle;

  return {
    title: `${card.name} — Decklint`,
    description: `${subtitle} — view prices, validation, and deck synergy for ${card.name}.`,
    openGraph: {
      siteName: "Decklint",
      title: `${card.name} — Decklint`,
      description: subtitle,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export default async function CardDetailPage({ params }: { params: Params }) {
  const { game, id } = await params;

  if (game !== "mtg" && game !== "pokemon") notFound();

  let card: ScryfallCard | TcgdexCard | null;
  try {
    card = game === "mtg" ? await getMtgCard(id) : await getPokemonCard(id);
  } catch {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="mb-3 text-2xl font-semibold">
          Couldn&apos;t load this card
        </h1>
        <ErrorState message="The data service may be unavailable." />
        <p className="mt-4 text-sm">
          <Link href="/cards" className="underline underline-offset-4">
            Back to card search
          </Link>
        </p>
      </div>
    );
  }
  if (!card) notFound();

  const image =
    game === "mtg"
      ? (card as ScryfallCard).image_uris?.normal
      : pokeImage(card as TcgdexCard);

  const badges =
    game === "mtg"
      ? mtgFormatBadges((card as ScryfallCard).legalities)
      : (() => {
          const b = pokemonStandardBadge((card as TcgdexCard).regulationMark);
          return b ? [b] : [];
        })();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs trail={[{ href: "/cards", label: "Cards" }]} />
      <div className="flex flex-col gap-6 sm:flex-row">
        {image && (
          <div className="w-full max-w-xs shrink-0 self-center rounded-xl border bg-card p-3 shadow-sm sm:w-80 sm:self-start">
            <div className="relative aspect-[5/7] overflow-hidden rounded-lg bg-muted">
              <CardImage
                src={image}
                alt={card.name}
                sizes="320px"
                priority
              />
            </div>
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-semibold">{card.name}</h1>

          {badges.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-2 font-mono text-xs">
              {badges.map((b) => (
                <li
                  key={b.format}
                  className={`rounded border px-1.5 py-0.5 ${
                    b.legal ? "text-success" : "text-destructive"
                  }`}
                >
                  {b.format.charAt(0).toUpperCase() + b.format.slice(1)}{" "}
                  <span aria-hidden="true">{b.legal ? "✓" : "✗"}</span>
                  <span className="sr-only">
                    {b.legal ? "legal" : "not legal"}
                  </span>
                  {b.reason && (
                    <span className="ml-1 text-muted-foreground">
                      — {b.reason}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}

          {game === "mtg" ? (
            <MtgDetails card={card as ScryfallCard} />
          ) : (
            <PokemonDetails card={card as TcgdexCard} />
          )}

          <BuyRow game={game} card={card} />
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
        <p className="mt-2 font-mono text-sm tabular-nums text-muted-foreground">
          {card.mana_cost}
        </p>
      )}
      <p className="mt-2 font-mono text-sm">{card.type_line}</p>
      {oracle && (
        <p className="mt-4 whitespace-pre-line rounded-md border p-3 text-sm">
          {oracle}
        </p>
      )}
    </>
  );
}

function PokemonDetails({ card }: { card: TcgdexCard }) {
  // hp arrives as a number from TCGdex (320, not "320")
  const hp = card.hp != null ? String(card.hp) : null;
  return (
    <>
      <p className="mt-2 font-mono text-sm text-muted-foreground">
        {toResult(card, "pokemon").subtitle}
      </p>
      {card.types && card.types.length > 0 && (
        <p className="mt-2 font-mono text-sm">Types: {card.types.join(", ")}</p>
      )}
      {hp && <p className="mt-2 font-mono text-sm tabular-nums">HP: {hp}</p>}

      {/* Rules text (NDA-394): TCGdex always served these; the type never
          declared them before. */}
      {card.effect && (
        <p className="mt-4 whitespace-pre-line rounded-md border p-3 text-sm">
          {card.effect}
        </p>
      )}
      {card.abilities && card.abilities.length > 0 && (
        <div className="mt-4 space-y-2 rounded-md border p-3 text-sm">
          {card.abilities.map((a, i) => (
            <p key={`${a.name}-${i}`} className="whitespace-pre-line">
              <span className="font-medium">
                {a.type ? `${a.type}: ` : ""}
                {a.name}
              </span>
              {(a.effect ?? a.text) ? ` — ${a.effect ?? a.text}` : ""}
            </p>
          ))}
        </div>
      )}
      {card.attacks && card.attacks.length > 0 && (
        <ul className="mt-4 space-y-3">
          {card.attacks.map((a, i) => (
            <li
              key={`${a.name}-${i}`}
              className="rounded-md border p-3 text-sm"
            >
              <p className="flex flex-wrap items-baseline gap-x-2">
                {a.cost && a.cost.length > 0 && (
                  <span className="font-mono text-xs text-muted-foreground">
                    {a.cost.join(" ")}
                  </span>
                )}
                <span className="font-medium">{a.name}</span>
                {a.damage != null && (
                  <span className="ml-auto font-mono tabular-nums">{a.damage}</span>
                )}
              </p>
              {a.effect && (
                <p className="mt-1 whitespace-pre-line">{a.effect}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

// Affiliate CTA (NDA-276): MTG gets Scryfall's TCGplayer USD price + product
// link; Pokémon has no verified price source, so it gets a search link.
// Disclosure line is mandatory under every CTA (FTC proximity + Impact contract).
function BuyRow({
  game,
  card,
}: {
  game: "mtg" | "pokemon";
  card: ScryfallCard | TcgdexCard;
}) {
  const mtg = card as ScryfallCard;
  const prices = (mtg.prices ?? {}) as {
    usd?: string | null;
    usd_foil?: string | null;
  };
  const tcgplayerId = (mtg as { tcgplayer_id?: number }).tcgplayer_id;

  const href =
    game === "mtg" && tcgplayerId
      ? tcgplayerProductUrl(tcgplayerId)
      : tcgplayerSearchUrl(game, card.name);

  return (
    <div className="mt-4 rounded-md border p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-sm tabular-nums text-muted-foreground">
          {game === "mtg" && prices.usd
            ? `Market price: $${prices.usd}${prices.usd_foil ? ` · foil $${prices.usd_foil}` : ""}`
            : "Available from"}
        </span>
        <Button asChild size="lg" className="px-4">
          <a href={href} target="_blank" rel="noopener noreferrer">
            Buy on TCGplayer
            <span className="sr-only"> (opens in new tab)</span>
          </a>
        </Button>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        {AFFILIATE_DISCLOSURE_LINE}
      </p>
    </div>
  );
}
