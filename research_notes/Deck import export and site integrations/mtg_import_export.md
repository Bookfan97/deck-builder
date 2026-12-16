# MTG Deck Import/Export Formats & Site Integrations (as of Dec 2026)

Method note: standard web search was unavailable in this session (every query returned zero results), so findings come from direct fetches of primary sources (site help pages, site HTML, official source code on GitHub) plus a few secondary guides reached via the DuckDuckGo HTML endpoint through r.jina.ai. Everything below is marked with its source; gaps are explicit.

---

## Key Question 1 — What export formats do Moxfield, Archidekt, MTGGoldfish, Deckbox, TappedOut offer?

### Takeaway
All five sites export plain text card lists; MTGGoldfish and MTGO-oriented tools additionally export .dek XML and Arena-format text, and Deckbox/Moxfield/Archidekt export CSVs at the *collection* level (not per-deck). The per-deck "currency" everyone shares is `4 Card Name (SET) 123` text.

### Cited Findings

**Moxfield**
- Deck export lives under the **More (⋯) menu → Export**, with **Plain Text** and **MTG Arena** as the documented options; a third guide also references a **"Copy for MTGO"** copy action that produces a plain `quantity name` list. — [Grimoria, "How to Import a Moxfield Deck" (Aug 13, 2026)](https://grimoria.app/blog/how-to-import-a-moxfield-deck-every-format-explained); [Grimoria, "MTG Deck Import Guide"](https://grimoria.app/blog/mtg-deck-import-guide-text-csv-and-arena-formats); [TableCommander import guide](https://tablecommander.com/import-mtg-decks) ("More → Export → Plain Text")
- Moxfield's plain-text deck export is headerless: for Commander, the commander sits alone on the first line followed by **one blank line**, then the 99 — no "Commander" label. Foils are marked `*F*` (etched `*E*`). — [Grimoria export guide](https://grimoria.app/blog/how-to-import-a-moxfield-deck-every-format-explained); foil markers also confirmed in Moxfield's own paste-format docs: `AMOUNT CARDNAME (SETCODE) NUMBER *F*` — [Moxfield help, "Creating Decks" (updated Jun 16, 2026)](https://moxfield.com/help/help-articles/creating-decks)
- Moxfield CSV export exists **only for collections**, not decks; columns: `Count, Name, Edition, Condition, Language, Foil, Collector Number, Alter, Playtest Card, Purchase Price` (headers exact-case, order irrelevant, only `Name` strictly required). — [Moxfield help, "Importing a Collection"](https://moxfield.com/help/help-articles/importing-collection)
- Moxfield also offers "Get Decklist Registration" and "Get Proxies" in the More menu (per staff reply on its feature board). — [Moxfield nolt board #895](https://moxfield.nolt.io/895)

**Archidekt**
- Deck export is under the **⋯ (more) menu → Export** on the deck page, desktop and mobile; output is copied as text. Text export can include **category/role tags** like `[Commander]`, `[Sideboard]`, and an **"Export to Arena"** option exists. — [Reliquary, "How to export from Archidekt"](https://reliquary.gg/guides/export-archidekt) (cites Archidekt forum threads); [Archidekt forum thread 6933348](https://archidekt.com/forum/thread/6933348/1) (user describes "Export as Text … with categories and labels" vs "Export to Arena" options and their trade-offs: text keeps set codes but includes maybeboard; Arena drops non-Arena set codes)
- Archidekt's own homepage copy: "Import from **Arena**, **MTGO** and any other deck list right into our text deck editor. **Export** your deck to **Arena**, **MTGO** and many other **formats**." — [archidekt.com meta description, via DuckDuckGo result](https://archidekt.com/)
- Collection export is CSV with **user-selectable columns** (recommended minimum: name, quantity, set code, collector number; Scryfall ID column when offered). Recognizable Archidekt CSV headers: `Edition Code`, `Collector Number`, `Quantity` (plus `Tags`/`Category` columns per a format survey). — [Reliquary Archidekt guide](https://reliquary.gg/guides/export-archidekt); [Scrytics format survey](https://scrytics.com/blog/mtg-collection-import-export)
- Third-party exporter documents Archidekt text output in two variants: `basic` (mainboard+sideboard only, MTGO-importable) and `archidekt` (preserves categories & edition info), plus JSON. — [Nitemice/archidekt-backup-gas README](https://github.com/Nitemice/archidekt-backup-gas)

**MTGGoldfish** (verified directly against a live deck page, Dec 16 2026)
- Deck page **Download** dropdown contains exactly: **Text File (Default)**, **Exact Card Versions (Tabletop)**, **Exact Card Versions (MTG Arena)**, **Exact Card Versions (Magic Online)**, **Magic Online .dek**, **Moxfield**. Plus separate buttons: **Registration PDF** and **Export to Arena**. — inspected HTML of [mtggoldfish.com/deck/8074986](https://www.mtggoldfish.com/deck/8074986)
- Actual outputs fetched live:
  - Default text: `4 Daydream` lines, mainboard then a blank line then sideboard. — `https://www.mtggoldfish.com/deck/download/8074986`
  - "Exact Card Versions" lines look like `4 Daydream <019d54d8-…> [SOS]`, `4 Momo, Friendly Flier <bundle> [TLA] (F)` (UUID or variant token in `<>`, set code in `[]`, `(F)` foil flag), separate variants for tabletop/arena/online. — `https://www.mtggoldfish.com/deck/download/8074986?output=mtggoldfish&type=tabletop|arena|online`
  - `.dek`: standard MTGO XML (`<Cards CatID="149517" Quantity="4" Sideboard="false" Name="Daydream" Annotation="0"/>`). — `https://www.mtggoldfish.com/deck/download/8074986?output=dek&type=online`
  - "Export to Arena" returns a textarea: `About / Name <deckname>` then `Deck` section, then `Sideboard` section (no set codes in this instance). — `https://www.mtggoldfish.com/deck/arena_download/8074986`
- MTGGoldfish collection import accepts **11 documented CSV dialects** (MTGO, MTG Studio, Deckbox, Decked Builder, Pucatrade, MTGGoldfish, MTGStocks, TCGplayer, Deckstats, MTG Manager) with exact header rows; current MTGGoldfish exports include a **Card UUID** column, minimal accepted header `Card UUID,Quantity` (alt `card_uuid`). — [MTGGoldfish help, "Supported Import Formats"](https://www.mtggoldfish.com/help/import_formats)
- No CSV *deck* export found; deck text export is the default download. MTGGoldfish footer asserts "All original content on this page is © 2012-2026 MTGGoldfish, Inc. and may not be used or reproduced without consent." — deck page HTML

**Deckbox**
- Inventory/Tradelist/Wishlist: **Tools → Export → CSV**. Decks: an **Export** menu that produces **CSV and text** ("to paste on a forum or into MTG Arena"). — [Deckbox help, "Exports and Imports"](https://deckbox.org/help/exports_and_imports)
- Deckbox CSV columns (its own dialect): `Count, Tradelist Count, Name, Edition, Card Number, Condition, Language, Foil, Signed, Artist Proof, Altered Art, Misprint, Promo, Textless, My Price`; UTF-8 encoded. — [Deckbox exports help](https://deckbox.org/help/exports_and_imports); column list per [Scrytics](https://scrytics.com/blog/mtg-collection-import-export)

**TappedOut**
- Deck export is a text page (historically "export link on the deck viewer … opens it as a text page", used for Magic Workstation) and per a current importer guide: **Export → MTGO**, `QTY Name` per line. — [TappedOut Q&A "How do I export my deck" (2010, still live)](https://tappedout.net/mtg-questions/how-do-i-export-my-deck/); [TableCommander import guide](https://tablecommander.com/import-mtg-decks)
- TappedOut deck form has Mainboard/Sideboard/Maybeboard/Acquireboard sections. — [TappedOut help desk, Decks](https://tappedout.net/help-desk/deck/)
- Note: TappedOut deck pages were Cloudflare-challenged to my fetches; I could not inspect the current export menu first-hand. Treat the "Export → MTGO" claim as single-sourced.

### Inferences
- The de-facto per-deck interchange format is plain text `qty name (SET) collector` — every site can produce it, every site can consume it.
- Per-deck CSV essentially doesn't exist; CSV is a *collection* interchange (Deckbox, Moxfield, Archidekt, MTGGoldfish all document CSV only for collections).
- A new builder should offer exactly three deck exports: plain text, Arena format text, and (optionally) .dek XML; plus one CSV dialect for collections.

### Gaps
- Moxfield's exact export menu item list (is there a "Copy for MTGO" beyond plain text/Arena?) is from secondary sources only; Moxfield's own help pages don't enumerate the deck export menu.
- TappedOut's current export menu not verified first-hand (Cloudflare challenge).
- Could not confirm whether MTGGoldfish offers CSV deck export (only collection CSV import formats are documented).

---

## Key Question 2 — What import sources do they accept, and which parsers are lenient?

### Takeaway
Every site accepts pasted text and a `.txt` upload; Moxfield uniquely documents URL import (from TappedOut and Archidekt only); Deckbox uniquely accepts other sites' CSVs; leniency conventions (`4x`, `SB:`, blank-line sideboard, `*F*`, set/collector in parens) are well-established and best reverse-engineered from XMage's and Cockatrice's importers.

### Cited Findings

**Moxfield import** (three documented options at deck creation)
1. **Paste**: format `AMOUNT CARDNAME (SETCODE) NUMBER *F*` — set code, collector number and `*F*` all optional. Example: `1 Counterspell (CMR) 632 *F*`. — [Moxfield help, "Creating Decks"](https://moxfield.com/help/help-articles/creating-decks)
2. **Import from file**: `.txt`, same format as paste. — same source
3. **From URL**: "Currently, **TappedOut and Archidekt** are supported." — same source (updated Jun 16, 2026)
- Moxfield collection import accepts CSV dialects: **Moxfield, Archidekt, CardSphere, DeckBox, Decked Builder, DeckStats, Helvault, ManaBox, TappedOut**. — [Moxfield help, "Importing a Collection"](https://moxfield.com/help/help-articles/importing-collection)
- Changelog shows bulk edit/import fixes (e.g., cards starting with a number like `+2 Mace` were being misread as quantities) — evidence the paste parser is quantity-prefix-based and has had edge-case bugs. — [Moxfield changelog](https://moxfield.com/help/changelog)
- URL-import from Moxfield by *other* sites is actively blocked: two independent tools report Moxfield turns automated deck-URL requests away (Cloudflare) and instruct users to paste plain text instead. — [Decklist.gg Moxfield import doc](https://decklist.gg/import/moxfield); [TableCommander](https://tablecommander.com/import-mtg-decks); [Reliquary export-moxfield guide](https://reliquary.gg/guides/export-moxfield)

**Archidekt import**
- Text deck editor accepts "Arena, MTGO and any other deck list". Text export with categories uses `1x Sol Ring (C21) 263 [Commander]` style lines. — [archidekt.com](https://archidekt.com/); [Grimoria import guide](https://grimoria.app/blog/mtg-deck-import-guide-text-csv-and-arena-formats)
- Moxfield can import Archidekt URLs (see above), so Archidekt deck pages are fetchable by third parties without auth for public decks (verified: `https://archidekt.com/api/decks/<id>/` returns full JSON unauthenticated — see KQ4).

**MTGGoldfish import**
- Deck creation accepts pasted text via `deck_input[deck]` — the live page's hidden field contains `4 Daydream … sideboard 1 Avatar's Wrath …`, showing its parser takes `qty name` lines with a literal `sideboard` line as separator. — inspected HTML of [deck/8074986](https://www.mtggoldfish.com/deck/8074986) ("Edit Copy" form)
- Collection import: documented CSV dialects (KQ1) plus **MTGO .dek file** upload ("Magic Online DEK format"). — [MTGGoldfish help, "How to Generate a CSV from MTGO v4"](https://www.mtggoldfish.com/help/import)

**Deckbox import** (best-documented leniency)
- **Add Card List** (pasted text): accepts `4 Lightning Bolt` **and** `5x Mountain`. — [Deckbox help](https://deckbox.org/help/exports_and_imports)
- **Deckbox CSV**: needs `Count` + `Name` columns; optional Edition, Card Number, Condition, Language, Foil, Signed, Artist Proof, Altered Art, Misprint, Tags, My Price, Tradelist Count. — same
- **Other Website Formats (CSVs)**: explicitly accepts CSVs from **ManaBox, Moxfield, TCGplayer app, EchoMTG, Card Castle, Decked Builder**. — same
- Imports are undoable via Collection History. — same

**TappedOut import**
- Deck add form has Mainboard/Sideboard/Maybeboard text fields; quick-add restricted to inventory optionally. — [TappedOut help desk](https://tappedout.net/help-desk/deck/)
- Its public widget parser documents the lenient line grammar: `1x Card Name`, `99 Card Name 2`, a line `Sideboard|sideboard|Sideboard:` starts the sideboard, lines with neither a number nor sideboard are ignored; `12x Serra Angel` parses in blockquotes but `12 Serra Angel` does not (the widget requires the `x`). — [tappedout.github.io (tappedout.js docs)](https://tappedout.github.io/)

**Leniency conventions (cross-site), from the reference parsers**
- **XMage's generic text importer** (`TxtDeckImporter`, "compatible with MTGO and many other apps/services") handles: `SB:` sideboard prefix; `//sideboard` comment switcher; **empty line switches to sideboard** (MTGO style); `#` inline comments (Deckstats style); strips a leading type header (`Creatures`, `Lands`, `Instant`, …); quantity = first token with non-digits stripped (so `4x` works); rejects quantities ≤0 or ≥100; normalizes `A//B` split-card names; double-slash and ` / ` separators. — [source](https://raw.githubusercontent.com/magefree/mage/master/Mage/src/main/java/mage/cards/decks/importer/TxtDeckImporter.java)
- **XMage's Arena importer** (`MtgaImporter`) strips Moxfield's ` *F*` foil marker, recognizes section headers `Deck`/`Mainboard` (explicitly "to support decks from archidekt.com"), and `Sideboard`/`Commander`/`Maybeboard`; parses `4 Name (SET) 123` with set remap `DAR↔DOM`. — [source](https://raw.githubusercontent.com/magefree/mage/master/Mage/src/main/java/mage/cards/decks/importer/MtgaImporter.java)
- **XMage .dec importer** (Decked Builder / Apprentice / old MTGO): `qty name` with `SB:` prefix and `//` comments. **MWS importer** adds `[SET]` set codes. — [DecDeckImporter](https://raw.githubusercontent.com/magefree/mage/master/Mage/src/main/java/mage/cards/decks/importer/DecDeckImporter.java), [MWSDeckImporter](https://raw.githubusercontent.com/magefree/mage/master/Mage/src/main/java/mage/cards/decks/importer/MWSDeckImporter.java)
- **Cockatrice plain-text parser** (production code, very lenient): multiplier regex `^[xX\(\[]*(\d+)[xX\*\)\]]* ?(.+)` (accepts `4x`, `(4)`, `[4]`, `4*`, `4 x`); `SB:` prefix; `sideboard`/`//sideboard`-style headers; `Deck|Decklist|Mainboard` header skip; set/collector extraction for `(SET) 123` **and** hyphen form `(SET) ABC-123`; trailing `*F*` foil marker; **tab-separated quantity rows** (Delver Lens export `2\tCard Name\tSet Name`); blank-line-based sideboard fallback. — [deck_list_plain_text_parser.cpp](https://raw.githubusercontent.com/Cockatrice/Cockatrice/master/libcockatrice_deck_list/libcockatrice/deck_list/deck_list_plain_text_parser.cpp)
- **A 2026-era independent importer** accepts `4 Lightning Bolt`, `4x Lightning Bolt`, `Lightning Bolt` (=1); rejects `4: Lightning Bolt`, `Lightning Bolt x4`, `Lightning Bolt 4`; section headers case-insensitive: `Deck/Main Deck/Mainboard`, `Sideboard/Side Board/SB`, `Commander/EDH`, `Companion`. — [Decklist.gg deck-import docs](https://decklist.gg/docs/deck-import)
- Universal line standard as summarized by third parties: `Quantity Card Name (SET) Collector Number`, with `4x`, `4`, bare name all valid; `#`-prefixed collector (`(M11) #145`) also seen. — [Grimoria import guide](https://grimoria.app/blog/mtg-deck-import-guide-text-csv-and-arena-formats); [GetArchivist](https://getarchivist.app/blog/how-to-export-your-mtg-collection)

### Inferences
- For a new site, the import parser should accept, in priority order: Arena lines (`4 Name (SET) 123`), bare `4 Name` / `4x Name`, `SB:` and `Sideboard`/`Deck`/`Commander` headers, blank-line sideboard split, `*F*` foil suffix, `[SET]` and `(SET)` codes, `#` comments, and tab-separated rows. This single parser covers exports from all five sites.
- URL import from other sites is a nice-to-have but fragile: Moxfield blocks it, so build paste/file first.

### Gaps
- Could not verify Moxfield's or Archidekt's URL-import source list *beyond* what Moxfield's help says (TappedOut + Archidekt) — Archidekt's own URL-import source list not documented anywhere I could reach.
- No first-hand test of Deckbox's fuzzy name matching behavior (typos, foreign names) — only format acceptance is documented.

---

## Key Question 3 — Exact structures of the de facto standard deck file formats

### Takeaway
There are five worth implementing: MTGO `.dek` (XML), MTGO/MWS plain text (`qty name`, `SB:`, blank-line sideboard), Cockatrice `.cod` (XML), Arena clipboard export (`Deck`/`Sideboard` headers with `(SET) collector`), and XMage `.dck` (text with `[SET:collector]`). Note: the assignment said "XMage .dsk" — the real XMage extension is **`.dck`** (and `.dck_info`); I found no `.dsk` format.

### Cited Findings

**1. MTGO `.dek` (XML)** — verified with three independent real files:
```xml
<?xml version="1.0" encoding="utf-8"?>
<Deck xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <NetDeckID>0</NetDeckID>
  <PreconstructedDeckID>0</PreconstructedDeckID>
  <Cards CatID="79630" Quantity="56" Sideboard="false" Name="Mountain" Annotation="0" />
  <Cards CatID="32859" Quantity="4" Sideboard="false" Name="Lightning Bolt" Annotation="0" />
</Deck>
```
- Sample files: [burn.dek](https://raw.githubusercontent.com/JasonDGates/MTG-Deck-Parser/main/burn.dek), [Deck - Sharuum.dek](https://raw.githubusercontent.com/im-sticky/mtg-decklist-parser/main/example/Deck%20-%20Sharuum.dek), live MTGGoldfish export (above).
- Semantics: `Sideboard="true"` marks sideboard; `CatID` is MTGO's catalog id (optional for importers — XMage's parser only reads `Quantity`, `Name`, `Sideboard` and ignores CatID); `Annotation="16777728"` appears on non-mainboard cards (companion-ish flags) — treat unknown Annotation values as opaque. — [DekDeckImporter.java](https://raw.githubusercontent.com/magefree/mage/master/Mage/src/main/java/mage/cards/decks/importer/DekDeckImporter.java)
- XMage's own comment calls the XML `.dek` "Outdated, see actual format in TxtDeckImporter" — i.e., MTGO's *current* exports may be plain text; XML `.dek` remains widely supported. — same source

**2. MTGO / generic plain text (`.txt`, `.dec`)**
```
4 Lightning Bolt
2 Mountain

SB: 2 Tormod's Crypt
```
- Mainboard, then (usually) a blank line, then sideboard; `SB:` prefix also valid per-line; `//` comment lines; type headers (`Creatures`, `Lands`, …) ignored; `4x` accepted by lenient parsers. — [TxtDeckImporter.java](https://raw.githubusercontent.com/magefree/mage/master/Mage/src/main/java/mage/cards/decks/importer/TxtDeckImporter.java); [Decklist.gg MTGO doc](https://decklist.gg/import/mtgo) ("sideboard after a blank line"); [Cockatrice exporter output format](https://github.com/Naereen/Exporting-your-public-Moxfield-decks-to-text-format-for-Cockatrice) (`4 Lightning Bolt` / `SB: 2 Tormod's Crypt`)
- `.dec` (Decked Builder/Apprentice/old MTGO) = same grammar minus blank-line rule, `SB:` required for sideboard. — [DecDeckImporter.java](https://raw.githubusercontent.com/magefree/mage/master/Mage/src/main/java/mage/cards/decks/importer/DecDeckImporter.java)
- MWS `.mwDeck`/MWS text adds `[SET]` set codes: `4 Lightning Bolt [LEA]`. — [MWSDeckImporter.java](https://raw.githubusercontent.com/magefree/mage/master/Mage/src/main/java/mage/cards/decks/importer/MWSDeckImporter.java)

**3. Cockatrice `.cod` (XML)** — structure from Cockatrice's own serializer:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<cockatrice_deck version="1">
  <deckname>My Deck</deckname>
  <format>commander</format>
  <comments>...</comments>
  <bannerCard providerId="...">Card Name</bannerCard>
  <tags><tag>tagname</tag></tags>
  <zone name="main">
    <card number="4" name="Lightning Bolt"/>
  </zone>
  <zone name="side">
    <card number="2" name="Duress"/>
  </zone>
  <sideboard_plan>...</sideboard_plan>
</cockatrice_deck>
```
- Root element, metadata children (`deckname`, `format`, `comments`, `bannerCard`, `playmatCard`, `tags`), then `zone[@name='main'|'side'|…]` with `card` nodes carrying `number` and `name`. Zone/card XPath confirmed by XMage's importer; metadata fields by Cockatrice's writer. — [deck_list.cpp](https://raw.githubusercontent.com/Cockatrice/Cockatrice/master/libcockatrice_deck_list/libcockatrice/deck_list/deck_list.cpp); [CodDeckImporter.java](https://raw.githubusercontent.com/magefree/mage/master/Mage/src/main/java/mage/cards/decks/importer/CodDeckImporter.java)
- Cockatrice accepts file extensions `*.cod, *.dec, *.dek, *.txt, *.mwDeck`; if native XML parse fails it retries the file as plain text. — [deck_loader.cpp](https://raw.githubusercontent.com/Cockatrice/Cockatrice/master/cockatrice/src/interface/deck_loader/deck_loader.cpp)
- Minimal `.cod` in the wild omits most metadata: `<cockatrice_deck version="1"><deckname/><comments/><zone name="main"><card number="4" name="…"/></zone><zone name="side">…</zone></cockatrice_deck>` — [matdillen gist (MTGGoldfish→.cod)](https://gist.github.com/matdillen/ef37b4bc38483f63d2985cd61bbd7536)

**4. Arena clipboard export** (what MTG Arena puts on the clipboard via Export / Export to clipboard)
```
About
Name My Deck Name

Deck
4 Lightning Strike (DMU) 137
1 Sol Ring

Sideboard
2 Negate (M21) 61
```
- Section headers `Deck`, `Sideboard`, `Companion`, `About`/`Name`; lines `quantity name (SET) collector`; Arena lists the companion both under `Companion` and in the sideboard; format is NOT included in the export; Alchemy rebalanced cards carry an `A-` prefix (`A-Ragavan, Nimble Pilferer`) that has no paper printing. — [Wizards support, "Importing a Deck"](https://mtgarena-support.wizards.com/hc/en-us/articles/360049857771-Importing-a-Deck) (shows bare `1 Liliana, Death Mage` lists also import); [Decklist.gg Arena doc](https://decklist.gg/import/arena)
- Arena's *import* is lenient: bare `qty name` lists without set codes are accepted (Wizards' own example). — same Wizards article
- XMage's Arena exporter output shape: `4 Accumulated Knowledge (A25) 40` with blank line between main and sideboard. — [MtgArenaDeckExporter.java](https://raw.githubusercontent.com/magefree/mage/master/Mage/src/main/java/mage/cards/decks/exporter/MtgArenaDeckExporter.java)

**5. XMage `.dck`** (not `.dsk`) — from XMage's exporter source:
```
NAME:Deck Name
AUTHOR:Author Name
4 [M11:145] Lightning Bolt
2 [2XM:123] Counterspell
SB: 1 [KLD:54] Fatal Push
LAYOUT MAIN:(2,3)…|…
```
- Line format: `%d [%s:%s] %s` = `quantity [SET:collector] name`; sideboard lines prefixed `SB:`; optional `NAME:`/`AUTHOR:` headers and optional `LAYOUT` lines. Extension `.dck`; a second variant `.dck_info` uses the same card lines with more info. — [XmageDeckExporter.java](https://raw.githubusercontent.com/magefree/mage/master/Mage/src/main/java/mage/cards/decks/exporter/XmageDeckExporter.java); [XmageInfoDeckExporter.java](https://raw.githubusercontent.com/magefree/mage/master/Mage/src/main/java/mage/cards/decks/exporter/XmageInfoDeckExporter.java)
- XMage's full importer set (useful as an implementation checklist): `.cod`, `.dck`, `.dec`, `.dek`(XML), `.txt`, MWS, O8d (Apprentice), Arena `.mtga`, JSON, mtgjson. — [importer directory listing](https://github.com/magefree/mage/tree/master/Mage/src/main/java/mage/cards/decks/importer)

**Bonus formats encountered**
- MTGGoldfish "Exact Card Versions": `4 Daydream <019d54d8-2443-734f-a6ff-7eab7cc85f80> [SOS]` (UUID in angle brackets; `<251>` for collector numbers; `<bundle>`/`<prerelease>` variant names; `(F)` foil suffix) — verified live (KQ1).
- Arena `.mtga` extension used by XMage (same text as Arena clipboard).

### Inferences
- Implementing KQ2's lenient text parser + `.dek` XML + `.cod` XML covers round-trips with all five sites and both major open-source clients (Cockatrice, XMage).
- `.dck` is low-value for a web builder (client-only tool), skip unless asked.

### Gaps
- Could not find an official MTGO/Wizards spec page for `.dek`; structure is evidenced by three real files + two independent parsers, which agree.
- The `Annotation` attribute semantics in `.dek` are undocumented; treat as opaque.

---

## Key Question 4 — What public APIs/integration surfaces exist?

### Takeaway
Only **Deckbox** has a deliberate, documented, current public API (alpha, Dec 2026). **Archidekt** has an undocumented-but-working, unauthenticated JSON API for public decks (plus JWT login for writes). **Moxfield** explicitly says its API is *not* public, though unauthenticated `api.moxfield.com/v2` read endpoints work today behind Cloudflare. **MTGGoldfish** has no API but stable, unauthenticated `deck/download` URLs. **TappedOut** has a legacy API surface that is now mostly dead/401.

### Cited Findings

**Deckbox — full public API (the model to copy)**
- REST at `https://deckbox.org/api/v1`, JSON, snake_case, `Authorization: Bearer <token>`; tokens are personal access tokens `deckbox_pat_…` made in Settings, read-only by default, optional write scope; separate connected-app tokens `deckbox_oat_…` for the MCP endpoint `https://deckbox.org/api/mcp`. Cookies don't work. — [Deckbox API, Getting started](https://deckbox.org/help/api/getting-started)
- **Rate limits**: 120 requests/minute/account (headers `RateLimit-Limit/Remaining/Reset`), max **3 concurrent requests**, `429` + `Retry-After` otherwise; writes capped at **100,000 written rows per UTC day**; `Idempotency-Key` header supported on writes (24h retention); reads time out at 10s (`503 timeout`). — [Deckbox API, Conventions](https://deckbox.org/help/api/conventions)
- **Scope gating**: card database free to any account; **collection/decks/tags require Premium** (`403 premium_required`); write scope requires ticking "It can change my collection…" (`403 insufficient_scope`); full endpoint list in [Reference](https://deckbox.org/help/api/reference), OpenAPI spec + `llms.txt` published. — same + [forum announcement, Dec 14 2026](https://deckbox.org/forum/topics/32693)
- Status: explicitly **alpha** — "will change as we learn, without a new version, so scripts written against it will break"; stable v1 promised later. — [Getting started](https://deckbox.org/help/api/getting-started)

**Archidekt — undocumented but open read API; JWT for writes**
- `GET https://archidekt.com/api/decks/v3/` — public deck search, **no auth**, query params: `orderBy` (`-updatedAt`, `name`, `createdAt`, `viewCount`, `size`, `edhBracket`), `colors` (WUBRG letters), `logicalAnd`, `deckFormat` (numeric ids), `edhBracket` (1–5), `name`, `ownerUsername`, `cards`, `commanderName`, `deckTagName`, `page`, `size`, `sizeLogic` (`GTE`/`LTE`); response `{count, next, results[]}` with cursor-style `next` URL. — verified live Dec 16 2026 (`https://archidekt.com/api/decks/v3/?orderBy=-updatedAt&page=1` returned JSON); parameters from Cockatrice's Archidekt tab [tab_archidekt.cpp](https://raw.githubusercontent.com/Cockatrice/Cockatrice/master/cockatrice/src/interface/widgets/tabs/api/archidekt/tab_archidekt.cpp) (sends `User-Agent: Cockatrice <version>`)
- `GET https://archidekt.com/api/decks/<id>/` — full public deck JSON: keys include `cards[]` (each with `quantity`, `categories[]` e.g. `["Commander"]`, `companion`, nested `card` object with `collectorNumber`, `edition.editioncode`, ids), `categories`, `owner`, `deckFormat`, `edhBracket`, `private`, `unlisted`. — verified live Dec 16 2026; parsed by [pyrchidekt](https://github.com/linkian209/pyrchidekt) (`ARCHIDEKT_API_BASE = "https://www.archidekt.com/api/"`, `decks/{id}/`)
- Writes/auth: `POST /api/rest-auth/login/` with `{username|email, password}` returns a token sent as **`Authorization: JWT <token>`** (Django REST Framework / simplejwt stack); third-party MCP server implements create/update/delete deck + collection upserts through it, and handles **`429` with `Retry-After`** (retry gate, capped at 30s). — [archidekt-mcp-server `authenticated.py`](https://github.com/dnviti/archidekt-mcp-server/blob/main/src/archidekt_commander_mcp/integrations/authenticated.py), [`http_base.py`](https://github.com/dnviti/archidekt-mcp-server/blob/main/src/archidekt_commander_mcp/integrations/http_base.py), [API reference](https://github.com/dnviti/archidekt-mcp-server/blob/main/docs/api-reference.md)
- **No official Archidekt API docs found**: `archidekt.com/docs`, `/docs/api`, `/api/docs`, `/api/schema/?format=openapi` all 404; `api.github.com/orgs/archidekt/repos` empty. The API is discoverable-only (Cockatrice, pyrchidekt, MCP servers all use it unauthenticated for reads).
- Public-only limitation: third-party backup tool notes "All deck lists being exported … must be set to public". — [archidekt-backup-gas README](https://github.com/Nitemice/archidekt-backup-gas)

**Moxfield — API officially not public, but read endpoints work**
- Official stance: "**No, our API is not public.** However, on rare occasion we will help someone use our private API if it's for a personal, non-commercial project, or something that will benefit our community (e.g., EDHREC). … send an email to support@moxfield.com". — [Moxfield FAQ, "Is there any documentation on Moxfield's API?"](https://moxfield.com/help/help-articles/faq)
- Working unauthenticated endpoints (verified Dec 16 2026):
  - `GET https://api.moxfield.com/v2/decks/all/<publicId>` → full deck JSON (`mainboard` map of `name → {quantity, boardType, finish, isFoil, isAlter, isProxy, card{…scryfall_id, set, cn, prices…}}`, `commanders`, `sideboard`, `maybeboard`, metadata).
  - `GET https://api.moxfield.com/v2/cards/search?q=…&pageSize=…` → card search with Scryfall ids, prices, Arena/MTGO ids.
- **Cloudflare in front**: plain `curl` from a server IP gets `403 Attention Required! | Cloudflare`; browser-like fetches succeed. Community tooling applies 400–500 ms delays between requests to avoid `429`. — [Naereen exporter README](https://github.com/Naereen/Exporting-your-public-Moxfield-decks-to-text-format-for-Cockatrice) ("API publique Moxfield (https://api.moxfield.com/v2)", 400–500 ms delay for HTTP 429)
- `developers.moxfield.com` does not resolve (DNS NXDOMAIN as of Dec 16 2026) — any old references to Moxfield developer docs are dead.

**MTGGoldfish — no API; stable download URLs**
- No public API or developer docs found (`mtggoldfish.com/help/api` 404). What works unauthenticated:
  - `GET /deck/download/<id>` (default text), `?output=mtggoldfish&type=tabletop|arena|online`, `?output=dek&type=online`, `?output=moxfield&type=paper`, `GET /deck/arena_download/<id>` (Arena textarea), `GET /deck/registration?id=<id>` (PDF) — all fetched with a plain browser UA, no cookies. — verified Dec 16 2026 (KQ1)
  - Deck HTML embeds the whole decklist in a hidden `deck_input[deck]` field (`qty name … sideboard …`), which is how community scrapers read decks. — [matdillen gist](https://gist.github.com/matdillen/ef37b4bc38483f63d2985cd61bbd7536)
- HTML pages sit behind Cloudflare bot checks (403/challenge to scripted fetches) but the download endpoints responded to a browser UA. Fragile — don't build on it.

**TappedOut — legacy API mostly gone**
- `GET https://tappedout.net/api/v1/` returns only `cookie`, `meets/radius`, `render_card` route listings (verified Dec 16 2026); `GET /api/v1/deck/` 404; `GET /api/collection/collection:deck/<stub>/` returns **401** (auth required) — the old collection/deck JSON endpoints still exist but need a session cookie.
- Historic API used session cookies or an API key from settings; docs (tappedout.github.io) now only describe the **tappedout.js widget**, not a deck API. — [TappedOut forum, "api access with api key" (2014)](https://tappedout.net/mtg-forum/tappedout/api-access-with-api-key/); [tappedout.github.io](https://tappedout.github.io/)
- Practical read path for TappedOut decks today: HTML export link / paste text (KQ1, KQ2).

**Deck sharing/embed surfaces (non-API)**
- Moxfield: deck URL `moxfield.com/decks/<publicId>` readable by third parties only intermittently (Cloudflare) — see KQ2.
- Archidekt: deck URL + unauthenticated JSON (above) — the most reliable free integration surface after Deckbox.
- TappedOut.js widget lets third-party sites render cards/decklists client-side. — [tappedout.github.io](https://tappedout.github.io/)

### Inferences
- For a small independent site: use **Scryfall** for card data, **Archidekt's public JSON** for importing public Archidekt decks (no key, no auth), and offer Deckbox-API-style PAT integration only if/when users ask; do not depend on Moxfield or MTGGoldfish endpoints (undocumented + Cloudflare).
- Deckbox's API design (Bearer PAT, RateLimit headers, idempotency keys, premium gating, alpha versioning) is a good template if this project later exposes its own API.

### Gaps
- Archidekt rate-limit *numbers* aren't published; only that 429 + `Retry-After` occurs (third-party code handles it).
- Moxfield's undocumented v2 API has no published terms/rate limits; observed behavior only (429s, Cloudflare).
- Whether Moxfield's private API has an OAuth flow (for write access) is unknown — FAQ implies email-based arrangement only.
- Deckbox API endpoint inventory not transcribed here beyond getting-started/conventions; see [Reference](https://deckbox.org/help/api/reference) for the full list.

---

## Key Question 5 — ToS / scraping constraints

### Takeaway
Moxfield, Archidekt, and TappedOut all prohibit automated access in their terms; Deckbox explicitly *permits* API use under published limits; MTGGoldfish claims reproduction rights over page content. So: import flows should be **user-driven** (paste/file/URL the *user* supplies) and reads should go through Deckbox's API or Archidekt's open JSON, not bulk scraping.

### Cited Findings

- **Moxfield ToS (effective July 9, 2026)**: non-commercial personal use only; "you may not … use any robot, spider or other automatic device, process or means to access the Site for any purpose, including monitoring or copying any information or material on the Site, except as expressly approved by Moxfield"; competitors need prior written consent; Moxfield reserves the right to terminate access and contact your ISP. — [moxfield.com/help/terms](https://moxfield.com/help/terms)
- **Archidekt Terms**: acceptable-use prohibits "use software or automated agents or scripts to produce multiple accounts on the Site, or to generate automated searches, requests, or queries to the Site", and harvesting user data without consent. (No general ban on reading public content stated.) — [archidekt.com/terms](https://archidekt.com/terms)
- **Deckbox Terms (last modified Dec 15, 2026)**: API is first-class — terms govern "websites, apps, API and services"; when using the API you agree not to use another person's token, not to use several accounts to get around limits, and not to keep sending requests when the API asks you to wait; Deckbox may change limits or revoke API access at any time; card data derives partly from Scryfall and publishing API output requires following WotC's Fan Content Policy. — [deckbox.org/legal](https://deckbox.org/legal)
- **TappedOut Terms of Use**: broad prohibition — you may not "monitor, gather, obtain, use, access or copy Website Content or information … by using any robot, bot, spider, crawler, spyware, malware, beacon, engine, device, software, extraction tool, or any other automatic device, utility, or manual process of any kind". — [tappedout.net/terms-of-use](https://tappedout.net/terms-of-use/)
- **MTGGoldfish**: every page footer: "All original content on this page is © 2012-2026 MTGGoldfish, Inc. and may not be used or reproduced without consent." (No separate scraping clause reached; footer is the strongest on-page claim.) — deck page HTML
- **Archidekt API reality vs terms**: despite the terms' anti-automation clause, Archidekt's JSON API is served without auth and major community tools (Cockatrice's built-in Archidekt tab, pyrchidekt, backup scripts) use it read-only with a identifying User-Agent — de-facto tolerated for reads. — [Cockatrice tab_archidekt.cpp](https://raw.githubusercontent.com/Cockatrice/Cockatrice/master/cockatrice/src/interface/widgets/tabs/api/archidekt/tab_archidekt.cpp) (sets `User-Agent: Cockatrice <version>`)
- **Moxfield reality vs terms**: Cloudflare actively blocks non-browser clients; multiple tools instruct end-users to paste exports instead of fetching URLs. — [Decklist.gg](https://decklist.gg/import/moxfield); [TableCommander](https://tablecommander.com/import-mtg-decks)

### Inferences
- Lowest-risk integration design for a new site: (1) **paste / file upload** as the primary import (user-initiated, no third-party requests at all), (2) optional **URL import** that fetches only the single public deck the user pasted, with a browser-like UA and rate limiting, and only for sites whose terms are silent or whose API is open (Archidekt yes; Moxfield — user should paste instead, which even third-party tools recommend), (3) **no bulk scraping** of any site.
- Exporting your own users' data *out* (their decks, their collection) is uncontroversial on all sites; the terms restrict automated access, not users copying their own content.

### Gaps
- Did not reach MTGGoldfish's formal ToS/terms page (404 on guessed URLs) — only the footer claim.
- No site publishes an explicit "you may import your own decks via API" permission statement except Deckbox; absence of a clause ≠ permission.
- Archidekt has no documented public API terms; the tolerance inferred from community tooling is inference, not policy.

---

## Appendix — Quick implementation checklist for the new MTG+Pokémon builder

1. **Deck text parser (one parser covers everything)**: `4 Name`, `4x Name`, `x4 Name`, `Name` (=1), `4 Name (SET) 123`, `4 Name [SET] 123`, `4 Name (SET) ABC-123`, `*F*`/`(F)` foil suffix, `SB:` prefix, `Deck/Mainboard/Sideboard/Commander/Companion/Maybeboard` headers (case-insensitive), blank-line → sideboard fallback, `#`/`//` comments, tab-separated rows, ignore type headers (`Creatures`, `Lands`, …).
2. **Deck exports**: plain text (`4 Name` + `SB:`), Arena format (`About/Name`, `Deck`, `Sideboard`, `4 Name (SET) 123`), optional `.dek` XML (structure in KQ3).
3. **Collection import/export**: CSV with `Count`/`Name` minimum plus Edition, Card Number, Foil, Condition, Language; also parse Deckbox-dialect and Moxfield-dialect CSVs (column names in KQ1/KQ2).
4. **URL import**: Archidekt `GET /api/decks/<id>/` (unauthenticated); Moxfield — ask user to paste (their own tools do the same); MTGGoldfish `/deck/download/<id>` as best-effort.
5. **Do not** bulk-scrape; identify with a real User-Agent; implement429 backoff.
