# Benchmark feature inventory: Moxfield & Archidekt (MTG)

**Ticket:** NDA-368 · **Date:** 2026-12-24 · **Branch:** `research/moxfield-archidekt` (throwaway, never merged)

**Question:** What deck-building features, UX patterns, search/filter affordances, validation feedback, and post-build flows do Moxfield and Archidekt offer that our site lacks — and which of them measurably serve our target user's goals (**legal-deck confidence**, **build speed**)?

**One-paragraph answer:** Both benchmarks are far ahead of our baseline on *search affordances* (faceted filters, advanced/syntax search, zone-aware add) and *legality feedback granularity* (Moxfield prevents illegal adds during search and reports exactly where a deck fails; Archidekt auto-filters search by legality and badges decks Legal/Custom-Legal) — these two clusters map directly onto build speed and legal-deck confidence and are the strongest candidates. Both also ship sideboard/maybeboard zones, deep deck-discovery browsing (Archidekt's per-card "view all decks" and per-commander pages are a de-facto metagame browser), collection tracking with owned-card checkmarks inside search, multi-source pricing with cheapest-printing optimizers, primers, playtest sandboxes, and rich sharing — none of which we have beyond bare share links. Neither site offers an official public API, so API access is not a benchmark gap. Almost every legality/curve/token feature is **MTG-shaped** and needs product translation for Pokémon; the search, discovery, collection, sharing, and pricing clusters are **generic** and transfer directly.

**Method:** Research performed in-session (nested subagent spawn blocked by depth limit). Primary sources fetched first — Moxfield's first-party GitHub wiki, Moxfield's `/help` docs, Archidekt's live site pages, dev-update news posts and forum; secondary sources (EDHREC articles, Reddit, comparison sites) used only to corroborate and are marked *(secondary)*. Claims that could not be verified from a first-party page are marked `[unverified]`.

**Baseline (from ticket context, not re-verified against the repo):** Next.js TCG deck builder for MTG + Pokémon. Has: card search, deck building, Standard/Pioneer/Modern validation, curve analysis, keyword-based combo suggestions, import/export, share links, pricing. Known gaps: no filters/pagination on card search, no sideboards, no meta-deck browsing, no collections.

---

## 1. Feature inventory

### 1.1 Search & filter affordances

| Moxfield | Archidekt |
|---|---|
| Search across **Decks / Cards / Brewers** from one bar, with an **Advanced** mode (`/decks/public?isAdvanced=true`) — [moxfield.com homepage](https://www.moxfield.com/) | Deck-page search bar with three modes: **Quick Add / Syntax Quick Add / Detailed Add**; Detailed Add assembles common filters (categories, types, subtypes, mana value, keywords); settings to change search-bar behavior, sort defaults *(secondary: [EDHREC, "Card Searches on EDHREC and Archidekt"](https://edhrec.com/articles/digital-deckbuilding-card-searches-on-edhrec-and-archidekt))* |
| Full **Scryfall search syntax** in card search, with **format + color identity auto-enforced** so banned/unusable cards never appear — [moxfield-public wiki, Features](https://github.com/moxfield/moxfield-public/wiki/Features) | Option to **automatically filter results for format legality** in the add-search *(secondary: same EDHREC article)*; syntax mode supports `set:`, `sort:`, `unique:` etc. — [archidekt.com](https://archidekt.com/) |
| **Zone-aware add prefixes** during search: `sb:`/`side:`/`sideboard:` → sideboard, `maybe:`/`mayboard:`/`consider:` → maybeboard *(secondary: Japanese Moxfield how-to surfaced in search)* | Choosing a **category (incl. Sideboard/Maybeboard) at add time**; color indicator checkbox for imported cards — [Archidekt dev update "Deck View Options"](https://archidekt.com/news/3108703), [forum](https://archidekt.com/forum/thread/2569829) |
| Collection-scoped search: **"Search only cards in your collection" checkbox** in deck search — [Moxfield feedback board #1248](https://moxfield.nolt.io/1248) *(first-party board)* | Deck **"collection status" filter** in deck view *(secondary: [RuneBinder comparison](https://rubeinder.app/moxfield-vs-archidekt))* `[unverified]` |
| No pagination pain: search returns faceted results; collection has 18+ named filters (Name, Set, Oracle Text, Type, Colors, Color Identity, MV, Mana Cost, P/T/L, Rarity, Condition, Finish, Language, Min/Max Price, Alter, Playtest, Location, Binder) + Scryfall syntax — [moxfield.com/help/importing-collection](https://www.moxfield.com/help/importing-collection) | Card-search page (`/search/cards`) with filter UI incl. set/sort/unique operators — [archidekt.com](https://archidekt.com/) (`q=set%3Anau%2Cnac%20sort%3Aspoiled`) |

### 1.2 Deck-list UX (zones, organization, views)

| Moxfield | Archidekt |
|---|---|
| **Mainboard + sideboard + maybeboard** — [wiki](https://github.com/moxfield/moxfield-public/wiki/Features) | **Sideboard/Maybeboard are deck categories**, preloaded per format; custom categories; **auto categories** (type/oracle-tag based); **category templates** as drop zones; empty-category drop zones; draggable category stacks; pinned category — [dev update "Draggable Categories"](https://archidekt.com/news/7305181), [Deck View Options](https://archidekt.com/news/3108703) |
| Group by Type/Color/CMC/Rarity/**custom tags**; sort by name/mana cost/price; text or image views — [wiki](https://github.com/moxfield/moxfield-public/wiki/Features) | Views: **Stacks / Grid / Scroll / Text**; keyboard shortcuts: `+`/`-` qty, `F` foil, `E` etched, `M` maybeboard, `S` sideboard, `R` remove; multi-select (ctrl+A) + bulk copy with "archidekt meta syntax"; sort by date added — [Deck View Options](https://archidekt.com/news/3108703), [forum](https://archidekt.com/forum/thread/12888543) |
| **Global vs deck-specific tags**, bulk tag edit, drag-drop cards into tags; switch any card to **any printing** with per-printing prices and per-card **format legality + rulings** — [wiki](https://github.com/moxfield/moxfield-public/wiki/Features) | **Sandbox mode with no account**: full editor, "drop to import" external card files — [archidekt.com/sandbox](https://archidekt.com/sandbox) |
| **Deck History page** tracking every card change — [wiki](https://github.com/moxfield/moxfield-public/wiki/Features) | **Deck help requests** (flag a deck for community help) — [dev update "Deck help & more"](https://archidekt.com/news/24799503) |

### 1.3 Validation feedback (legal-deck confidence)

| Moxfield | Archidekt |
|---|---|
| Search **prevents** adding banned/off-format cards (format + color identity enforced at search time) — [wiki](https://github.com/moxfield/moxfield-public/wiki/Features) | Add-search can **auto-filter for format legality** *(secondary: EDHREC)* `[unverified]` |
| Deck page shows **whether the deck is legal, and if not exactly where it failed**; Highlander points when relevant — [wiki](https://github.com/moxfield/moxfield-public/wiki/Features) | Deck header shows a **Legal / Custom-Legal badge** driven by the deck's selected format (incl. **Commander Bracket 1–5** as formats) — [archidekt.com](https://archidekt.com/), [sandbox](https://archidekt.com/sandbox) |
| Per-card **format legality + rulings** view; ban announcements pushed same-day (first-party post: 2026 bans "now live with changes to Pioneer, Modern…") — [wiki](https://github.com/moxfield/moxfield-public/wiki/Features), [Moxfield Bluesky](https://bsky.app/profile/moxfield.com) | Forum thread "[Builder] Show cards not legal in Maybeboard" indicates per-card legality flagging inside the builder — [archidekt forum](https://archidekt.com/forum/thread/3140358/1) *(first-party forum, feature request)* `[unverified]` |

### 1.4 Curve / analytics

| Moxfield | Archidekt |
|---|---|
| Mana curve; **spells vs permanents split**; **per-color curve**; **color ratio vs mana you can produce**; avg CMC with/without lands; avg lands in opening hand; **% of plays on curve**; type-count breakdown; required tokens displayed — [wiki](https://github.com/moxfield/moxfield-public/wiki/Features) | Deck stats + **price/cost-by-category** breakdown in the price overlay — [dev update](https://archidekt.com/news/24799503) |

### 1.5 Post-build flows

**Sharing / visibility**

| Moxfield | Archidekt |
|---|---|
| Public / **unlisted** / private decks; share URL; **QR-code share** *(secondary: [note.com walkthrough](https://note.com/balan_sushi/n/n03899ab3717f))* ; **deck-as-image/PDF via `/image` URL suffix** *(secondary: [r/Moxfield](https://www.reddit.com/r/Moxfield/comments/108y8e4/export_a_deck_as_one_imagepdf) — reportedly Chromium-only)*; **bookmarks/folders** and shareable **Lists** (`moxfield.com/lists`, copy URL or QR) — [Moxfield Bluesky](https://bsky.app/profile/moxfield.com), [feedback #1421](https://moxfield.nolt.io/1421) | Share deck links; export menu (incl. "archidekt meta syntax" copy); EDHREC package import with 3 targets (sandbox / add-to-deck / new deck) — [forum](https://archidekt.com/forum/thread/12888543), *(secondary: [EDHREC](https://edhrec.com/articles/digital-deckbuilding-archidekt-card-packages-and-edhrec-staples))* |
| **Duplicate anyone's deck** to start brewing — [wiki](https://github.com/moxfield/moxfield-public/wiki/Features) | |

**Sideboards** — both fully support them (see §1.2). Archidekt's sideboard is a *category*, so it also works for any TCG section you define; Moxfield's is a fixed zone with search-prefix shortcuts.

**Primers**

| Moxfield | Archidekt |
|---|---|
| Full **Markdown primer editor** with syntax highlighting, split live preview, auto-generated table of contents — [wiki](https://github.com/moxfield/moxfield-public/wiki/Features) | Decks carry a **Primer** badge; a browsable **`/primers` listing (1000+ decks) filterable inside deck search** ("Has primer: true") — [archidekt.com/primers](https://archidekt.com/primers) |

**Price integration**

| Moxfield | Archidekt |
|---|---|
| Prices in **USD, EUR, TIX**; normal + foil; sources **TCGPlayer, CardMarket, CardHoarder**; aggregated vendor data updates daily — [wiki](https://github.com/moxfield/moxfield-public/wiki/Features) *(daily update: secondary)* | Choose **primary + secondary price source** among **TCGPlayer, Card Kingdom, Cardmarket, Cardhoarder, Cardsphere**; footer credits all — [dev update](https://archidekt.com/news/24799503), [collection update](https://archidekt.com/news/28409148), [forum](https://archidekt.com/forum/thread/19716981) |
| Per-printing prices on every printing switch — [wiki](https://github.com/moxfield/moxfield-public/wiki/Features) | Deck **price hover overlay**: cheapest edition, exclude basics, **exclude cards you own**, cost by category + price ranges, **buy/sell tabs**, and a **cheapest-printing optimizer** per price source — [dev update](https://archidekt.com/news/24799503), [forum reply from dev](https://archidekt.com/forum/thread/9557982) |

**Import / export**

| Moxfield | Archidekt |
|---|---|
| Import from **file, URL (Archidekt, TappedOut…), or pasted list (Arena)**; export to **Arena and MTGO**; **collection CSV import from 9 formats** (Moxfield, Archidekt, CardSphere, DeckBox, Decked Builder, DeckStats, Helvault, ManaBox, TappedOut) + CSV export — [wiki](https://github.com/moxfield/moxfield-public/wiki/Features), [help/importing-collection](https://www.moxfield.com/help/importing-collection) | Import w/ `Sideboard` suffix syntax; export menu; collection CSV in/out *(secondary: [tcg-pricetracker](https://tcg-pricetracker.com/en/blog/best-cardmarket-tracker))* `[unverified]` |

**Collections**

| Moxfield | Archidekt |
|---|---|
| Full **collection tracker**: quantity/printing/condition/language/location/purchase price/finish/**binders** (shareable, public/unlisted/private); table or image view; multi-select; deck-linked views; **blue/gray owned-checkmarks in deck search results**; card **scanning** on mobile — [help/importing-collection](https://www.moxfield.com/help/importing-collection), [feedback #1823](https://moxfield.nolt.io/1823), [Bluesky](https://bsky.app/profile/moxfield.com) | Collection tracker + **"collection completion"** features; price overlay can **exclude cards in collection**; "collection status" filter in deck view *(mostly secondary: [RuneBinder](https://runebinder.app/moxfield-vs-archidekt))* `[unverified]` |

**Deck discovery / "meta" browsing**

| Moxfield | Archidekt |
|---|---|
| Public deck search (**Advanced**) across decks/brewers; browse by format; `/users` brewers directory; per-set pages; follow-feed of new decks from followed brewers; deck view counts — [homepage](https://www.moxfield.com/), [wiki](https://github.com/moxfield/moxfield-public/wiki/Features) | **`/search/decks`** filterable by format, **card name** ("all decks containing card X"), tags, primer flag; **`/formats/<f>`** and **`/commanders/<slug>` pages with deck counts** (de-facto metagame/archetype browser); **`/tags/<tag>`** weekly top community tags; card pages link "View all decks" — [archidekt.com](https://archidekt.com/), [primers](https://archidekt.com/primers) |

**Playtest**

| Moxfield | Archidekt |
|---|---|
| **Sample hands of 7** + full **game sandbox**: hotkeys, drag-drop, tokens, life/energy/poison, dice, counters, card copies — [wiki](https://github.com/moxfield/moxfield-public/wiki/Features) | **Playtester on every deck page** + sandbox without login; **interaction simulator** that simulates real game interactions while goldfishing — [sandbox](https://archidekt.com/sandbox), [dev update](https://archidekt.com/news/26104256) *(every-deck-page claim: secondary RuneBinder)* |

**Social** — Moxfield: likes, comments (toggleable off), follows + feed, notifications, view counts, EDHREC integration ([wiki](https://github.com/moxfield/moxfield-public/wiki/Features)). Archidekt: views, comments, profiles, tags, contests, changelog news, deck-help requests, Patreon ads ([archidekt.com](https://archidekt.com/)).

**API** — **Neither site offers an official public API.** Moxfield: no official API per their FAQ *(secondary — FAQ not fetched directly)* `[unverified]`; only unofficial libs exist ([MarioMH8/moxfield-api](https://github.com/MarioMH8/moxfield-api)). Archidekt: "doesn't provide official API documentation… discovered through browser DevTools" *(secondary: [migellal/archidekt-client](https://github.com/migellal/archidekt-client))*.

---

## 2. Candidate gap list (for triage against the user-impact bar)

Tags: **`[MTG-shaped]`** = specific to MTG (needs product translation for Pokémon); **`[generic]`** = transfers directly to any TCG. **Serves:** **LC** = legal-deck confidence, **BS** = build speed. Impact is *inferred from the feature's mechanism* — no public A/B or usage data exists for either site.

| # | Gap (us → them) | Evidence | Serves | Tag | Impact |
|---|---|---|---|---|---|
| 1 | **Faceted search filters + advanced search + pagination** — we have none; both have deep filter UIs (Moxfield Advanced + Scryfall syntax, 18+ filter fields; Archidekt Detailed Add) | [Moxfield wiki](https://github.com/moxfield/moxfield-public/wiki/Features), [moxfield.com](https://www.moxfield.com/), [help](https://www.moxfield.com/help/importing-collection), *(secondary EDHREC)* | BS | `[generic]` | **Direct** — the core build-speed lever; our known #1 gap |
| 2 | **Legality enforced during search** (can't add banned/off-format cards) — we only validate the finished deck | [Moxfield wiki](https://github.com/moxfield/moxfield-public/wiki/Features); Archidekt auto-filter *(secondary)* | LC | `[MTG-shaped]` (rules engine is per-TCG, pattern is generic) | **Direct** — prevents illegal builds at the source |
| 3 | **Legality failure reporting** — "legal or, if not, *where it failed*"; per-card legality + rulings; same-day ban updates | [Moxfield wiki](https://github.com/moxfield/moxfield-public/wiki/Features), [Bluesky](https://bsky.app/profile/moxfield.com); Archidekt Legal badge [sandbox](https://archidekt.com/sandbox) | LC | `[MTG-shaped]` | **Direct** — turns a red X into actionable confidence |
| 4 | **Sideboard + maybeboard/wishlist zones**, with zone-aware add (search prefixes / category-on-add) | [Moxfield wiki](https://github.com/moxfield/moxfield-public/wiki/Features); [Archidekt dev update](https://archidekt.com/news/3108703), [forum](https://archidekt.com/forum/thread/2569829) | LC (sideboard legality) + BS | Sideboard `[MTG-shaped]`; maybeboard `[generic]` | **Direct** for tournament players; maybeboard is a generic wishlist |
| 5 | **Meta/deck browsing** — filterable public deck search, decks-containing-card-X, per-archetype/commander pages, tag browsing | [Archidekt](https://archidekt.com/) (`/search/decks`, `/formats/`, `/commanders/`, `/tags/`), [Moxfield wiki](https://github.com/moxfield/moxfield-public/wiki/Features) | BS | `[generic]` (archetype taxonomy leans MTG) | **Direct** — start-from-proven-lists is the #1 build-speed shortcut; our known gap |
| 6 | **Collection tracking** (binders, condition, CSV in/out) **+ owned checkmarks / collection-scoped search inside deck building** | [Moxfield help](https://www.moxfield.com/help/importing-collection), [feedback #1823](https://moxfield.nolt.io/1823); Archidekt [collection update](https://archidekt.com/news/28409148) *(partly secondary)* | BS (+ purchase confidence) | `[generic]` | **Direct** — "what can I build / what am I missing" |
| 7 | **Multi-source pricing + cheapest-printing optimizer + cost excluding owned cards + buy lists** — we have single-source pricing | Archidekt [dev update](https://archidekt.com/news/24799503), [forum](https://archidekt.com/forum/thread/19716981); Moxfield [wiki](https://github.com/moxfield/moxfield-public/wiki/Features) | Neither directly (purchase flow) | `[generic]` | Inferred — high user value, but **outside the two stated goals**; triage accordingly |
| 8 | **Richer analytics than curve**: per-color curve, color ratio vs mana producible, spells/permanents split, avg lands in opener, % on curve | [Moxfield wiki](https://github.com/moxfield/moxfield-public/wiki/Features) | LC (mana-base sanity) + BS | `[MTG-shaped]` (mana/colors are MTG concepts) | Inferred — complements our existing curve analysis |
| 9 | **Playtest sandbox / sample hands** (Archidekt: interaction simulator too) | [Moxfield wiki](https://github.com/moxfield/moxfield-public/wiki/Features); Archidekt [dev update](https://archidekt.com/news/26104256) | LC (test before event) | `[MTG-shaped]` (life/poison counters; Pokémon needs prize-card variant) | Inferred — beloved but heavy to build; not required for either goal |
| 10 | **Primers** (markdown editor + TOC on Moxfield; browsable primer index on Archidekt) | [Moxfield wiki](https://github.com/moxfield/moxfield-public/wiki/Features); [archidekt.com/primers](https://archidekt.com/primers) | Neither directly (post-build sharing quality) | `[MTG-shaped]` (MTG culture; concept generic) | Weak vs stated goals — engagement/sharing feature |
| 11 | **Custom/auto tags & categories** (auto-categorize by type/oracle tags, templates, bulk edit) | Archidekt [dev update](https://archidekt.com/news/7305181); Moxfield [wiki](https://github.com/moxfield/moxfield-public/wiki/Features) | BS | `[generic]` | Inferred — organization speed |
| 12 | **Deck change history / versions** | [Moxfield wiki](https://github.com/moxfield/moxfield-public/wiki/Features) | LC (audit before a tournament) | `[generic]` | Inferred — niche but cheap if we log edits |
| 13 | **Sharing extras**: unlisted/private visibility, deck-as-image export, QR code, bookmarks/lists, **clone others' decks** | [Moxfield wiki](https://github.com/moxfield/moxfield-public/wiki/Features), [Bluesky](https://bsky.app/profile/moxfield.com); *(secondary: QR, /image)* | BS (clone) | `[generic]` | Clone is direct for BS; rest is post-build polish |
| 14 | **Import/export breadth**: URL import from rival sites, Arena paste, 9-format collection CSV, MTGO/Arena export | [Moxfield wiki](https://github.com/moxfield/moxfield-public/wiki/Features), [help](https://www.moxfield.com/help/importing-collection) | BS (migration/switching cost) | Arena/MTGO parts `[MTG-shaped]`; CSV pattern `[generic]` | Direct for onboarding; Pokémon import sources differ |
| 15 | **Playtest-on-every-deck + sandbox-without-login** (Archidekt) | [sandbox](https://archidekt.com/sandbox), [dev update](https://archidekt.com/news/26104256) | LC (lowers trial cost) | `[MTG-shaped]` | Inferred — overlaps #9 |
| 16 | **Community/support surfaces**: deck-help requests, contests, follow feed, notifications, comment toggle | [Archidekt dev update](https://archidekt.com/news/24799503), [Moxfield wiki](https://github.com/moxfield/moxfield-public/wiki/Features) | Neither | `[generic]` | Weak vs stated goals — engagement layer |
| 17 | ~~Official public API~~ | Moxfield FAQ *(secondary)* `[unverified]`; [migellal/archidekt-client](https://github.com/migellal/archidekt-client) | — | — | **Not a gap** — neither benchmark has one; an API would be a differentiator, not catch-up |
| 18 | **Printing switcher with per-printing legality/rulings** (set-based legality matters for Standard/Pioneer/Modern) | [Moxfield wiki](https://github.com/moxfield/moxfield-public/wiki/Features) | LC | `[MTG-shaped]` | Direct for our formats — a deck can be legal in one printing, illegal in another |
| 19 | **Commander Bracket-style format sub-tiers** | [archidekt.com](https://archidekt.com/) format pages | LC | `[MTG-shaped]` | **Skip** — MTG-Commander-specific, irrelevant to Standard/Pioneer/Modern/Pokémon |
| 20 | **Required-token display** | [Moxfield wiki](https://github.com/moxfield/moxfield-public/wiki/Features) | LC (bring the right tokens) | `[MTG-shaped]` | Inferred — small, cheap |

### Strongest candidates for our two stated goals

- **Legal-deck confidence:** #2 (prevent illegal adds at search time), #3 (failure-point reporting), #4 (sideboards), #18 (printing-level legality).
- **Build speed:** #1 (filters/pagination), #5 (meta browsing), #6 (collections + owned filters), #4 (zone-aware add), #13's clone-deck, #11 (auto-tags).

Pokémon translation notes: sideboards → prize-card/variant sections need rethinking; mana-curve analytics (#8) don't transfer; legality engines must be per-TCG; collection and pricing (#6, #7) transfer 1:1.

---

## 3. Sources

**Primary (first-party)**
- https://github.com/moxfield/moxfield-public/wiki/Features (Moxfield's official repo wiki; last edited 2020-10-14 — older than the live site, so treat as a floor, not ceiling)
- https://www.moxfield.com/ (homepage: deck/card/brewer search, Advanced search)
- https://www.moxfield.com/help/importing-collection (collection, binders, filters, CSV formats)
- https://bsky.app/profile/moxfield.com (Moxfield's official account: 30+ formats, collection tracking, same-day ban posts, Lists/QR)
- https://moxfield.nolt.io/1248 , https://moxfield.nolt.io/1823 , https://moxfield.nolt.io/1421 (Moxfield's official feedback board)
- https://archidekt.com/ (homepage: tags, formats, news, deck-help, commander pages, card-search URL syntax)
- https://archidekt.com/sandbox (live builder: Quick add, category-on-add, Legal badge, no-login sandbox)
- https://archidekt.com/primers (filterable primer listing)
- https://archidekt.com/news/3108703 (Deck View Options: keybinds, Grid/Scroll views, out-of-deck categories)
- https://archidekt.com/news/7305181 (draggable/pinned categories, templates)
- https://archidekt.com/news/24799503 (deck help, price overlay, oracle tags, price vendors)
- https://archidekt.com/news/28409148 (collection completion, Cardsphere source)
- https://archidekt.com/news/26104256 (playtester interaction simulator)
- https://archidekt.com/forum/thread/2569829 , /thread/88225 , /thread/12888543 , /thread/19716981 , /thread/9557982 (official forum: sideboard-as-category, bulk ops, price sources)

**Secondary (corroboration only)**
- https://edhrec.com/articles/digital-deckbuilding-card-searches-on-edhrec-and-archidekt (Archidekt search modes w/ screenshots)
- https://edhrec.com/articles/digital-deckbuilding-archidekt-card-packages-and-edhrec-staples (import targets)
- https://www.reddit.com/r/Moxfield/comments/108y8e4/ (`/image` export, unfinished)
- https://note.com/balan_sushi/n/n03899ab3717f (Moxfield share: URL + QR)
- https://runebinder.app/moxfield-vs-archidekt (2026 comparison; flagged where it says "not checked")
- https://github.com/migellal/archidekt-client (Archidekt API is undocumented/reverse-engineered)
- https://github.com/MarioMH8/moxfield-api (unofficial Moxfield API client)
- https://www.anygen.io/showcase/moxfield-mtg/ , https://tcg-pricetracker.com/en/blog/best-cardmarket-tracker (feature corroboration)

**Unverified items** (could not confirm from a first-party page): Moxfield FAQ "no official public API" statement; Moxfield search-legality auto-filter parity (Archidekt side); Archidekt collection-status filter in deck view; Archidekt collection CSV formats; Archidekt per-card legality flagging in the maybeboard; Archidekt playtester present on *every* deck page.
