# 0003 Verify

Run after the migration slices land. Each line maps to an AC in `index.md`.

## Automated

- [ ] `npm test` green (converter both-shape tables, TCGdex client, normalizer, pricing, export round-trip, validation regulation-mark window)
- [ ] `npx playwright test` green — especially `import.spec` (resolve path), `deck-builder.spec` (search), `gallery.spec` (images + prices), `affiliate.spec` (detail page)
- [ ] `npm run lint && npm run build` green, no deprecation warnings
- [ ] **AC-1 grep**: `grep -rn "pokemontcg.io" app lib components` returns only docs/comments — no runtime URL
- [ ] **AC-8 grep**: `POKEMONTCG_API_KEY` gone from `.env.example` and `lib/`; `lib/api/pokemontcg.ts` and its test deleted

## Live (AC-1, AC-2, AC-5)

- [ ] Search `/cards?game=pokemon&q=pikachu` returns results from TCGdex (spot-check: substring match, sensible ordering, images load from `assets.tcgdex.net`)
- [ ] Detail page for a **new** (TCGdex-shaped) id and for an **old** (pokemontcg-shaped) id both render — AC-2 dual-shape proof
- [ ] Deck view price totals still resolve for a deck saved before the migration (old ids) — pricing converter path
- [ ] Gallery: three Pokémon decks render `assets.tcgdex.net` images and live `≈ $` totals; `content/gallery/gallery.test.ts` existence check passes against TCGdex
- [ ] Import a PTCGL list via paste → resolve matches by name + set code → export it again → lines round-trip (AC-3)

## Failure path (AC-7)

- [ ] Point `BASE_URL` at a dead host locally → search shows the existing failure copy, no pokemontcg request is attempted (network tab / logs)
