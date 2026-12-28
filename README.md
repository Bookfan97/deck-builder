# Deck Builder

A deck builder for trading cards — think PCPartPicker, but for TCG decks. Search a card catalog, build decks, and get instant legality validation and analysis for **Magic: The Gathering** and **Pokémon**.

**Live status:** not deployed yet (Vercel account blocked pending billing review). CI is billing-blocked (jobs never start — see Known gaps); the suite is verified locally instead.

## Features

- **Card catalog** — search both games (Scryfall for MTG, community APIs for Pokémon), card detail pages with market prices, TCGplayer buy links
- **Deck builder** — two-pane builder with debounced search, add/remove, live card count, **Standard/Pioneer/Modern** format selection
- **Format validation** — deck size, 4-copy limits (grouped by name, basic lands/Energy exempt), MTG per-format legality from Scryfall's `legalities`, Pokémon legality by regulation mark (H/I/J window); instant feedback while building
- **Deck analysis** — mana curve and type/supertype balance bars
- **Community directory** — publish a deck to `/decks/community` (validation-passing decks only) where anyone can browse, filter, and open a copy; author-only publish/unpublish/delete, no moderation queue
- **Prebuilt gallery** — six curated Standard decks at `/decks/gallery` (3 Magic, 3 Pokémon) with game filter, ItemList JSON LD, and one-click copy into the builder
- **Deck pricing** — deck totals and per-card prices on the deck view and gallery cards (Scryfall USD for MTG, TCGdex USD for Pokémon), 24h cached with an as-of line, honest partial and unavailable states
- **Synergy suggestions** — surfaces Standard-legal cards matching your deck's card-text keywords
- **Deck import** — paste any common deck list (MTGO/Arena/PTCGL/Limitless dialects), format auto-sniffed, per-line review before commit, no silent partial imports
- **Exports** — plain text, PTCGL, JSON; round-trip-tested against the parsers
- **Editing & sharing** — edit-token links for creators (share URLs are read-only); share image (OG/1200×630), QR code, copy link
- **Accounts (env-gated)** — Clerk sign-in, "My decks", claim a shared deck to your profile; runs fully unauthenticated without keys
- **Pro (env-gated, dormant until Paddle is configured)** — `/pro` checkout via Paddle, entitlement written only by a signature-verified webhook, free accounts keep 5 saved decks (Pro unlimited), Paddle-hosted Customer Portal, Pro deck history (last 30 versions per deck, restorable; ADR 0005); runs fully without `PADDLE_*` keys (ADR 0004)
- **Affiliate CTAs** — TCGplayer price + Buy on card pages with the required proximity disclosure
- **Site hygiene** — sitemap/robots/OG metadata, friendly error boundary, Arcjet edge rate limiting (Shield + sliding window), dark mode, mobile-friendly, WCAG 2.2 AA (axe-tested)

## Stack

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind 4 + shadcn/ui · Drizzle + Neon Postgres · Vitest + Playwright (15 E2E spec files) · Arcjet · GitHub Actions CI · Linear for issue tracking

## Getting started

Secrets live in **Doppler** (project `deck-builder`, config `dev` — `.doppler.yaml` is committed).

```bash
# one-time, per machine: scope the CLI to this repo (writes the doppler config)
doppler setup                      # or: doppler setup --project deck-builder --config dev

# refresh the local .env from Doppler (drizzle-kit and Next read it directly)
doppler secrets download --no-file --format env > .env

npm install
doppler run -- npm run db:migrate  # apply schema
doppler run -- npm run dev         # http://localhost:3000 — secrets injected
```

`npm run dev` without `doppler run` still works for everything except database-backed features (deck save/edit), since `DATABASE_URL` comes from `.env` or Doppler.

## Scripts

| Command | What |
|---|---|
| `npm run dev` / `build` / `start` | Next.js dev / production build / serve |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | E2E tests (Playwright; needs dev server — started automatically) |
| `npm run lint` | ESLint |
| `npm run db:generate` / `db:migrate` | Drizzle schema migration |

## Project layout

```
app/                  # routes: /cards, /decks/new, /decks/[id], /decks/gallery, /decks/community, /pro, /api/*
components/           # deck builder, stats, import dialog, exports, gallery index
content/gallery/      # six curated deck entries (typed; CI proves legality live)
lib/
  import/             # format-sniffing deck list parsers (MTG + PTCGL)
  validation/         # Standard-format rule engines (the correctness core)
  analysis/           # mana curve + balance
  suggestions/        # synergy keyword extraction
  export/             # text/PTCGL/JSON export dialects
  pricing/            # 24h-cached deck price resolution (Scryfall + TCGdex)
  billing/            # Pro entitlement, Paddle webhook/checkout/portal, free deck cap
  commerce/           # TCGplayer link builders + disclosure copy
  api/                # Scryfall + TCGdex clients
  arcjet.ts           # shared edge rate-limit + Shield client
db/                   # Drizzle schema + migrations
context/              # project docs: architecture, build plan, monetization strategy
research_notes/       # deep-research source notes (see reports/)
GLOSSARY.md           # domain language
AGENTS.md             # read this first — AI agent entry point
```

## Research & planning

- **Monetization strategy:** [`context/monetization-strategy.md`](context/monetization-strategy.md) — decided, with its Linear map ([NDA-272](https://linear.app/ndaygamedev/issue/NDA-272)) fully closed
- **Deck import/export research:** [`reports/Deck import export and site integrations.md`](reports/Deck%20import%20export%20and%20site%20integrations.md)

## Known gaps

- Pre-migration Pokémon decks still carry `images.pokemontcg.io` / `images.scrydex.com` image URLs (kept allowlisted per ADR 0003) — they render until those hosts die, then stored images go stale
- Pro billing is built and fixture-tested but **never run live**: it needs a Paddle sandbox account (prices, API key, client token, webhook secret), Clerk keys, and a deployed webhook URL. The free-deck cap's concurrency guard and Pro deck history (migration 0006) also still need a live Neon check (see ADR 0004 `verify.md`, ADR 0005)
- Clerk keys not configured yet — sign-in, deck claiming, and publishing are built but dormant until `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`/`CLERK_SECRET_KEY` are set (the Clerk MCP connection is also currently unauthorized; see Linear NDA-332 for the manual key steps)
- Pokémon Standard legality is checked by regulation mark for newly added cards; older saved cards without a captured mark stay permissive until re-edited
- Not deployed — Vercel team account blocked pending billing review; GitHub Actions runs are billing-blocked (jobs never start), so CI has not run since the dependency bumps

### Paddle sandbox fulfillment

Apply the Drizzle migrations to the sandbox app database and deploy the app before registering its webhook. Use `NEXT_PUBLIC_PADDLE_ENV=sandbox`, a `test_` client-side token, a sandbox API key, and the six catalog prices in `.env.example`. Sign in before checking out from `/pricing`. The sandbox default payment link must be set to the deployed pricing page.

In Paddle Sandbox → Events → Notifications, create a webhook destination at `https://<your-deployed-domain>/api/webhooks/paddle`. Store that destination’s signing secret as `PADDLE_WEBHOOK_SECRET`. Subscribe to `customer.created`, `customer.updated`, `transaction.completed`, `subscription.created`, `subscription.updated`, `subscription.canceled`, `subscription.activated`, `subscription.trialing`, `subscription.paused`, `subscription.resumed`, and `subscription.past_due`.

Confirm 2xx deliveries in the notification log. Match the Paddle transaction, customer, and subscription IDs to the rows in `paddle_transactions`, `paddle_customers`, and `subscriptions`. On a plan change, confirm the price and product IDs change. For a scheduled cancellation, confirm `scheduled_change_action` is `cancel` and access remains active or trialing. After immediate cancellation, confirm the stored status is `canceled` and paid access ends. The signed-in buyer can open the hosted portal from `/account`.
