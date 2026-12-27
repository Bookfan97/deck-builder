# NDA-369 — PCPartPicker patterns: filters, compatibility meter, price trends

**Scope.** Our project overview says the site is "think PCPartPicker, but for TCG decks." This research walks five candidate interaction patterns that analogy implies we should evaluate, and for each records: how it works on PCPartPicker, why it serves build speed/confidence, what the deck-builder (MTG + Pokémon) equivalent would be, and a **candidate gap-list item** for later triage against a user-impact bar. The site today has a legality/validation panel, single-source deck pricing (Scryfall USD / TCGdex USD), import/export, share links, and a curated gallery — but no faceted catalog filters, no price history, and no merchant comparison (`context/project-overview.md`).

## Method & source health

- Live `pcpartpicker.com` sits behind Cloudflare bot protection: direct fetch, reader proxies, and search-engine caches all returned **403** to every automated route available in this environment; no desktop browser was attached to the session, and the websearch integration returned no results during this run.
- Observations below therefore come from **Wayback Machine captures of PCPartPicker's own HTML (2023–2025)** — first-party page content — plus corroborating press. `archive.org` was intermittently serving "Temporarily Offline" during the run; where a capture could not be obtained, the claim is marked **UNVERIFIED**.
- Primary captures used (all `web.archive.org` URLs):

| # | Page | Capture |
|---|------|---------|
| P1 | Homepage | https://web.archive.org/web/20250101013637/https://pcpartpicker.com/ |
| P2 | CPU browse/filter ("Choose A CPU") | https://web.archive.org/web/20240101014742/https://pcpartpicker.com/products/cpu/ |
| P3 | Price Trends | https://web.archive.org/web/20240101132210/https://pcpartpicker.com/trends/ |
| P4 | Builder / part list ("Choose Your Parts", empty) | https://web.archive.org/web/20240101014707/https://pcpartpicker.com/list/ |
| P5 | Build-guide detail (populated part list) | https://web.archive.org/web/20230212212403/https://pcpartpicker.com/guide/wsQzK8/entry-level-intel-gaming-build |
| P6 | Product page (Corsair CX550M) | https://web.archive.org/web/20230217031534/https://pcpartpicker.com/product/3hkwrH |
| P7 | Build Guides index | https://web.archive.org/web/20230107222242/https://pcpartpicker.com/guide/ |

- Secondary corroboration: PCWorld, "PCPartPicker website overhauled…" (2015) — https://www.pcworld.com/article/431895/pcpartpicker-website-overhauled-to-make-building-a-pc-easier-than-ever-before.html (**S1**); Lifehacker, "PCPartPicker Gets a New Look, Price Filters, and Build Guides" (2015) — https://lifehacker.com/pcpartpicker-gets-a-new-look-price-filters-and-build-1686267457 (**S2**); Wikipedia, "PCPartPicker" — https://en.wikipedia.org/wiki/PCPartPicker (**S3**).

---

## 1. Faceted filtering (product browse)

**How it works on PCPartPicker.** Each component category has a dedicated browse page ("Choose A CPU", `products/cpu/`) whose left rail is a facet sidebar and whose main pane is a live product table. Observed facets on the CPU page alone: **Merchants** (30+ retailer checkboxes — Amazon, B&H, Best Buy, Newegg, …), **Pricing Options** ("Include mail-in rebates"), **Price** range slider, **Manufacturer**, **Rating**, **Core Count** (every value as a checkbox: 1…64), **Core Clock GHz** (fine-grained value list), **TDP W**, **Series**, **Microarchitecture**, **Core Family**, each with "Show more / Show less" disclosure, plus a **Sort** control and a **"Part List Compatibility Filter"** toggle that narrows the catalog to parts compatible with the builder's current part list. The rail also carries a live running summary: `Parts N · Total $X · Estimated Wattage YW` [P2]. PCWorld corroborates: "killer filtering options… Have a specific number of CPU cores in mind? You can sort by that. Want to buy the cheapest CPU possible? You can do that too" and "You can filter parts by price now" (**S1**); Lifehacker confirms the 2015 price filter across "parts, builds, and build guides" and popularity-based default sort (**S2**).

**Why it serves build speed/confidence.** The catalog is tens of thousands of SKUs; facets turn "find a compatible part" into successive small decisions against attributes the buyer already knows (socket → core count → budget). The compatibility toggle means every result shown is *purchasable with what I've already chosen*, so browsing never dead-ends in an incompatible pick — the filter itself carries the compatibility guarantee, instead of leaving it to a later check. The live `Total $ / Estimated Wattage` in the rail keeps budget and power in view while narrowing, so filtering doesn't decouple from the two constraints people actually shop under.

**Deck-builder equivalent.** `/cards` faceted browse: game (MTG/Pokémon), target format legality (Pioneer/Modern/Standard; Pokémon Standard), card type (creature/spirit, instant, energy…), mana/energy cost range, color/type identity, rarity, set, artist, and **price range** — with a **"Deck compatibility filter"** toggle that hides (a) cards illegal in the deck's format, (b) cards already at the deck's copies-per-card limit, (c) cards whose color/energy identity the deck can't cast. Live rail summary: `Cards matching · deck price delta · deck size 43/60`.

**Candidate gap-list item.**
> **G1 — Faceted card catalog filters with a deck-compatibility toggle:** add attribute facets + format-legality/copy-limit suppression to `/cards`, with a live "matches / price delta / deck size" rail. *(True gap: catalog today is search-only; only the community directory has filters.)* Sources: [P2], S1, S2.

---

## 2. Compatibility / wattage meter as a legality affordance

**How it works on PCPartPicker.** The builder (`/list/`, "Choose Your Parts") keeps a status strip above the part table that is present even when the list is empty: **`Compatibility: No issues or incompatibilities found. Estimated Wattage: 0W`** [P4]. Populated lists show the same strip scoped to the build — a guide's list reads `Compatibility: See notes below. Estimated Wattage: 305W`, with the detailed reasoning as per-item "notes" prose rather than one opaque verdict [P5]. A separate **Wattage Breakdown** panel itemizes `Component → Estimated Wattage → Total`, with an explicit epistemic disclaimer: *"Wattages are estimates only. Actual power draw may differ from listed values."* [P4]. The builder never blocks adding a part; incompatible combinations are surfaced as persistent, itemized notes next to the list [P5]. PCPartPicker's own homepage frames this as its core promise: "We provide part selection, pricing, and **compatibility guidance**" [P1]; PCWorld: "makes sure everything is compatible before you drop big bucks on hardware" (**S1**).

**Why it serves build speed/confidence.** The meter is *ambient* — one glance answers "is my build still OK?" after every mutation, so users get correctness feedback at the moment of the mistake rather than at checkout. Splitting the verdict (`Compatibility: …`) from the quantitative rollup (`Estimated Wattage: …` + breakdown) lets the verdict stay scannable while the breakdown answers "why/where." The "estimates only" disclaimer buys trust precisely by not overclaiming — the affordance is honest about its confidence.

**Deck-builder equivalent.** We have the legality/validation panel (the *breakdown* analog). The PCPP-pattern gap is the **ambient strip**: a persistent one-line status above the deck table — `Legality: OK (Standard) · 58/60 cards · 3 issues · $127.40` — updating on every add/remove, with violations itemized per rule ("deck size: 58/60", "Bruna, the Fading Light: 5 copies (max 4)", "format: not legal in Standard") and per-card inline flags in the list, plus honest confidence copy for fuzzy rules (color identity, banned-list freshness). PCPP's "See notes below" pattern maps to expandable per-issue explanations.

**Candidate gap-list item.**
> **G2 — Ambient legality strip + itemized per-rule notes:** persist a one-line `Legality/format · deck size · issues · price` meter above the deck list, updating live, with per-rule breakdown and per-row inline flags (complements, not replaces, the existing validation panel). *(Partial: panel exists; ambient meter + itemization is the delta.)* Sources: [P4], [P5], [P1], S1.

---

## 3. Part lists vs deck lists

**How it works on PCPartPicker.** A "part list" is a slot-structured document: fixed component slots (CPU, Motherboard, Memory, …), each either `Choose a <slot>` (empty) or a chosen row with pricing columns **`Base | Promo | Shipping | Tax | Price | Where`** and a `Buy` link [P4], [P5]. The list is a first-class shareable object: **Copy / Permalink / Markup** exports in PCPP, Reddit, HTML, Plain Text and BB Code flavors, plus **History** (version snapshots) [P4]. Guides and completed builds are part lists with editorial skin: a guide exposes **"Customize This Part List"** to fork it into your own builder [P5]; completed builds get short links (`/b/<id>`) and their parts carry user reviews "from completed build" [P6]. Parametric slots are part lists that self-update: `From parametric filter: Form Factor: ATX, Micro ATX; Chipset: Intel B660…` keeps a slot inside constraints instead of pinning one SKU [P5]. Homepage: "Pick Parts. Build Your PC. **Compare and Share.**" [P1]; Wikipedia: "put together and save lists of PC components online" (**S3**).

**Why it serves build speed/confidence.** The slot skeleton tells a novice what a complete build *is* before they know parts — completeness is structural, not remembered. Shareable markup (esp. Reddit BBCode) makes review-by-community one paste away, which is where most first-time builders get confidence. Forking a trusted guide instead of starting from zero collapses the hardest step (first coherent draft) into an edit. Per-row price columns keep money visible per decision, not as a surprise total.

**Deck-builder equivalent.** Deck list = slot/grouped table (by card type or mana curve) with per-row `Qty | Card | Set/Finish | Price | Source` columns — matches our existing export/import direction (MTGO/Arena/PTCGL dialects), share links with edit tokens, and gallery copy-to-builder, all of which already exist (`context/project-overview.md`). The PCPP-shaped deltas: **markup export for Reddit/Discord deck formatting** (we export text/PTCGL/JSON, not paste-formatted markup), **list version History**, and the **fork-a-published-deck** flow beyond gallery copy (community decks → "remix" into builder).

**Candidate gap-list item.**
> **G3 — Part-list ergonomics for deck lists:** per-row price/source columns in the deck table, Reddit/Discord markup export, deck version history, and fork ("remix") of any published/community deck into the builder. *(Partial: export, share, gallery copy-to-builder exist.)* Sources: [P4], [P5], [P1], S3.

---

## 4. Price trends and merchant selection

**How it works on PCPartPicker.** Two layers:

- **Category-level trends page** (`/trends/`): "PCPartPicker Price Trends are daily generated graphs showing historical price information for several product types. Thousands of components are grouped into logical categories and combined with price data. The data is analyzed and presented as an intensity graph of price distributions with minimum, maximum, and average price trends." Categories observed: CPUs, Memory, Monitors, Power Supplies, Storage, Video Cards [P3].
- **Per-part price intelligence**: a product page shows a **multi-merchant table** — `Merchant | Base | Promo | Shipping | Tax | Availability | Total` across retailers with `Buy` buttons, used-listing counts, and freshness ("Last updated 1 hour ago") [P6]; a **Price History chart** with `60 days / 120 days / 180 days / 1 year / 2 year` range toggles (with the honest carve-out "Amazon pricing is not included in price history graphs") [P6]; and a **Price Alert** ("Send an e-mail alert if the price drops to: $… — Price alerts use your merchant selections and tax settings") [P6]. The builder's `Where` column carries merchant choice per row [P4], [P5]. PCWorld corroborates: "collates current prices from Amazon, Newegg, TigerDirect, and a handful of other sites (plus historical pricing data) to surface the best deals" (**S1**). Wikipedia: "compare prices… on different retailers" (**S3**). A first-party disclosure states compensation "does not affect what products or prices are displayed, or the order of prices listed" [P4], [P6].

**Why it serves build speed/confidence.** History converts "is this a good price *right now*?" from a research project into a glance at a sparkline — it de-risks timing decisions (buy now vs. wait) which is half the anxiety of a big purchase. Merchant comparison with tax/shipping settings makes the total honest, so confidence survives checkout. Category trend graphs let shoppers set budget expectations before picking parts. Price alerts hand the waiting game back to the tool instead of the user's memory.

**Deck-builder equivalent.** (a) **Deck price trend**: daily graph of a deck's total price and of format-staple card categories (like `/trends/` grouped categories → e.g. "Standard mana bases", "Pokémon draw engines"), min/max/avg bands from Scryfall/TCGdex historical data. (b) **Per-card merchant table**: TCGplayer market vs. Card Kingdom vs. local-store listing with condition (NM/LP) and shipping columns, plus freshness stamp. (c) **Deck price alert**: "email me when this deck drops below $X," honoring the user's seller/condition preferences. (d) Per-row `Price | Where` columns feeding the deck total. Today we show a single spot price per card with honest partials — no history, no seller choice.

**Candidate gap-list item.**
> **G4 — Price history + multi-seller pricing:** per-card price sparkline and seller comparison table (condition/shipping aware), deck-level price-trend graph, and price-drop alerts. *(True gap: single-source spot price only.)* Sources: [P3], [P6], [P4], S1, S3.

---

## 5. PCPP-style empty-state guidance

**How it works on PCPartPicker.** The empty builder is not a blank canvas — it's a **complete slot template**: every component slot renders as an inviting `Choose A CPU / Choose A Motherboard / …` CTA, while the status strip already reads `Compatibility: No issues or incompatibilities found. Estimated Wattage: 0W`, so the empty state looks like a working tool mid-task, not an error [P4]. The homepage greets with an imperative **"Start Your Build"** and frames guidance as the product: build guides exist for users "need[ing] ideas on where to get started… for a variety of use-cases and budgets" [P1], [P7], and since 2015 anyone can publish guides (**S2**, **S1**). *The zero-results-filter state ("no parts match your filters") could not be captured — archive.org was down for those URLs — so its exact copy is* **UNVERIFIED**; the pattern of guiding from emptiness is well-evidenced elsewhere.

**Why it serves build speed/confidence.** A slot template answers "what do I do first?" without documentation and makes incompleteness legible (each empty slot is its own next action). Curated starter content (guides) absorbs the cold-start problem — the hardest part of a first build is not knowing what "good" looks like. Always-green baseline status prevents the empty state from reading as "broken/invalid."

**Deck-builder equivalent.** Empty `/decks/new` should open as a **format-scoped slot template** — "Build a 60-card Standard deck: 24 lands / 36 nonlands" (MTG) or "Pokémon Standard: 6 Pokémon / 10 Energy / Trainer line" — each group a `Add cards…` CTA, with the legality strip live at baseline (`Legality: OK · 0/60`), plus guided entry points ("Start from a theme," "Import a decklist," "Pick a gallery deck") and a zero-match search state that suggests loosening format/facet filters rather than showing a bare empty list. *We have six curated gallery decks; the PCPP delta is making guidance structural (slots + strip + recovery paths) rather than content-only.*

**Candidate gap-list item.**
> **G5 — Structural empty-state guidance:** format-scoped slot template + baseline-green legality strip on new-deck creation, guided entry chips, and a recoverable zero-match search state. *(Partial: curated gallery exists; structure/recovery paths are the delta.)* Sources: [P4], [P1], [P7], S1, S2.

---

## Already exists vs. gaps — summary for triage

| # | Pattern | On PCPartPicker | Here today | Verdict |
|---|---------|-----------------|------------|---------|
| G1 | Faceted filters + compatibility toggle | Full facet rail per category + live totals [P2] | Search-only catalog; filters only on community directory | **True gap** |
| G2 | Ambient compatibility/wattage meter | Always-on strip + breakdown + per-item notes [P4], [P5] | Legality/validation panel exists (breakdown analog) | **Partial** — ambient strip/itemization delta |
| G3 | Part lists as shareable structured docs | Slots, price columns, markup exports, history, fork [P4], [P5] | Export, share links, gallery copy-to-builder | **Partial** — markup export, history, community-fork deltas |
| G4 | Price trends + merchant selection | Category trend graphs, per-part seller table, history, alerts [P3], [P6] | Single-source spot price (Scryfall/TCGdex USD) | **True gap** |
| G5 | Empty-state guidance | Slot template + green baseline + "Start Your Build" + guides [P4], [P1], [P7] | Six curated gallery decks | **Partial** — structural guidance delta |

All five items are **candidates for the gap list only** — to be triaged against the user-impact bar, not committed scope.
