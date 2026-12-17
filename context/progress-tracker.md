# Progress Tracker

Update this file after every completed feature. Any AI agent reading this should immediately know what is done, what is in progress, and what is next.

---

## Current Status

**Phase:** Phase 2 — Core Features
**Last completed:** Prebuilt gallery + deck pricing (ADR 0001): Showcase gallery with filter, slug prefill, 24h-cached pricing on deck view and gallery, header nav — built, `/check verify`ed, `/test`ed (97 unit / 31 E2E); Pokémon decks + TCGdex pricing blocked on TCGdex outage (ADR tasks 1 and 8)
**Next:** clear an external gate (Vercel unblock, Impact application, Clerk keys, TCGdex re-probe); then resume ADR 0001 tasks 1 and 8 when TCGdex recovers

---

## Progress

### Phase 1 — Foundation — COMPLETE

- [x] Scaffold Next.js (App Router) + TypeScript + Tailwind + shadcn/ui
- [x] Neon Postgres + Drizzle setup, decks table (project `withered-scene-66491511`, migrated; `DATABASE_URL` in `.env`)
- [x] Vitest setup + unit tests (10 passing)
- [x] Playwright E2E (2 smoke tests passing)
- [x] CI (GitHub Actions: lint, build, unit, e2e)
- [x] Conventional commits (repo initialized)
- [x] Scryfall + pokemontcg.io API clients (with unit tests + Next fetch caching)
- [x] Dark mode theming foundation (next-themes + toggle)

### Phase 2 — Core Features

- [x] Card catalog search + detail (both games) — `/cards`, `/cards/[game]/[id]`
- [x] Deck builder UI (two-pane / stacked mobile) — `/decks/new`, `/api/cards`
- [x] Standard-format deck validation (MTG + Pokémon) — `lib/validation/`, live feedback in deck pane
- [x] Deck analysis (type balance, mana/energy curve) — `lib/analysis/`, bars in deck pane
- [x] Deck persistence + shareable URLs — `/decks/[id]`, `saveDeckAction`, `lib/decks.ts`

### Phase 3 — Polish

- [x] Combo suggestions — `lib/suggestions/` keyword extraction + `/api/cards?mode=suggest` (MTG only)
- [x] Error/loading/empty states — `loading.tsx`, `not-found.tsx`, inline API error states
- [x] Mobile pass — 375px viewport E2E (stacked panes, no horizontal overflow), touch-size controls, iOS input zoom fix
- [x] Accessibility pass — axe (wcag2a/2aa) E2E on home/catalog/builder, aria-live on issues, ≥24px targets, AA contrast on `--success`

### Phase 4 — Launch

- [x] GitHub repo created (`Bookfan97/deck-builder`, private) and pushed; CI green on first run
- [ ] Vercel deploy — **blocked**: account-level "fair use limits" block on the Vercel team; owner must resolve in the Vercel dashboard, then `vercel link` + `vercel env add DATABASE_URL production` + `vercel --prod`
- [ ] Monitoring + error tracking (pending a deploy target)
- [x] Final E2E QA — 39 unit + 10 E2E green locally and in CI
