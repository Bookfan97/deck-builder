# Live walkthrough: benchmark builders' core flows (NDA-372)

Method: driven end-to-end in real Chromium (Playwright 1.66, repo's own runner) on 2026-12-24. Moxfield required a headful window (Cloudflare blocks headless); Archidekt/Limitless ran headless. Screenshots alongside this file. Scope: search → add → validate → export/share "feel"; judgment of what's worth adopting is left to the triage tickets, this file records observed behavior only.

## 1. Moxfield (moxfield.com)

- **Anonymous building is gated**: `/deck/new` 404s / redirects toward sign-in — a deck cannot be started without an account. (Our guest builder + edit-token links are a differentiator to preserve.)
- **Home**: has a `Skip to main content` link; Advanced explore behind `/decks/public?isAdvanced=true`.
- **Explore feel**: Filters / Sort / Reset panels, **Save Filters** (persisted user filters), and live result counts — *"Showing 64 out of 999+ results sorted by…"* rendered server-side before you act.
- **Deck page** (`/decks/RVLoPWvODEmNkAukW9md6g`): 
  - **Playtest** mode with **Sample Hand / Draw / Deal Another Hand** — in-browser test-drawing.
  - **Buy cluster**: per-card inline prices from 3 merchants (Card Kingdom, TCGplayer, Mana Pool) + `Buy Deck` + `Rent Deck`.
  - View matrix: View Text / Image Grid / Stacks (split); Group by Type/SubType/Type&Tag/Rarity/Color/Color Identity/Mana Value/Set/Artist or No Grouping; Sort by Name/Mana Value/Price/Rarity.
  - **Primer** (long-form tab, e.g. "9 min read"), **Considering** (maybeboard), Sideboard with counts (`60 main deck / 9 sideboard`), Copy to Clipboard, Share.
  - Stats strip with prev/next carousel: Type counts → Pricing.

## 2. Archidekt (archidekt.com)

- **Card search**: operator syntax in the input (`color:red cmc:1`, home shows `set:nau,nac sort:spoiled unique:prints`) with a visible **"Syntax guide"** link; results inline with oracle text + dual prices; numbered **pagination** (Prev / 1 / 2 / Next). No ARIA combobox/listbox on the field (matches our audit's finding that this pattern is rare).
- **Home extras**: **Deck sandbox** (anonymous play space), **Compare decks** (`/compare`), Deck help requests, Random commander, Tags, Primers index.
- **Deck page** (`/decks/28640109/udyr_condensed`):
  - Validation as a first-class header chip: **`Errors` button** + **`Est Bracket: Battlecruiser (2)`** + `Est cost: $73.34` + `Salt sum: 27` (community salt metric) + `Size: 92` — legality/quality answers visible *before* opening anything.
  - **Clone deck** (one-click fork), **Playtester**, Compare decks link.
  - Per-card **Have / Getting / Don't Have** ownership tags + color-tag templates (collection-aware building).
  - View as Stacks/Categories/Alphabet; Group by; Sort; **Price sources** merchant picker; **Local filter** over the current list.
  - Commander supports `Ctrl to add secondary` (partner commanders).

## 3. Limitless TCG (limitlesstcg.com)

- **Metagame deck database** (`/decks`): ranked archetype list by tournament points/share with **format filter** (e.g. TEF-DLR), rank-by selector (Points/Earnings/Day 2/Top 8/Wins), "Split decks into their variants".
- **Archetype page** (`/decks/284`, Dragapult): totals (points, Top 8s, wins), **variant switcher** (13 variants), **Core Cards with inclusion shares** (`4 in 99.79%`, `2 in 90.29%`…), "OPEN DETAILED CARD BREAKDOWN", recent tournament results table, author guides (some paid), TCGplayer affiliate link.
- **Card search**: single "Search database" field, **instant result count as you type** — *"223 search results"* — no page reload.
- **Tools**: `/tools/deckdiff` (diff a list against another), `play.limitlesstcg.com` (play/deck sandbox subdomain), Pokédex, Rankings.
- Site-wide: language switcher (8 languages), dark-mode toggle, Patreon ad-free pitch.

## 4. Cross-cutting feel observations (the "how it feels" layer)

1. **Live result counts everywhere** (64/999+, 223 results, page numbers) — instant confidence that the tool heard you. Our search shows neither counts nor pagination.
2. **Test-drawing is table stakes for MTG**: Moxfield playtest + sample hand, Archidekt playtester + sandbox, Limitless `play.` subdomain. None of it exists on our site.
3. **Validation is an always-visible header affordance** on Archidekt (Errors chip / bracket / cost / salt), not buried. Our legality lives in the analysis panel — present but not a persistent chip.
4. **Meta confidence signals**: Limitless core-card inclusion %, Archidekt bracket/salt — answers "am I building the right thing?", beyond our legality's "is it legal?".
5. **Filter persistence + query language + a syntax guide** (Moxfield Save Filters; Archidekt/Limitless operators with discoverable docs).
6. **One-click cloning/forking** of any deck (Archidekt Clone deck; Moxfield has Copy to Clipboard only for guests).
7. **Anonymous building survives only on Archidekt's sandbox**; Moxfield gates creation behind login — our guest flow is a real differentiator, not a gap.
8. Buy/rent clustering at deck level (Moxfield) vs per-card affiliate (Limitless, ours) — ours is closer to Limitless's model already.

## 5. Worth-adoption shortlist (input to NDA-370 / NDA-373 triage, NOT verdicts)

- Live search result counts + pagination (both games)
- Playtest / sample-hand mode (MTG first; Pokémon prize-card variant later)
- Persistent validation chip in deck header (we have the data already)
- Core-card inclusion % / meta shares from community or tournament data
- Filter persistence + discoverable query-syntax guide
- One-click clone (we already have copy-to-builder for gallery/community — extend to any shared deck)

## Environment notes

- Moxfield: Cloudflare 403 on headless; headful passes. Deck creation login-gated for anonymous users.
- archidekt.app does not resolve — correct host is archidekt.com.
- Screenshots: `walkthrough/*.png` (mox-02 advanced explore, mox-03 deck, arch-01 home, arch-03 search, arch-04 deck, lim-01 cards, lim-02 deck/archetype, lim-03 search).
