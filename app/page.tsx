import Link from "next/link";
import { Button } from "@/components/ui/button";
import { HeroCards } from "@/components/hero-cards";
import { galleryDecks } from "@/content/gallery";
import { pickCoverCards } from "@/lib/deck-cover";

// One key card from each of these gallery decks. Dragapult is the Pokémon
// card; most other Pokémon art URLs currently fail upstream.
const HERO_DECKS = [
  "mono-black-midrange",
  "simic-ramp",
  "boros-tokens",
  "mono-green-landfall",
  "dragapult-dusknoir",
];

const heroImages = HERO_DECKS.flatMap((slug) => {
  const deck = galleryDecks.find((d) => d.slug === slug);
  const card = deck && pickCoverCards(deck.cards, 1)[0];
  // Scryfall serves the same art larger under /normal/.
  return card ? [card.image.replace("/small/", "/normal/")] : [];
});

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-16">
      <div className="grid items-center gap-8 lg:grid-cols-2">
        <section>
          <h1 className="text-4xl font-semibold tracking-tight lg:text-5xl">
            Build a legal deck in minutes, not hours
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Decklint searches Magic: The Gathering and Pokémon cards, keeps
            your list Standard-legal as you go, and shows you exactly what your
            deck is missing — then lets you share it with one link.
          </p>
          <div className="mt-6 flex gap-4">
            <Button asChild size="lg">
              <Link href="/decks/new">Build a Deck</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/cards">Browse Cards</Link>
            </Button>
          </div>
        </section>
        <HeroCards images={heroImages} />
      </div>

      <section className="mt-8 rounded-lg border p-4">
        <p className="text-sm">
          Not sure where to start?{" "}
          <Link
            href="/decks/gallery"
            className="font-medium text-primary underline underline-offset-4"
          >
            Start from a pre-built deck
          </Link>{" "}
          and open a copy straight in the builder.
        </p>
      </section>

      <section className="mt-12 grid gap-4 sm:grid-cols-2">
        <Feature
          title="Instant validation"
          body="Deck size, the 4-copy rule, and format legality check live while you build — every violation names the card and the fix."
          className="sm:col-span-2"
        >
          <ul className="space-y-1 rounded-lg border bg-background p-3 font-mono text-xs">
            <li className="text-destructive">
              Deck needs 52 more cards (minimum 60).
            </li>
            <li className="text-success">✓ Standard-legal</li>
          </ul>
        </Feature>
        <Feature
          title="Real analysis"
          body="Mana curve and type balance for Magic, supertype balance for Pokémon, plus Standard/Pioneer/Modern legality per card."
        >
          <div className="flex h-16 items-end gap-1.5">
            {["h-6", "h-12", "h-16", "h-10", "h-7", "h-3"].map((height, i) => (
              <span
                key={height}
                className={`flex-1 rounded-t ${height} ${CURVE_TINTS[i % CURVE_TINTS.length]}`}
              />
            ))}
          </div>
        </Feature>
        <Feature
          title="Paste, import, share"
          body="Paste any deck list from your favorite site and review every unmatched line before it commits. Export as text, PTCGL, or JSON — share as a read-only link or QR."
        >
          <div className="flex h-16 flex-wrap content-end gap-1.5 font-mono text-xs">
            {["Text", "PTCGL", "JSON", "Link", "QR"].map((format) => (
              <span key={format} className="rounded border px-2 py-1">
                {format}
              </span>
            ))}
          </div>
        </Feature>
      </section>

      <p className="mt-16 text-sm text-muted-foreground">
        Free forever for building, searching, validating, analyzing, and
        sharing.{" "}
        <Link
          href="/affiliate-disclosure"
          className="underline underline-offset-4"
        >
          How the site earns
        </Link>
      </p>
    </div>
  );
}

const CURVE_TINTS = ["bg-chart-1", "bg-chart-2", "bg-chart-3"];

/** The example under the text is illustrative, so it is hidden from AT. */
function Feature({
  title,
  body,
  className = "",
  children,
}: {
  title: string;
  body: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`flex flex-col rounded-xl border bg-card p-5 ${className}`}>
      <h2 className="font-mono text-sm font-medium">{title}</h2>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
        {body}
      </p>
      <div aria-hidden="true" className="mt-4">
        {children}
      </div>
    </div>
  );
}
