# Progress Tracker

Update this file after every completed feature. Any AI agent reading this should immediately know what is done, what is in progress, and what is next.

---

## Current Status

**Phase:** Phase 2 — Core Features
**Last completed:** Pokémon card source migration (ADR 0003): pokemontcg.io → TCGdex for search, detail, import resolve and prices — dual-shape id converter, hydrated CardBrief search, gallery converted to TCGdex ids/images, client + key deleted; slices NDA-333…337 all done, 131 unit / 39 E2E green. (Earlier: community publishing ADR 0002; Pokémon regulation-mark legality NDA-311; signed-in flows dormant until Clerk keys NDA-332.)
**Planned:** Pro deck history (ADR 0005, NDA-344): `deck_versions` table (migration 0006, NOT yet applied to Neon), snapshot + prune inside the update transaction for Pro owners, `/decks/[id]/history` list + restore, dormant without billing; unit-tested only, live Neon check pending. Pro subscriptions billing core (ADR 0004; Linear epic NDA-338 → slices NDA-340…343 — NDA-339 entitlement foundation + NDA-340 webhook endpoint + NDA-341 `/pro` checkout + NDA-342 cap/portal/ad-free + NDA-343 docs/dormant E2E written — billing core code-complete; live paths and E2E/build unverified until keys + an unblocked environment); slices 3/4 HITL (need Paddle sandbox + Clerk keys + deploy)
**Next:** run `npm run build` + `npx playwright test` somewhere with network (this sandbox can't fetch Google Fonts) to confirm NDA-343's `pro.spec.ts`; then clear an external gate (Paddle sandbox + Clerk keys NDA-332, Vercel unblock, GitHub billing, Impact) an external gate (Vercel unblock, GitHub Actions billing, Clerk keys, Impact application)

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
- [x] Arcjet API protection — `@arcjet/next` on `/api/cards`, `/api/resolve`, and community actions (replaces in-memory limiter); Shield LIVE + sliding 30/10s per IP; DRY_RUN remote rule staged; 429s verified live + in console
- [x] Gallery Pokémon decks — 3 entries (`dragapult-dusknoir`, `raging-bolt-ancients`, `mega-gardevoir`) authored from live pokemontcg.io data, engine + existence tests green; gallery now shows all 6 decks (ADR 0001 task 1 complete — only task 8/TCGdex Pokémon pricing remains)
- [x] TCGdex Pokémon pricing (ADR 0001 task 8) — `lib/api/tcgdex.ts` (id mapping verified live, max 5 in flight) wired into `getDeckPrices`; all 6 gallery decks render real totals (Pokémon ≈ $20-39, energies honest-null); gallery feature now fully done — 114 unit / 37 E2E green

## Clerk production preparation

Replaced the removed Clerk Core 3 visibility components in account navigation. The production build passed with Deck Lint credentials from Doppler (`deck-builder-site/prd`). Dedicated Neon project `decklint-production` has migrations 0000–0006 applied. Its DATABASE_URL is in the same production config. Clerk’s hosted portal passed real email sign-up and a separate password sign-in with new-device email verification. Both test sessions were revoked. Vercel blocked project creation on fair-use grounds. Deployment, apex DNS and verification of the app session after redirect remain pending.

Hosting is on hold. Local browser verification with Clerk development credentials passed sign-up, test email code, password sign-in, My decks, reload, and sign-out. Regression check: open /decks signed out, sign in from home, then click My decks. A full navigation now avoids reusing the signed-out redirect. Run Next with localhost as both the bind host and browser host for this check.

## Brand mark and favicon

Added Decklint logo SVGs in `public/brand/` and set the mark as the app icon (`app/icon.svg`, `app/favicon.ico`, replacing the Create Next App default). Not yet checked in a running app.
