# Progress Tracker

Update this file after every completed feature. Any AI agent reading this should immediately know what is done, what is in progress, and what is next.

---

## Current Status

**Phase:** Phase 2 — Core Features
**Last completed:** card catalog search + detail pages (both games)
**Next:** deck builder UI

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
- [ ] Deck builder UI (two-pane / stacked mobile)
- [ ] Standard-format deck validation (MTG + Pokémon)
- [ ] Deck analysis (type balance, mana/energy curve)
- [ ] Deck persistence + shareable URLs

### Phase 3 — Polish

- [ ] Combo suggestions
- [ ] Error/loading/empty states
- [ ] Mobile pass
- [ ] Accessibility pass

### Phase 4 — Launch

- [ ] Vercel production deploy
- [ ] Monitoring + error tracking
- [ ] Final E2E QA
