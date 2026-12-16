# Progress Tracker

Update this file after every completed feature. Any AI agent reading this should immediately know what is done, what is in progress, and what is next.

---

## Current Status

**Phase:** Phase 1 — Foundation
**Last completed:** Playwright E2E, GitHub Actions CI, API response caching (revalidate)
**Next:** Neon database provisioning (needs DATABASE_URL) → then Phase 2 deck builder UI

---

## Progress

### Phase 1 — Foundation

- [x] Scaffold Next.js (App Router) + TypeScript + Tailwind + shadcn/ui
- [ ] Neon Postgres + Drizzle setup, decks table (schema written; needs DATABASE_URL + migration)
- [x] Vitest setup + first unit tests (5 passing)
- [x] Playwright E2E (2 smoke tests passing)
- [x] CI (GitHub Actions: lint, build, unit, e2e)
- [x] Conventional commits (repo initialized)
- [x] Scryfall + pokemontcg.io API clients (with unit tests + Next fetch caching)
- [x] Dark mode theming foundation (next-themes + toggle)

### Phase 2 — Core Features

- [ ] Card catalog search + detail (both games)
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
