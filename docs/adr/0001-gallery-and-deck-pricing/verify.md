# Verify: prebuilt gallery and deck pricing · ADR 0001 · updated 2026-12-17

_Steps derived from ADR 0001 acceptance criteria. `/check verify` runs these; `/test` locks the durable ones._

## UI / manual

- [ ] Open `/decks/gallery` → Showcase cards render, `ItemList` JSON-LD script present, title "Pre-built decks" → AC-1
- [ ] Click the Pokémon filter → "No decks match this filter." appears without a page reload; Magic brings the cards back → AC-2
- [ ] Visit `/decks/new?gallery=does-not-exist` → redirects to `/decks/gallery`, no error page → AC-3
- [ ] Click "Open a copy in the builder" on a card → lands on `/decks/new?gallery=…` with every card prefilled, deck name and format set, while signed out → AC-3
- [ ] Open any saved deck view → per-card price cells, weighted deck total, and a "Prices as of ⟨date⟩" line in the header → AC-5
- [ ] Open `/decks/00000000-0000-4000-8000-000000000001` (seed fixture) → "Price unavailable", "Prices as of" line present, TCGplayer link intact, no fabricated dollar amounts → AC-6, AC-8
- [ ] Gallery cards show per-deck estimates with the same partial rules as the deck view → AC-7
- [ ] Set viewport to 320px width → home, Gallery, Cards, and Build links all visible and tappable → AC-9
- [ ] Home page → "Start from a pre-built deck" link → gallery opens → AC-10
- [ ] Deck view → "Find these cards on TCGplayer" link has the affiliate disclosure line immediately beneath it → AC-11

## Commands

- [ ] `npm test` → all pass, including the gallery live-legality test (break a deck's card count locally first and confirm it fails) → AC-4
- [ ] `npx playwright test` → all pass (gallery, copy flow, zero-coverage render) → AC-3, AC-8
- [ ] `npm run build` → clean production build

## Acceptance-criteria coverage

- AC-1 gallery render + metadata + JSON-LD + sitemap · step 1
- AC-2 game filter + empty line · step 2
- AC-3 prefill, redirect, signed-out, no DB write · steps 3, 4, commands
- AC-4 CI legality gate · commands (`npm test`)
- AC-5 price column, total, as-of line · step 5
- AC-6 partial/zero coverage rendering · step 6
- AC-7 gallery estimates under the same rules · step 7
- AC-8 source failure degrades, never errors · step 6, commands
- AC-9 header nav at 320px · step 8
- AC-10 home discovery link · step 9
- AC-11 disclosure proximity · step 10

_Note: the zero-coverage step depends on the permanent seed row `00000000-0000-4000-8000-000000000001` (ownerless, unlisted) in the Neon `decks` table._
