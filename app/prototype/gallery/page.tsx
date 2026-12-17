// PROTOTYPE — throwaway (wayfinder ticket NDA-325), not production.
// Plan: three variants of the pre-built gallery index + deck entry, switchable
// via ?variant= on a throwaway /prototype/gallery route.
// Axis: structure/density — A Directory / B Showcase / C Featured.
import Link from "next/link";
import { PrototypeSwitcher } from "@/components/prototype-switcher";

export const instant = false;

type SearchParams = Promise<{ variant?: string }>;

// Mock, product-shaped data — 6 curated decks (3 per game), per the map's Notes.
const DECKS = [
  {
    name: "Boros Tokens Aggro",
    game: "Magic",
    format: "Standard",
    archetype: "Aggro",
    cardCount: 60,
    price: 64,
    blurb:
      "Go wide fast with token makers and pump, then close the game before the opponent stabilizes. A straightforward first Standard deck.",
  },
  {
    name: "Mono-Black Midrange",
    game: "Magic",
    format: "Standard",
    archetype: "Midrange",
    cardCount: 60,
    price: 88,
    blurb:
      "Removal, resilient threats, and card advantage. Trades efficiently every turn and punishes greedy starts.",
  },
  {
    name: "Simic Ramp",
    game: "Magic",
    format: "Standard",
    archetype: "Control",
    cardCount: 60,
    price: 71,
    blurb:
      "Accelerate into oversized threats a turn early. Play lands, stay alive, overwhelm the late game.",
  },
  {
    name: "Charizard ex Control",
    game: "Pokémon",
    format: "Standard",
    archetype: "Control",
    cardCount: 60,
    price: 52,
    blurb:
      "Fast setup, one-shot pressure, and disruption that slows opponents down. The classic entry point to Pokémon Standard.",
  },
  {
    name: "Raging Bolt ex Rush",
    game: "Pokémon",
    format: "Standard",
    archetype: "Aggro",
    cardCount: 60,
    price: 47,
    blurb:
      "Energy acceleration into early knockouts. Simple lines, explosive turns — good for learning attack math.",
  },
  {
    name: "Gardevoir ex Setup",
    game: "Pokémon",
    format: "Standard",
    archetype: "Setup",
    cardCount: 60,
    price: 95,
    blurb:
      "A patient engine that recycles energy and turns setup into inevitability. Rewards sequencing and planning ahead.",
  },
] as const;

const BADGE = "rounded border px-1.5 py-0.5 text-xs text-muted-foreground";

function Badges({ deck }: { deck: (typeof DECKS)[number] }) {
  return (
    <span className="flex flex-wrap gap-1.5">
      <span className={BADGE}>{deck.game}</span>
      <span className={BADGE}>{deck.format}</span>
      <span className={BADGE}>{deck.archetype}</span>
    </span>
  );
}

function Price({ value }: { value: number }) {
  return <span className="tabular-nums">≈ ${value}</span>;
}

function PageHeader({ heading, sub }: { heading: string; sub: string }) {
  return (
    <header className="mb-6">
      <h1 className="text-2xl font-semibold">{heading}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{sub}</p>
    </header>
  );
}

// A — Directory: dense rows, one line per deck. Scan and compare fast.
function VariantA() {
  return (
    <div>
      <PageHeader
        heading="Pre-built decks"
        sub="Curated, legal, and ready to copy into the builder. Prices are market estimates in USD."
      />
      <ul className="divide-y rounded-lg border">
        {DECKS.map((d) => (
          <li key={d.name} className="flex items-center gap-3 px-4 py-3">
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">{d.name}</span>
              <span className="mt-1 block truncate text-xs text-muted-foreground">
                {d.blurb}
              </span>
            </span>
            <span className="hidden shrink-0 sm:block">
              <Badges deck={d} />
            </span>
            <span className="w-16 shrink-0 text-right text-sm text-muted-foreground">
              <Price value={d.price} />
            </span>
            <Link
              href="/decks/new"
              className="shrink-0 rounded border px-2 py-0.5 text-xs hover:bg-muted"
            >
              Open a copy
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

// B — Showcase: editorial cards, full blurb, price prominent. Browse and linger.
function VariantB() {
  return (
    <div>
      <PageHeader
        heading="Pre-built decks"
        sub="Curated, legal, and ready to copy into the builder. Prices are market estimates in USD."
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {DECKS.map((d) => (
          <article key={d.name} className="flex flex-col rounded-lg border p-4">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-base font-semibold">{d.name}</h2>
              <span className="shrink-0 text-sm text-muted-foreground">
                <Price value={d.price} />
              </span>
            </div>
            <div className="mt-2">
              <Badges deck={d} />
            </div>
            <p className="mt-3 flex-1 text-sm text-muted-foreground">{d.blurb}</p>
            <Link
              href="/decks/new"
              className="mt-4 inline-flex w-fit rounded-md bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground"
            >
              Open a copy in the builder
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}

// C — Featured: one flagship deck up top, the rest as a compact shelf.
function VariantC() {
  const [hero, ...rest] = DECKS;
  return (
    <div>
      <PageHeader
        heading="Pre-built decks"
        sub="Curated, legal, and ready to copy into the builder. Prices are market estimates in USD."
      />
      <article className="rounded-lg border p-6">
        <span className={`${BADGE} border-primary text-primary`}>Start here</span>
        <div className="mt-3 flex items-baseline justify-between gap-3">
          <h2 className="text-xl font-semibold">{hero.name}</h2>
          <span className="text-sm text-muted-foreground">
            <Price value={hero.price} />
          </span>
        </div>
        <div className="mt-2">
          <Badges deck={hero} />
        </div>
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground">{hero.blurb}</p>
        <Link
          href="/decks/new"
          className="mt-4 inline-flex rounded-md bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground"
        >
          Open a copy in the builder
        </Link>
      </article>
      <h2 className="mb-3 mt-8 text-sm font-medium text-muted-foreground">
        More pre-built decks
      </h2>
      <ul className="divide-y rounded-lg border">
        {rest.map((d) => (
          <li key={d.name} className="flex items-center gap-3 px-4 py-2.5">
            <span className="min-w-0 flex-1 truncate text-sm font-medium">
              {d.name}
            </span>
            <span className="hidden shrink-0 sm:block">
              <Badges deck={d} />
            </span>
            <span className="w-16 shrink-0 text-right text-sm text-muted-foreground">
              <Price value={d.price} />
            </span>
            <Link
              href="/decks/new"
              className="shrink-0 text-xs text-primary underline-offset-4 hover:underline"
            >
              Open a copy
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

const VARIANTS = [
  { key: "A", name: "Directory", Component: VariantA },
  { key: "B", name: "Showcase", Component: VariantB },
  { key: "C", name: "Featured", Component: VariantC },
];

export default async function GalleryPrototypePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { variant } = await searchParams;
  const current = VARIANTS.find((v) => v.key === variant) ?? VARIANTS[0];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <current.Component />
      <PrototypeSwitcher
        variants={VARIANTS.map(({ key, name }) => ({ key, name }))}
        current={current.key}
      />
    </div>
  );
}
