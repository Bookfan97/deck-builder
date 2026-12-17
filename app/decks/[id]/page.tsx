import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { getDeck } from "@/lib/decks";
import { DeckStats } from "@/components/deck-stats";
import { ShareButtons } from "@/components/share-buttons";
import { ExportButtons } from "@/components/export-buttons";
import { exportMtgText, exportPokemonText, exportJson } from "@/lib/export";
import {
  tcgplayerSearchUrl,
  AFFILIATE_DISCLOSURE_LINE,
} from "@/lib/commerce/tcgplayer";

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ edit?: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<{ title: string; description: string }> {
  const { id } = await params;
  const deck = await getDeck(id).catch(() => null);
  if (!deck) return { title: "Deck not found", description: "This deck does not exist." };
  const format = deck.format.charAt(0).toUpperCase() + deck.format.slice(1);
  const game = deck.game === "mtg" ? "Magic" : "Pokémon";
  return {
    title: `${deck.name} — ${game} ${format} deck`,
    description: `${deck.cardCount}-card ${game} ${format} deck on deck-builder: validation, analysis, and a shareable link.`,
  };
}

// Saved decks are read from the database per request.
export const instant = false;

export default async function DeckPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { id } = await params;
  const { edit } = await searchParams;
  const deck = await getDeck(id).catch(() => null);
  if (!deck) notFound();
  const canEdit = Boolean(edit && edit === deck.editToken);

  // Absolute URL for the share link/QR (works behind Vercel's proxy headers)
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? "http";
  const shareUrl = `${proto}://${host}/decks/${deck.id}`;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <h1 className="truncate text-2xl font-semibold" title={deck.name}>
          {deck.name}
        </h1>
        <span className="shrink-0 text-sm text-muted-foreground">
          {deck.cardCount} card{deck.cardCount === 1 ? "" : "s"} ·{" "}
          {deck.game === "mtg" ? "Magic" : "Pokémon"} ·{" "}
          {deck.format.charAt(0).toUpperCase() + deck.format.slice(1)}
        </span>
      </div>

      <div className="rounded-lg border">
        <DeckStats game={deck.game} cards={deck.cards} format={deck.format} />

        <ul className="divide-y">
          {deck.cards.map((card) => (
            <li key={card.id} className="flex items-center gap-3 px-4 py-2">
              {card.image ? (
                <div className="relative aspect-[5/7] w-8 shrink-0 overflow-hidden rounded">
                  <Image
                    src={card.image}
                    alt=""
                    fill
                    sizes="32px"
                    className="object-contain"
                  />
                </div>
              ) : (
                <div className="aspect-[5/7] w-8 shrink-0 rounded bg-muted" />
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm">{card.name}</span>
                {card.subtitle && (
                  <span className="block truncate text-xs text-muted-foreground">
                    {card.subtitle}
                  </span>
                )}
              </span>
              <span className="text-sm tabular-nums">×{card.count}</span>
            </li>
          ))}
        </ul>
      </div>

      <ShareButtons
        shareUrl={shareUrl}
        imageUrl={`/decks/${deck.id}/opengraph-image`}
      />

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <ExportButtons
          text={
            deck.game === "mtg"
              ? exportMtgText(deck.cards)
              : exportPokemonText(deck.cards)
          }
          textLabel={deck.game === "mtg" ? "text" : "PTCGL text"}
          json={exportJson(deck)}
        />
        <div className="flex items-center gap-4">
          {canEdit && (
            <Link
              href={`/decks/${deck.id}/edit?edit=${edit}`}
              className="text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Edit deck
            </Link>
          )}
          <a
            href={tcgplayerSearchUrl(deck.game)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-primary underline-offset-4 hover:underline"
          >
            Find these cards on TCGplayer
          </a>
          <Link
            href="/decks/new"
            className="text-sm text-primary underline-offset-4 hover:underline"
          >
            Build another deck
          </Link>
        </div>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        {AFFILIATE_DISCLOSURE_LINE}
      </p>
    </div>
  );
}
