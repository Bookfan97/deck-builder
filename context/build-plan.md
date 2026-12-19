# Build Plan

## Core Principle

External card APIs first, deck logic second: wire real card data into a working search, then build the deck builder and validation engines on top. Validation and combo logic live in `lib/` as pure functions with unit tests — the correctness core of the product.

---

## Phase 1 — Foundation

- Scaffold Next.js (App Router) + TypeScript + Tailwind + shadcn/ui on Vercel-ready config
- Deferred tooling (chosen at init, needs the scaffold first): TanStack Oracles setup (`oracles-setup`) and the `verify-deck-builder` skill (`create-verification-skill`) — both require a runnable app + package.json. Impeccable is already configured (`.impeccable/config.json`).
- Set up Neon Postgres + Drizzle, initial migration (decks table)
- Set up Vitest + Playwright, CI, conventional commits
- API clients for Scryfall (MTG) and TCGdex (Pokémon — pokemontcg.io retired per ADR 0003) with Next fetch caching
- Dark mode theming foundation

---

## Phase 2 — Core Features

- Card catalog search (both games), card detail page
- Deck builder: two-pane desktop / stacked mobile, add/remove cards, instant deck list
- Deck validation — **Standard format rules**: deck size, copies-per-card, format legality (MTG Standard + Pokémon Standard)
- Deck analysis: card type balance, mana/energy curve
- Deck persistence + shareable deck URLs

---

## Phase 3 — Polish

- **Combo suggestions**: surface cards that synergize with the current deck
- Error states, loading states, empty states for API failures
- Mobile pass on the deck builder
- Accessibility pass

---

## Phase 4 — Launch

- Deploy to Vercel, production environment variables
- Pokémon card source migration: pokemontcg.io → TCGdex (ADR 0003; Linear NDA-285 → slices NDA-333…337) — **done**, pokemontcg client deleted
- Monitoring + error tracking
- Final QA: E2E happy paths for both games

---

## Post-launch roadmap

- Pro subscriptions billing core: Paddle checkout + webhook entitlements + 5-deck free cap (ADR 0004; Linear NDA-338 → slices NDA-339…343) — **code-complete and fixture-tested, dormant** until `PADDLE_*` is set; live verification needs Paddle sandbox + Clerk keys + deploy. History, deep analysis and folders are later tickets on `isPro`
- Accounts (auth) — save decks to a user profile
- More formats beyond Standard
- More games
