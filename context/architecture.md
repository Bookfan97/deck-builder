# Architecture

## Stack

| Layer | Tool | Purpose |
|---|---|---|
| Framework | Next.js (App Router) | Web app, deployed on Vercel |
| Language | TypeScript (strict) | Type safety across the app |
| Styling | Tailwind CSS + shadcn/ui | Utility styling, component primitives |
| Database | Neon Postgres + Drizzle ORM | Deck storage, card data cache |
| Card data | Scryfall API (MTG), PokéApi / pokemontcg.io (Pokémon) | External card catalogs |
| Auth | Clerk (env-gated: sign-in, deck ownership, claim flow; runs fully unauthenticated until `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`/`CLERK_SECRET_KEY` are set) | — |
| Testing | Vitest (unit), Playwright (E2E) | Test suite |
| Tracking | Linear | Issue/epic tracking |
| Deploy | Vercel | Hosting |

---

## Folder Structure

```
deck-builder/
├── app/                  # Next.js App Router routes
│   ├── cards/            # catalog search + detail
│   └── decks/            # deck builder + deck view
├── components/           # shared UI components
├── lib/                  # business logic
│   ├── validation/       # deck rule engines (MTG, Pokémon)
│   ├── combos/           # combo/synergy detection
│   └── api/              # external card API clients
├── db/                   # Drizzle schema + migrations
├── context/              # project context documents (this folder)
├── docs/agents/          # issue tracker config
└── tests/                # unit + e2e tests
```

---

## Deployment

**Vercel** — Next.js app deployed via Git integration. Neon Postgres for the database (Vercel Marketplace integration).

---

## External Services

- **Scryfall API** — MTG card data (free, no key required, rate-limited)
- **pokemontcg.io API** — Pokémon card data (free tier with API key)
- **Neon** — Postgres database
- **Linear** — issue tracking

---

## Data Flow

1. Card search queries hit the external card APIs through `lib/api/` clients, with responses cached in Postgres to respect rate limits.
2. The deck builder holds the deck list in client state; validation runs client-side against `lib/validation/` for instant feedback, with server-side re-check on save.
3. Saved decks persist to Postgres and are shareable by URL.
4. Combo suggestions are computed from card metadata/tags in `lib/combo/`.
