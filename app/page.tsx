import Link from "next/link";

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-16">
      <section className="max-w-2xl">
        <h1 className="text-4xl font-semibold tracking-tight">
          Build a legal deck in minutes, not hours
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Decklint searches Magic: The Gathering and Pokémon cards, keeps
          your list Standard-legal as you go, and shows you exactly what your
          deck is missing — then lets you share it with one link.
        </p>
        <div className="mt-6 flex gap-4">
          <Link
            href="/decks/new"
            className="rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/80 active:translate-y-px"
          >
            Build a Deck
          </Link>
          <Link
            href="/cards"
            className="rounded-md border px-5 py-2.5 text-sm font-medium hover:bg-muted active:translate-y-px"
          >
            Browse Cards
          </Link>
        </div>
      </section>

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

      <section className="mt-16 grid gap-8 sm:grid-cols-3">
        <Feature
          title="Instant validation"
          body="Deck size, the 4-copy rule, and format legality check live while you build — every violation names the card and the fix."
        />
        <Feature
          title="Real analysis"
          body="Mana curve and type balance for Magic, supertype balance for Pokémon, plus Standard/Pioneer/Modern legality per card."
        />
        <Feature
          title="Paste, import, share"
          body="Paste any deck list from your favorite site and review every unmatched line before it commits. Export as text, PTCGL, or JSON — share as a read-only link or QR."
        />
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

function Feature({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <h2 className="text-sm font-semibold">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {body}
      </p>
    </div>
  );
}
