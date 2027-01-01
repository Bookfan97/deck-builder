import { Breadcrumbs } from "@/components/breadcrumbs";
import { buttonVariants } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@clerk/nextjs/server";
import { getDeck } from "@/lib/decks";
import { DeckStats } from "@/components/deck-stats";
import { LegalityChip } from "@/components/legality-chip";
import { ShareButtons } from "@/components/share-buttons";
import { claimDeckAction } from "@/app/decks/new/actions";
import { ExportButtons } from "@/components/export-buttons";
import { exportMtgText, exportPokemonText, exportJson } from "@/lib/export";
import {
  tcgplayerSearchUrl,
  AFFILIATE_DISCLOSURE_LINE,
} from "@/lib/commerce/tcgplayer";
import { validateDeck } from "@/lib/validation";
import { historyEnabledFor } from "@/lib/billing/history";
import { deepAnalysisEnabledFor } from "@/lib/billing/deep-analysis";
import { DeepAnalysis, DeepAnalysisUpsell } from "@/components/deep-analysis";
import { isDeckOwner } from "@/lib/history";
import { billingConfig } from "@/lib/billing/checkout";
import { PublishControlsSlot } from "@/components/clerk-slots";
import {
  getDeckPrices,
  summarizeDeckPrices,
  formatPricesAsOf,
} from "@/lib/pricing";

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ edit?: string; claim?: string; pub?: string }>;

const PUB_MESSAGES: Record<string, { text: string; bad?: boolean }> = {
  ok: { text: "Published to the community ✓" },
  unpub: { text: "Unpublished. It is no longer in the directory." },
  illegal: {
    text: "Couldn't publish. Fix the validation issues above first.",
    bad: true,
  },
  owned: {
    text: "This deck belongs to another account. Claim it before publishing.",
    bad: true,
  },
  signin: { text: "Sign in to publish.", bad: true },
  ratelimited: { text: "Too many requests. Try again shortly.", bad: true },
  error: { text: "Something went wrong. Try again.", bad: true },
};

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<{ title: string; description: string }> {
  const { id } = await params;
  const deck = await getDeck(id).catch(() => null);
  if (!deck)
    return {
      title: "Deck not found",
      description: "This deck does not exist.",
    };
  const format = deck.format.charAt(0).toUpperCase() + deck.format.slice(1);
  const game = deck.game === "mtg" ? "Magic" : "Pokémon";
  return {
    title: `${deck.name} — ${game} ${format} deck`,
    description: `${deck.cardCount}-card ${game} ${format} deck on deck-builder: validation, analysis, and a shareable link.`,
  };
}

const SECTIONS = [
  { id: "analysis", label: "Analysis" },
  { id: "cards", label: "Cards" },
  { id: "actions", label: "Actions" },
];

const SECTION_HEADING = "mb-2 font-mono text-sm font-medium";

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
  const { edit, claim, pub } = await searchParams;
  const deck = await getDeck(id).catch(() => null);
  if (!deck) notFound();
  const canEdit = Boolean(edit && edit === deck.editToken);

  // Publish state (ADR 0002), all env gated: without Clerk keys no publish
  // UI renders at all.
  const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
  let userId: string | null = null;
  if (clerkEnabled) {
    try {
      const { auth } = await import("@clerk/nextjs/server");
      userId = (await auth()).userId;
    } catch {
      userId = null;
    }
  }
  const signedIn = Boolean(userId);
  const ownerOk = deck.ownerId === null || deck.ownerId === userId;
  const validationFails =
    validateDeck(deck.game, deck.cards, deck.format).length > 0;
  const pubMessage = pub
    ? (PUB_MESSAGES[pub] ?? PUB_MESSAGES.error)
    : undefined;

  // Claim affordance: signed-in creator holding the edit token, deck unclaimed
  // or already theirs. auth() is guarded — no Clerk keys means no claim UI.
  let canClaim = false;
  if (canEdit && process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    try {
      const a = await auth();
      canClaim =
        Boolean(a.userId) &&
        (deck.ownerId === null || deck.ownerId === a.userId);
    } catch {
      canClaim = false;
    }
  }

  // Pro history link (ADR 0005): signed-in owner of a Pro account only. The
  // gate is false without billing, so nothing renders there.
  const showHistory =
    isDeckOwner(deck.ownerId, userId) && (await historyEnabledFor(userId!));

  // Pro deep analysis (NDA-308): fail-closed on the viewer's entitlement.
  // Billing off → nothing renders (dormant); billing on → Pro viewers get the
  // panel, everyone else an upsell. Free curve/balance above stays ungated.
  const deepEnabled = await deepAnalysisEnabledFor(userId);
  const showDeepUpsell = !deepEnabled && Boolean(billingConfig());

  // Absolute URL for the share link/QR (works behind Vercel's proxy headers)
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? "http";
  const shareUrl = `${proto}://${host}/decks/${deck.id}`;

  // Runtime prices (ADR 0001): never stored, 24h cache, degrade to AC-6.
  // Inline await (no Suspense): the [id] segment's metadata phase would
  // prerender a 200 shell ahead of the notFound gate above.
  const { prices, fetchedAt } = await getDeckPrices(
    deck.game,
    deck.cards.map((c) => c.id),
  );
  const summary = summarizeDeckPrices(
    deck.cards.map((c) => ({
      price: prices.get(c.id) ?? null,
      count: c.count,
    })),
  );

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <Breadcrumbs
        trail={[
          isDeckOwner(deck.ownerId, userId)
            ? { href: "/decks", label: "My decks" }
            : { href: "/", label: "Home" },
        ]}
      />
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
        <h1 className="break-words text-2xl font-semibold" title={deck.name}>
          {deck.name}
        </h1>
        <div className="flex shrink-0 flex-col items-start gap-0.5 sm:items-end sm:text-right">
          <LegalityChip
            game={deck.game}
            cards={deck.cards}
            format={deck.format}
          />
          <span className="text-sm text-muted-foreground">
            {deck.cardCount} card{deck.cardCount === 1 ? "" : "s"} ·{" "}
            {deck.game === "mtg" ? "Magic" : "Pokémon"} ·{" "}
            {deck.format.charAt(0).toUpperCase() + deck.format.slice(1)}
          </span>
          <span
            className={`text-sm font-medium tabular-nums ${
              summary.pricedCount === 0 ? "text-muted-foreground" : ""
            }`}
          >
            {summary.text}
          </span>
          <span className="text-xs text-muted-foreground">
            {formatPricesAsOf(fetchedAt)}
          </span>
        </div>
      </div>

      <nav
        aria-label="Deck sections"
        className="sticky top-0 z-10 mb-4 flex gap-1 border-b bg-background py-2 print:hidden"
      >
        {SECTIONS.map(({ id, label }) => (
          <a
            key={id}
            href={`#${id}`}
            className={buttonVariants({
              variant: "ghost",
              size: "sm",
              className: "font-mono",
            })}
          >
            {label}
          </a>
        ))}
      </nav>

      <section id="analysis" aria-labelledby="analysis-heading" className="scroll-mt-14">
        <h2 id="analysis-heading" className={SECTION_HEADING}>
          Analysis
        </h2>
        <div className="rounded-lg border [&>:last-child]:border-b-0">
          <DeckStats
            game={deck.game}
            cards={deck.cards}
            format={deck.format}
          />
        </div>
        {deepEnabled && (
          <DeepAnalysis
            game={deck.game}
            format={deck.format}
            cards={deck.cards}
          />
        )}
        {showDeepUpsell && <DeepAnalysisUpsell />}
      </section>

      <section id="cards" aria-labelledby="cards-heading" className="mt-8 scroll-mt-14">
        <h2 id="cards-heading" className={SECTION_HEADING}>
          Cards
        </h2>
        <div className="rounded-lg border">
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
                <span className="block break-words text-sm">{card.name}</span>
                {card.subtitle && (
                  <span className="block break-words text-xs text-muted-foreground">
                    {card.subtitle}
                  </span>
                )}
              </span>
              <PriceCell price={prices.get(card.id) ?? null} />
              <span className="text-sm tabular-nums">×{card.count}</span>
            </li>
          ))}
        </ul>
        </div>
      </section>

      <section
        id="actions"
        aria-labelledby="actions-heading"
        className="mt-8 scroll-mt-14 print:hidden"
      >
        <h2 id="actions-heading" className={SECTION_HEADING}>
          Actions
        </h2>
        <div>
          <ShareButtons
            shareUrl={shareUrl}
            imageUrl={`/decks/${deck.id}/opengraph-image`}
          />
        </div>

        {showHistory && (
          <p className="mt-3 text-sm">
            <Link
              href={`/decks/${deck.id}/history`}
              className="underline underline-offset-4"
            >
              Deck history
            </Link>
          </p>
        )}

        {claim && (
          <p
            role={claim === "ok" ? "status" : "alert"}
            className={`mt-3 text-sm ${claim === "ok" ? "text-success" : "text-destructive"}`}
          >
            {claim === "ok"
              ? "Saved to your decks ✓"
              : claim === "signin"
                ? "Sign in first, then claim this deck."
                : claim === "cap"
                  ? "Free accounts keep 5 saved decks. Upgrade to Pro for unlimited."
                  : "This deck couldn't be claimed — invalid link or owned by another account."}
            {claim === "cap" && (
              <>
                {" "}
                <Link href="/pro" className="underline underline-offset-4">
                  See Pro
                </Link>
              </>
            )}
          </p>
        )}

        {pubMessage && (
          <p
            role={pubMessage.bad ? "alert" : "status"}
            className={`mt-3 text-sm ${pubMessage.bad ? "text-destructive" : "text-success"}`}
          >
            {pubMessage.text}
          </p>
        )}

        {canClaim && (
          <form action={claimDeckAction} className="mt-3 print:hidden">
            <input type="hidden" name="id" value={deck.id} />
            <input type="hidden" name="editToken" value={edit} />
            <button
              type="submit"
              className={buttonVariants({ variant: "outline" })}
            >
              Save to my decks
            </button>
          </form>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 print:hidden">
          <ExportButtons
            text={
              deck.game === "mtg"
                ? exportMtgText(deck.cards)
                : exportPokemonText(deck.cards)
            }
            textLabel={deck.game === "mtg" ? "text" : "PTCGL text"}
            json={exportJson(deck)}
          />
          <div className="flex flex-wrap items-center gap-4">
            <PublishControlsSlot
              deckId={deck.id}
              editToken={edit ?? ""}
              signedIn={signedIn}
              canEdit={canEdit}
              ownerOk={ownerOk}
              published={deck.publishedAt !== null}
              validationFails={validationFails}
            />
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
              <span className="sr-only"> (opens in new tab)</span>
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
      </section>
    </div>
  );
}

// Per-card market price (unit price) with the ADR AC-6 missing state.
function PriceCell({ price }: { price: number | null }) {
  if (price == null) {
    return (
      <span className="w-16 shrink-0 text-right text-sm text-muted-foreground">
        <span aria-hidden="true">—</span>
        <span className="sr-only">price unavailable</span>
      </span>
    );
  }
  return (
    <span className="w-16 shrink-0 text-right text-sm tabular-nums">
      ${price.toFixed(2)}
    </span>
  );
}
