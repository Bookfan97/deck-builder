# Verify: community deck publishing · ADR 0002 · updated 2026-12-17

_Steps derived from ADR 0002 acceptance criteria. `/check verify` runs these; `/test` locks the durable ones._

## UI / manual

- [ ] Open `/decks/community` → seeded card renders with badges, card count, and a partial-rule price ("… unpriced"); page title, `ItemList` JSON-LD script, and sitemap entry present → AC-1
- [ ] Click the Pokémon filter → "No decks match these filters." with `?game=pokemon` in the URL; Magic restores the card; `/decks/community?page=99` clamps back to page 1 → AC-2
- [ ] Click "Open a copy in the builder" → builder prefilled with the deck's cards and name, no DB write; then `/decks/new?copy=00000000-0000-4000-8000-000000000001` (unpublished) redirects to the directory → AC-3
- [ ] Without Clerk keys: deck view shows no publish/unpublish/delete/"Sign in to publish" controls (dormant state) → AC-3
- [ ] With Clerk keys: signed out holder of the edit link sees "Sign in to publish"; signed in owner sees "Publish to community" → AC-3, AC-5
- [ ] (needs keys) Publish a legal deck → appears in the directory newest first → AC-5
- [ ] (needs keys) Try to publish a failing-validation deck → blocked with the exact rules; save an illegal edit to a published deck → auto-unpublish with notice → AC-4, AC-6
- [ ] (needs keys) Unpublish → gone from the directory immediately; Delete → URL 404s and the directory loses the card → AC-6
- [ ] Viewport 320px → Community link visible and tappable in the header nav → AC-8
- [ ] Fresh database (zero published rows) → "No community decks yet" empty state with Build CTA → AC-7 (not reachable while the permanent seed fixture exists; check on a fresh branch/database)

## Commands

- [ ] `npm test` → all pass, including `lib/publish` (canPublish matrix, fail-closed staysPublished) → AC-4, AC-5, AC-6
- [ ] `npx playwright test` → all pass (community spec: directory, filters, copy, dormant state, nav) → AC-1, AC-2, AC-3, AC-8
- [ ] `npm run build` → clean production build

## Acceptance-criteria coverage

- AC-1 directory render + metadata + JSON-LD + sitemap · step 1, commands
- AC-2 filters + clamp · step 2, commands
- AC-3 copy flow, redirect, signed-out states · steps 3, 4, (5 with keys)
- AC-4 validation gate server side · step 6, commands
- AC-5 publish semantics · steps 5, 6 (needs keys)
- AC-6 live edits, auto-unpublish, unpublish, delete · steps 6, 7 (needs keys)
- AC-7 empty state · step on fresh database
- AC-8 nav at 320px · step 8

_Note: permanent seed fixtures in Neon — `00000000-0000-4000-8000-000000000003` (published, priced + unpriceable cards) and `00000000-0000-4000-8000-000000000001` (unpublished, from ADR 0001). Signed-in steps stay skipped until Clerk keys exist (NDA-332)._
