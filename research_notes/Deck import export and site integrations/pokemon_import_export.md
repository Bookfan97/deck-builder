# Pokémon TCG Deck Import/Export Formats & Site Integrations (as of 2026)

## What format does the official PTCGL / PTCGO client export and import?

### Takeaway
PTCG Live exports a plain-text deck list with section headers (`Pokémon:` / `Trainer:` / `Energy:`), one card per line as `quantity name SETCODE number`, and a trailing `Total Cards:` line — this de-facto text format is what Limitless, RK9, and most third-party tools accept on import. The old PTCGO client used a different, banner-style format that parsers still need to support for legacy lists.

### Cited Findings
- Exact PTCGL export example (from a maintained parser library, 2026):
  ```
  Pokémon: 10
  3 Chien-Pao ex PAL 61
  Trainer: 18
  1 Switch SVI 194 PH
  Energy: 3
  11 Basic {W} Energy Energy 29
  2 Basic {W} Energy SVE 11 PH
  Total Cards: 60
  ```
  — [pokemon-tcg-deck-parser README](https://github.com/osamc/pokemon-tcg-deck-parser/blob/main/README.md)
- Card line grammar is `quantity name [set code] [collector number]`; PTCGL exports include a `PH` (foil/holo premium) marker on some lines, spell basic energy as `Basic {W} Energy`, and use a pseudo-set `Energy` (e.g. `Energy 29`) as well as real energy set codes (`SVE 11`) — [pokemon-tcg-deck-parser README](https://github.com/osamc/pokemon-tcg-deck-parser/blob/main/README.md)
- Limitless "Copy as Text" export uses the same layout but **no** `Total Cards:` line, and spells basic energy as `Water Energy` instead of `Basic {W} Energy` — [pokemon-tcg-deck-parser README](https://github.com/osamc/pokemon-tcg-deck-parser/blob/main/README.md)
- Independent description of the PTCGL layout: "one card per line as `count name set-code number`" with headers `Pokémon: 14` / `Trainer: 34` / `Energy: 12`, e.g. `4 Fezandipiti ex PAF 92`, `4 Professor's Research SV1 189`, `4 Basic Psychic Energy SVE 5` — [TCGSwap import guide](https://tcgswap.ie/guides/import-pokemon-deck-ptcg-live-limitless)
- PTCGL export ends with a `Total Cards` line and card lines must sum to it; exports can be copied with "card IDs hidden", producing lines with no set code/number, which downstream tools reject ("This export is missing Card IDs") — [DeckSequence help](https://decksequence.com/support/import-decklist)
- **Known PTCGL quirk:** section header counts (`Pokémon: 14` etc.) are widely reported to be the number of *unique card lines*, not the card total (e.g. `Energy: 1` above a line `9 Basic {D} Energy EVO 97`); this is an old, still-open complaint on the official forums — [Pokémon.com community forum 2024/2025](https://community.pokemon.com/en-us/discussion/4434/deck-list-export-still-does-not-work); contradicted by [pokemon-tcg-deck-parser README](https://github.com/osamc/pokemon-tcg-deck-parser/blob/main/README.md), which describes headers as "the number of cards in that section"
- **Known PTCGL quirk (ALT promo codes):** some promo variants export with in-game-exclusive set codes, e.g. Cosmo foil Boss's Orders exports as `SWSHALT 127` instead of `BRS 132`; Limitless rejects such lists unless the card is replaced/fixed — [Limitless docs: Decklist Submission](https://docs.limitlesstcg.com/player/decklists)
- Basic energy "sometimes comes with a set code and sometimes not" in exports; parsers default it — [Hamatti/ptcgo-parser](https://github.com/Hamatti/ptcgo-parser)
- Legacy **PTCGO** export format (still parsed by tools for old lists) uses a banner and per-section lines like:
  ```
   ****** Pokémon Trading Card Game Deck List ******
  ##Pokémon - 13
  * 1 Oranguru SUM 113
  * 3 Darkrai-EX BKP 74
  ```
  — [Hamatti/ptcgo-parser](https://github.com/Hamatti/ptcgo-parser)
- Export path in current client: open deck → Share (or Export in deck manager) → Copy to Clipboard — [Limitless docs](https://docs.limitlesstcg.com/player/decklists); [TCGSwap guide](https://tcgswap.ie/guides/import-pokemon-deck-ptcg-live-limitless)
- A userscript importing Limitless/PTCGL lists into the official Pokémon TCG Asia deck builder consumes the same format (`2 Fezandipiti ex ASC 142 … 2 Prism Energy ASC 216`) — [dgallitelli/asia-pokemon-card-deck-builder-assistant](https://github.com/dgallitelli/asia-pokemon-card-deck-builder-assistant)

### Inferences
- To be maximally compatible, an importer should accept: (a) PTCGL format with headers + `Total Cards:`, (b) headerless bare `qty name set num` lines, (c) the legacy PTCGO banner format, (d) `PH` suffixes, `{W}`-style energy shorthand, pseudo-`Energy` set codes, and name-only lines (energy/trainers without set codes). Export should default to PTCGL format (widest acceptance) with an option for the Limitless variant (no total line, plain energy names).
- Do **not** trust section header numbers for validation; sum the card lines and validate against `Total Cards:` when present (this sidesteps the conflicting reports above).
- PTCGL does not appear to import arbitrary pasted text through a documented public spec — import happens inside the client via its own card picker/share flow; third-party sites accept the text export, not a PTCGL-side API.

### Gaps
- No primary-source spec document from TPCi for the PTCGL text export (format documented only via community parsers/screenshots).
- Whether PTCGL can import a pasted text list directly (vs. only exporting) was not confirmed from a primary source.
- The `Energy 29` pseudo-set numbering and full list of ALT promo set codes are not documented anywhere official.

---

## What export/import formats do Limitless TCG and community deck databases offer?

### Takeaway
Limitless is the ecosystem hub: its deck builder exports plain text (PTCGL-compatible), "PTCG Live" format for re-import into the client, share links, and images, and its tournament site accepts pasted PTCGL/Limitless text for decklist submission; pkmncards.com turned out to be a card database rather than a deck site, and I found no usable export format for pokemondecks.com.

### Cited Findings
- Limitless deck builder (`my.limitlesstcg.com/builder?game=PTCG`) export via *Share → Copy as Text*; the same text format is what its tournament decklist submission accepts — [Limitless docs: Decklist Submission](https://docs.limitlesstcg.com/player/decklists)
- Limitless tournament pages offer *Export → PTCG Live* (copies/downloads the client-compatible list) — [TCGSwap import guide](https://tcgswap.ie/guides/import-pokemon-deck-ptcg-live-limitless)
- Limitless deck pages/lists are also consumable by URL: Untap.in imports "a limitlesstcg.com or pokemoncard.io link or a text list"; tcgp-deck-qr imports a Limitless decklist URL directly — [Untap.in guide](https://untap.in/guides/pokemon-tcg-expanded-glc-online); [KevinGutowski/tcgp-deck-qr](https://github.com/KevinGutowski/tcgp-deck-qr)
- Limitless *Copy as Text* example (same grammar as PTCGL, no total line): `Pokémon: 13 / 3 Charcadet SSP 32 / Trainer: 27 / 4 Nest Ball SVI 181 / Energy: 20 / 10 Fighting Energy SVE 22` — [pokemon-tcg-deck-parser README](https://github.com/osamc/pokemon-tcg-deck-parser/blob/main/README.md)
- Third-party sites accepting PTCGL/Limitless text: DeckSequence (paste export), TCGSwap (paste or `.txt` / `.ptcgo` files), pkmn.gg ("Export/Import with PTCGLive"), Untap.in (text or Limitless link) — [DeckSequence](https://decksequence.com/support/import-decklist); [TCGSwap](https://tcgswap.ie/decks); [pkmn.gg](https://www.pkmn.gg); [Untap.in](https://untap.in/guides/pokemon-tcg-expanded-glc-online)
- pkmncards.com is a card image/search database (advanced search, ratings, comments); no deck builder or deck export found on the site — [pkmncards.com](https://pkmncards.com); [About page](https://pkmncards.com/about)

### Inferences
- The interoperable "currency" for Pokémon deck text is the `qty name set number` line with optional section headers; supporting PTCGL-format import + export covers Limitless, RK9, Untap, DeckSequence, TCGSwap, pkmn.gg, and simulators in one stroke.
- Share-link import (scraping `play.limitlesstcg.com/tournament/.../decklist` pages) is used by real tools but is unofficial and scrape-based.

### Gaps
- **pokemondecks.com**: no relevant results found in searches; could not determine what it is or whether it has import/export. (Possibly a parked/obscure domain — needs a direct visit to confirm.)
- pkmncards.com deck features: none found; if the report-writer expected deck exports there, that expectation appears wrong.
- Limitless's exact export menu options (text / import link / image / QR) vary by game and page; only the PTCG text export was confirmed from Limitless's own docs (other menu items come from third-party descriptions).

---

## How do tournament deck list submissions work (official Pokémon events)?

### Takeaway
There is no officially published canonical text spec; in practice official Play! Pokémon events take deck lists either on paper (printable forms) or through RK9.gg's Deck List Creator, which imports the PTCGL text export — so PTCGL text is again the de-facto standard, alongside Limitless's identical format for online tournaments.

### Cited Findings
- Deck lists are required at every Championship Series event (incl. League Challenges/Cups); depending on event level you hand it in on paper or submit online, with official printable list forms (A4 and US Letter) on the rules page — [TradeMatches guide to Play! Pokémon](https://tradematches.app/en/blog/play-pokemon-player-id-first-tournament); section 3.1 of the TCG Tournament Handbook
- International Championships (e.g. LAIC) submit deck lists online via **RK9.gg**, with a deadline (e.g. 7:30 a.m. local time day 1) and unlimited resubmission until deadline; late = Round 1 loss — [LAIC competitor info](https://laic.gg/competitor_info/pokemon_tcg)
- RK9's Deck List Creator has two entry paths: **"Import from Pokémon TCG Live"** (paste the client export; historically "Import from PTCGO" for the old client) or manual entry by card name with a language dropdown — [RK9 support article](https://support.rk9.gg/kb/article/7-submitting-your-pok%C3%A9mon-tcg-deck-list); [RK9 PDF guide](https://hf-files-oregon.s3.amazonaws.com/hdprk9_kb_attachments/2023/12-28/da0af90d-b469-4141-a293-577d6e4e0bb4/Submitting_your_Pokemon_TCG_Deck_List.pdf); [rk9labs.com help](https://www.rk9labs.com/help/worlds)
- Limitless tournaments (the dominant online tournament platform) accept pasted decklist text in PTCGL format or Limitless builder export; re-submission allowed while open; ALT promo codes must be resolved or submission errors — [Limitless docs](https://docs.limitlesstcg.com/player/decklists)
- Deck-check rule that shapes the format: the deck list beats the physical deck; lists must be complete and legible with full card identification — [tournament rules summary](https://gamertagmythras.com/blog/pokemon-tcg/pokemon-tcg-tournament-rules-explained)

### Inferences
- "Canonical" = PTCGL plain text. A deck builder that can produce clean PTCGL-format text (correct set codes, no ALT promo codes, `Total Cards: 60`) is directly submittable to both RK9 and Limitless.

### Gaps
- No machine-readable spec/API for RK9 submission (it's a web form with paste-in import; no documented public API found).
- The official printable paper deck-list form's exact field layout wasn't fetched directly from pokemon.com.

---

## What public APIs exist for Pokémon cards and decks?

### Takeaway
pokemontcg.io (cards/sets only — **no deck endpoints**) is officially deprecated as of 2026 (keys valid only through 1 March 2027, migrate to Scrydex); Limitless has a free, mostly keyless tournament API that includes decklists in standings; TCGdex is a free community alternative used by current deck-list parsers.

### Cited Findings
- **pokemontcg.io**: REST v2 with `/cards`, `/sets`, `/types`, `/subtypes`, `/supertypes`, `/rarities` — no deck or user endpoints exist — [pokemontcg.io docs](https://docs.pokemontcg.io)
- Deprecation (primary source, banner on docs homepage): "The Pokémon TCG API is deprecated. New account registrations are no longer available. Existing API keys will continue to function through March 1, 2027. Please migrate your application to Scrydex." — [docs.pokemontcg.io](https://docs.pokemontcg.io) (also confirmed by a Nov 2026 third-party comparison — [TCGAPIs](https://tcgapis.com/blog/tcg-api-comparison))
- pokemontcg.io rate limits: 20,000 req/day with a key; 1,000 req/day and 30 req/min without a key; keys via `X-Api-Key` header — [docs.pokemontcg.io rate limits](https://docs.pokemontcg.io/getting-started/rate-limits)
- **Limitless API** (`https://play.limitlesstcg.com/api`): `GET /tournaments`, `/tournaments/{id}/details`, `/tournaments/{id}/standings` (includes each player's `decklist`, game-specific format), `/tournaments/{id}/pairings`, plus `/games` and webhooks — [Limitless developer docs](https://docs.limitlesstcg.com/developer/tournaments)
- Limitless auth: no API key needed except `GET /games/decks` (deck categorization rules); keys (via `?key=` or `X-Access-Key` header) are only given to public-facing projects; rate limits communicated via response headers — [Limitless developer intro](https://docs.limitlesstcg.com/developer)
- **TCGdex** (`https://api.tcgdex.net/v2`): free community API used as the card-data backend by the current `pokemon-tcg-deck-parser` npm library (set-based batch lookups, per-language endpoints) — [TCGdex](https://tcgdex.dev); [pokemon-tcg-deck-parser README](https://github.com/osamc/pokemon-tcg-deck-parser/blob/main/README.md)
- The Pokémon Company International has **no** public deck-building API; official regional deck builders (e.g. `asia.pokemon-card.com`) are same-origin web apps — [dgallitelli userscript](https://github.com/dgallitelli/asia-pokemon-card-deck-builder-assistant)
- Useful parser libraries: `pokemon-tcg-deck-parser` (npm, PTCGL+Limitless parse/export, TCGdex hydration) — [GitHub](https://github.com/osamc/pokemon-tcg-deck-parser); `ptcgo-parser` (legacy PTCGO format → pokemontcg.io ids) — [GitHub](https://github.com/Hamatti/ptcgo-parser); `pokemon-tcg-mcp` (deck validation, TCG Live line format, pokemontcg.io + Limitless) — [GitHub](https://github.com/mopheadpersona/pokemon-tcg-mcp)
- Community scraping exists for Limitless tournament/decklist data (e.g. Apify actors) because there is no endpoint for the meta/deck-stats tables themselves — [Apify Limitless scraper](https://apify.com/jungle_synthesizer/limitlesstcg-pokemon-tournaments-scraper); corroborated by [pokemon-tcg-mcp notes](https://github.com/mopheadpersona/pokemon-tcg-mcp)

### Inferences
- For a new deck builder in 2026: card data → Scrydex (successor to pokemontcg.io) or TCGdex; tournament/deck-list data → Limitless API (free, keyless for the main endpoints); do not build on pokemontcg.io long-term (sunset date 2027-03-01).
- The Limitless `decklist` object format inside `/standings` is "game specific" and undocumented on the fetched page — likely keyed structures rather than the text format; needs a live sample call to pin down.

### Gaps
- Scrydex API details (auth, pricing, deck support) were not researched in depth — only its existence as pokemontcg.io's designated successor was confirmed.
- Limitless `/standings` `decklist` object schema: not documented on the developer page (example shows `{ ... }` only).
- No official TPCi API for deck legality/format checks was found.

---

## Deck-code sharing mechanisms (PTCGL deck codes, QR shares)

### Takeaway
PTCG Live's sharing mechanism is plain text (no documented public deck-code format found), but Pokémon TCG Pocket's in-game share QR code is a reverse-engineered Base64 binary payload with published specs and working open-source encoders/decoders.

### Cited Findings
- PTCGL share flow = Share → Copy to Clipboard (text list); no PTCGL deck-code string format found in any source — [TCGSwap guide](https://tcgswap.ie/guides/import-pokemon-deck-ptcg-live-limitless); [Limitless docs](https://docs.limitlesstcg.com/player/decklists)
- The official Pokémon TCG **Asia** deck builder has an "Issue Deck Code" flow after format check, but its code format is not documented publicly (a userscript merely preserves the native flow) — [dgallitelli/asia-pokemon-card-deck-builder-assistant](https://github.com/dgallitelli/asia-pokemon-card-deck-builder-assistant)
- **Pokémon TCG Pocket** share QR: the QR contains an ordinary Base64 string decoding to a binary blob — `u8 trainer_count`, then `trainer_count × u24be (entity ID + 10,000,000)`, `u8 pokemon_count`, then `pokemon_count × u24be Pokémon entity ID`, `u8 energy_count`, then `energy_count × u8 EnergyType`; observed codes are QR version 9 with high error correction — [tcgp-deck-qr format doc](https://github.com/KevinGutowski/tcgp-deck-qr/blob/main/docs/format.md)
- Working Pocket QR tools: `tcgp-deck-qr` (browser + CLI: decode screenshots, create QRs from JSON, import Limitless decklist URLs) — [GitHub](https://github.com/KevinGutowski/tcgp-deck-qr); `ptcgp-deck-qr` (create/parse deck-share codes + QR, TypeScript library `ptcgp-deckcode`) — [GitHub](https://github.com/Nirostar/ptcgp-deck-qr)
- Physical product "codes" (booster/theme-deck code cards redeemable in PTCGL) are unrelated to deck sharing — they redeem specific cards, not deck lists — [buyptcgocodes](https://www.buyptcgocodes.com/charizard-ex-codes); [potownstore](https://www.potownstore.com/night-prowl-deck-ptcgo-code)

### Inferences
- If the deck builder wants QR deck sharing for the main (non-Pocket) game, there is no known official mechanism; the practical options are text export or a self-defined share link/URL.
- Pocket QR encoding/decoding is implementable from the published format doc, but entity IDs are Pocket-internal (`deckBuilderNr`-style IDs), not standard set/collector numbers.

### Gaps
- No evidence found for a PTCGL (Live) deck code/QR equivalent — searched, nothing reliable surfaced; absence of evidence noted explicitly.
- The official Asia deck builder's "Deck Code" payload format is undocumented.

---

## Cross-cutting notes for the implementer (synthesis)

- **One grammar covers everything:** `^(\d+)\s+(.+?)\s+([A-Z0-9-]{2,6})\s+(\d+[A-Z]?)$`-style lines with optional `PH` suffix, optional section headers (`Pokémon:`/`Trainer:`/`Energy:` with a count), optional `Total Cards:` trailer; plus the legacy PTCGO `* 1 Name SET NUM` / `##Pokémon - 13` banner format as a fallback.
- **Energy edge cases:** basic energy may be name-only (`Water Energy`), PTCGL-style (`Basic {W} Energy SVE 11`), or pseudo-set (`Basic {W} Energy Energy 29`); special energy keeps its real set code (`Jet Energy` lines still carry set/number).
- **Validation quirks to tolerate:** section header counts may be unique-line counts (PTCGL bug), ALT promo set codes (`SWSHALT …`) that no database resolves, and hidden-ID exports with no set/number.
- **Export targets to support first:** PTCGL format (submit to RK9 + Limitless + every third-party importer) and Limitless format (same minus total line, plain energy names).
