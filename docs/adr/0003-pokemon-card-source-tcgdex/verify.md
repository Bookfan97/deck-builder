# 0003 Verify

Run after the migration slices land. Each line maps to an AC in `index.md`.

## Automated

- [x] `npm test` green (converter both-shape tables, TCGdex client, normalizer, pricing, export round-trip, validation regulation-mark window)
- [x] `npx playwright test` green — especially `import.spec` (resolve path), `deck-builder.spec` (search), `gallery.spec` (images + prices), `affiliate.spec` (detail page)
- [x] `npm run lint && npm run build` green, no deprecation warnings
- [x] **AC-1 grep**: `grep -rn "pokemontcg.io" app lib components` returns only docs/comments — no runtime URL
- [x] **AC-8 grep**: `POKEMONTCG_API_KEY` gone from `.env.example` and `lib/`; `lib/api/pokemontcg.ts` and its test deleted

## Live (AC-1, AC-2, AC-5)

- [x] Search `/cards?game=pokemon&q=pikachu` returns results from TCGdex (spot-check: substring match, sensible ordering, images load from `assets.tcgdex.net`)
- [x] Detail page for a **new** (TCGdex-shaped) id and for an **old** (pokemontcg-shaped) id both render — AC-2 dual-shape proof
- [x] Deck view price totals still resolve for a deck saved before the migration (old ids) — pricing converter path
- [x] Gallery: three Pokémon decks render `assets.tcgdex.net` images and live `≈ $` totals; `content/gallery/gallery.test.ts` existence check passes against TCGdex
- [x] Import a PTCGL list via paste → resolve matches by name + set code → export it again → lines round-trip (AC-3)

## Failure path (AC-7)

- [x] Point `BASE_URL` at a dead host locally → search shows the existing failure copy, no pokemontcg request is attempted (network tab / logs) — **simulated 2026-12-19 against `api.tcgdex.invalid`: `/api/cards` → 502 with the error JSON, catalog and detail pages render their error copy, `/api/resolve` degrades per-line ("Lookup failed … API unavailable"); zero pokemontcg attempts (client deleted)**
