import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Query syntax — Deck Builder",
  description:
    "Exactly what card search accepts: facet tokens for Magic and Pokémon, URL parameters for deep links, and how filter persistence works.",
};

// The catalog is a GET form: the URL IS the query state. Every token below
// is exactly what the translators emit (lib/api/scryfall-query.ts and
// lib/api/tcgdex-query.ts) — tests/syntax-guide.test.ts locks this page to
// those fixtures so the guide can never document syntax we reject.

function Row({ input, means }: { input: string; means: string }) {
  return (
    <tr>
      <td className="whitespace-pre-wrap py-1 pr-4 font-mono text-xs align-top">
        {input}
      </td>
      <td className="py-1 text-sm text-muted-foreground">{means}</td>
    </tr>
  );
}

export default function SyntaxGuidePage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-semibold">Query syntax</h1>
      <p className="mb-6 text-sm text-muted-foreground">
        Card search is a plain GET form: whatever you pick becomes the URL, so
        any filtered view can be bookmarked, shared, or restored. Tokens below
        are exactly what our translators send to the card sources.
      </p>

      <h2 className="mb-2 text-xl font-semibold">Magic (Scryfall-backed)</h2>
      <p className="mb-3 text-sm text-muted-foreground">
        The search box passes text straight to Scryfall, so Scryfall query
        syntax works directly (for example{" "}
        <code className="rounded bg-muted px-1 text-xs text-foreground">
          t:instant ci:u
        </code>
        ). The filter panel writes these tokens for you:
      </p>
      <table className="mb-6 w-full text-left">
        <tbody>
          <Row
            input="t:creature"
            means="Type facet (Exclude checked → -t:creature)"
          />
          <Row
            input="ci:w / ci:wu …"
            means="Color identity (Multicolor → ci>=2)"
          />
          <Row input="s:khm" means="Set code (case-insensitive)" />
          <Row
            input="r:mythic"
            means="Rarity: common, uncommon, rare, mythic"
          />
          <Row
            input="usd>=1 usd<=5"
            means="Price range in USD (numbers only)"
          />
          <Row
            input="q, game, type, not, ci, set, rarity, usdMin, usdMax, page"
            means="URL parameters — deep-link any of these"
          />
        </tbody>
      </table>
      <p className="mb-6 text-sm text-muted-foreground">
        Multiple tokens combine with spaces (all must match). Results paginate
        on Scryfall&apos;s own 175-card pages.
      </p>

      <h2 className="mb-2 text-xl font-semibold">Pokémon (TCGdex-backed)</h2>
      <p className="mb-3 text-sm text-muted-foreground">
        The search box matches names{" "}
        <strong>case-insensitively, contains</strong> (for example{" "}
        <code className="rounded bg-muted px-1 text-xs text-foreground">
          charizard
        </code>{" "}
        finds every Charizard card).
      </p>
      <table className="mb-6 w-full text-left">
        <tbody>
          <Row
            input="set.id:sv06"
            means="Set id, exact and case-significant (sv06 vs A1)"
          />
          <Row
            input="rarity:Rare"
            means="One of: Common, Uncommon, Rare, Rare Holo, Amazing Rare, Promo"
          />
          <Row input="hp=gte:100" means="HP at least 100 (combines with lte)" />
          <Row
            input="hp=lte:200"
            means="HP at most 200 (both bounds apply together)"
          />
          <Row
            input="q, game, set, rarity, hpMin, hpMax, page"
            means="URL parameters — deep-link any of these"
          />
        </tbody>
      </table>
      <p className="mb-6 text-sm text-muted-foreground">
        Price cannot filter Pokémon results: our data source does not expose it
        (card prices stay on each card&apos;s detail page). Results paginate in
        pages of 48.
      </p>

      <h2 className="mb-2 text-xl font-semibold">Filter persistence</h2>
      <p className="mb-3 text-sm text-muted-foreground">
        Any view with filters active is remembered: a later bare visit to the
        catalog restores the last filter set, and named sets can be saved,
        applied, and removed next to the filter panel. Clear filters always wins
        over restoration.
      </p>

      <p className="text-sm">
        <Link href="/cards" className="underline underline-offset-4">
          Back to card search
        </Link>
      </p>
    </div>
  );
}
