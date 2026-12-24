# Architecture

## Stack

| Layer | Tool | Purpose |
|---|---|---|
| Framework | Next.js (App Router) | Web app, deployed on Vercel |
| Language | TypeScript (strict) | Type safety across the app |
| Styling | Tailwind CSS + shadcn/ui | Utility styling, component primitives |
| Database | Neon Postgres + Drizzle ORM | Deck storage |
| Card data | Scryfall API (MTG), TCGdex (Pokémon cards + prices) | External card catalogs |
| Security | Arcjet (env-gated `ARCJET_KEY`) | Edge rate limiting + Shield on API routes and actions |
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
│   ├── decks/            # deck builder + deck view
│   ├── pro/              # /pro pricing + checkout/portal server actions (ADR 0004)
│   └── api/webhooks/paddle/  # Paddle webhook — the only writer of `subscriptions`
├── components/           # shared UI components
├── lib/                  # business logic
│   ├── validation/       # deck rule engines (MTG, Pokémon)
│   ├── suggestions/      # synergy keyword extraction
│   ├── pricing/          # 24h-cached deck price resolution
│   ├── billing/          # entitlement (isPro), Paddle webhook/checkout/portal, free deck cap, Pro history + collection gates
│   ├── collection/       # Pro collection CSV parse + persistence (NDA-319)
│   └── api/              # external card API clients (Scryfall, TCGdex)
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

- **Scryfall API** — MTG card data and prices (free, no key required, rate-limited)
- **TCGdex** — Pokémon card search, detail, import resolution and prices (free, no key, MIT data; `api.tcgdex.net`; ADR 0003 — pokemontcg.io retired)
- **Paddle** (merchant of record) — Pro subscriptions, env-gated (`PADDLE_*`); checkout transaction created server-side, **webhook is the sole source of truth** for the `subscriptions` entitlement row, Customer Portal is Paddle-hosted (ADR 0004)
- **Arcjet** — edge rate limiting and attack shielding (`ARCJET_KEY`, env-gated)
- **Sentry** — error tracking, server + client (`NEXT_PUBLIC_SENTRY_DSN`, env-gated; ADR 0006 — dormant until set, chosen over Vercel built-in error tracking)
- **Neon** — Postgres database
- **Linear** — issue tracking

---

## Data Flow

1. Card search queries hit the external card APIs through `lib/api/` clients; responses ride Next's fetch cache (1h search, 24h prices) to respect upstream rate limits.
2. The deck builder holds the deck list in client state; validation runs client-side against `lib/validation/` for instant feedback, with server-side re-check on save.
3. Saved decks persist to Postgres and are shareable by URL; curated gallery decks live as typed content in `content/gallery/` and are proven legal in CI.
4. Synergy suggestions are computed from card metadata/tags in `lib/suggestions/`.
5. Deck and gallery prices resolve at read time via `lib/pricing/` (Scryfall USD, TCGdex USD) behind a 24h cache, rendering honest partial totals when coverage is incomplete.
