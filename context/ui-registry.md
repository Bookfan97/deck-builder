# UI Registry

Living document. Updated after every component is built. Read before building any new component — match existing patterns before inventing new ones.

---

## How to Use

1. Check if a similar component already exists here
2. If yes — match its exact classes
3. If no — build it, then add it here

---

## Components

### Page metadata (DEF-6777)

The root layout supplies self-referencing canonicals through the shared site origin. Card and deck metadata inherit the canonical. This change introduces no visible UI components.

### Card result tile (inline in `app/cards/page.tsx`)

- Link-wrapped tile: `rounded-lg border p-2 hover:bg-muted`
- Image box: `relative aspect-[5/7] w-full overflow-hidden rounded` + `next/image` `fill` + `object-contain`
- Name: `mt-2 truncate text-sm font-medium`; subtitle: `truncate text-xs text-muted-foreground`
- Reuse these exact classes for any card grid (deck builder search results too)

### Deck builder (client: `components/deck-builder.tsx`, page: `/decks/new`)

- Two-pane grid: `grid grid-cols-1 gap-6 lg:grid-cols-2` (stacked on mobile)
- Search result row (`ResultRow`): `flex w-full items-center gap-3 rounded-md border p-2 text-left hover:bg-muted`, thumbnail `w-10`, `+` glyph via `ml-auto text-lg`. Two render modes (NDA-392): in the search **listbox** it is presentational (the parent `role="option"` owns click/focus/name — nested interactive inside an option is invalid); in synergy suggestions it renders as a button with `aria-label="Add <card> to deck"`. Active/highlighted row adds `bg-muted` and promotes subtitle + `+` to `text-foreground` (muted pair measures 4.34:1 on `bg-muted`)
- Builder search is an **ARIA combobox** (NDA-392): input `role="combobox"` (overrides implicit searchbox), `aria-expanded` / `aria-controls="card-search-listbox"` / `aria-activedescendant` / `aria-autocomplete="list"`; results in `role="listbox"` (`aria-label="Card search results"`) > `role="option"` `id="card-option-<i>"` with accessible name from visible content + clipped `add to deck` hint (no aria-label — Label in Name); arrows wrap, Enter commits highlight-or-first, Escape clears the query; `activeIndex` resets only in handlers (never an effect)
- One persistent `role="status"` region cycles `Searching…` → `N cards found.` → `No cards found.` (errors keep `role="alert"` via `ErrorState`)
- Deck pane: `rounded-lg border` card with `border-b px-4 py-3` header (`aria-live` count) and `divide-y` list
- Deck row controls: `rounded border px-3 py-1.5 text-sm hover:bg-muted active:translate-y-px` for −/+
- Debounced search (300ms) with AbortController; state resets happen in the change handler, never in the effect (react-hooks/set-state-in-effect)

### Deck analysis block (inside deck pane, `lib/analysis/`)

- Rendered between the validation issues and the card list, `space-y-3 border-b px-4 py-3`
- Section heading: `text-xs font-medium text-muted-foreground` ("Mana curve" / "Balance") — h3 on both the deck view and the builder, each under an h2 (NDA-390)
- Curve: `flex h-20 items-end gap-1` columns, bar `w-full rounded-t-sm bg-primary` with % height, counts `text-xs tabular-nums`
- Balance rows: `flex items-center gap-2 text-xs`, label `w-24 shrink-0 truncate`, track `h-2 flex-1 overflow-hidden rounded-full bg-muted`, fill `bg-muted-foreground`, count `w-6 shrink-0 text-right tabular-nums`

### Synergy suggestions (in `components/deck-builder.tsx`, logic in `lib/suggestions/`)

- Trigger: `Suggest synergy cards` button, MTG only, shown when the deck is non-empty; `border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50`
- Zero-keyword click is never a silent no-op (NDA-391): renders a `role="status"` `text-sm text-muted-foreground` notice ("No card text to search on…"), cleared on the next real run
- Section heading: `text-sm font-medium text-muted-foreground` ("Synergy suggestions"); rows reuse `ResultRow`
- Keywords come from deck oracle text + type line (top 3, whole-word, allowlisted — `buildSuggestQuery` re-filters server-side); suggest mode on `/api/cards` forces `game=mtg`
- Cards already in the deck are filtered out at render

### Global a11y floor (NDA-390, root `app/layout.tsx` + tokens)

- Skip link: first element inside the provider, `sr-only focus:not-sr-only focus:absolute … focus:bg-background`, `href="#main"`; `<main id="main" tabIndex={-1}>` takes focus on Enter
- Theme toggle (`components/theme-toggle.tsx`): `aria-label={\`Toggle theme: <visible label>\`}` — the suffix must equal the visible text (SC 2.5.3 Label in Name); callers target the stable `"Toggle theme"` substring
- QR toggle (`components/share-buttons.tsx`): disclosure button carries `aria-expanded={Boolean(qr)}`
- Contrast guard: `tests/contrast.test.ts` computes WCAG ratios from the oklch tokens (ring ≥3:1, control-border ≥3:1, tile ≥4.5:1, both themes) plus a source-level pin on the tile's class pair

### Site search (header, `components/site-search.tsx`, NDA-392)

- Scope select `#site-search-scope` (`aria-label="Search scope"`, options Cards/Decks/Community) + input `#site-search-input` (`aria-label="Site search"`, `text-base sm:text-sm`) + sr-only submit, wrapped in `role="search"`; sits in the header cluster before the auth slot
- `/` hotkey focuses it from any route (guarded: never hijacks keys typed inside input/textarea/select/contenteditable; `preventDefault` + `focus()` + `select()`)
- Enter routes by scope: `/cards?q=` (catalog defaults `game=mtg`), `/decks?q=`, `/decks/community?q=`; each directory page carries its own GET search form (`name="q"`, `text-base sm:text-sm`) and threads `q` through list + count + filter/pagination hrefs via `nameLike` (LIKE-escaped) — see also the community `communityHref` single URL builder

### Card detail (`app/cards/[game]/[id]/page.tsx`, NDA-394)

- **Format badges** row directly under the `h1`: `mt-2 flex flex-wrap gap-2 text-xs`, each chip `rounded border px-1.5 py-0.5` colored `text-success` (legal) / `text-destructive` (illegal) — glyph `✓`/`✗` wrapped `aria-hidden` + `sr-only` "legal"/"not legal" (registry glyph convention), format label before it, and when illegal the reason follows inline muted (`— This printing is not legal.` / `— Regulation mark G has rotated out of Standard.`)
- Badge data comes from `lib/validation`: `mtgFormatBadges(legalities)` (MTG_FORMATS trio, per-printing Scryfall map, anything !== `legal` = illegal) and `pokemonStandardBadge(mark)` (shared `STANDARD_REGULATION_MARKS` window with `validatePokemon`; **no captured mark → no badge** — validator stays permissive)
- Pokémon rules text: top-level `effect` box, `abilities[]` rows (`type: name — rules`), attacks as `rounded-md border p-3` rows (cost `text-xs text-muted-foreground`, name `font-medium`, damage `tabular-nums`, attack `effect` below) — fields live on `TcgdexCard` now (they were always served, just undeclared)

### Legality chip + add-time surfacing (NDA-395, `components/legality-chip.tsx`)

- Chip: `rounded border px-1.5 py-0.5 text-xs`, `text-success` `✓ Legal` / `text-destructive` `✗ n issues` — glyph wrapped `aria-hidden` (badge convention; the words carry the state), `title` lists issue messages as **supplementary only** (DeckStats renders + announces the same list on both surfaces — do not promote the title tooltip to a pattern)
- Driven by the SAME `validateDeck` DeckStats calls — no second source of truth; renders `null` for an empty deck (matches DeckStats); **no live role** (avoid double-announcing DeckStats' list)
- Mounts: builder deck-pane header (beside the `aria-live` count) and deck-view header meta column
- **Loud acceptance on add** (NDA-395): `addCard` runs the exported `cardFormatIssue` and still adds the card — building is never gated, PUBLISHING is — rendering the issue via `ErrorState` (`role="alert"`, message names rule + card + set). The alert clears on the next add, on card removal, and on game/format change (it must never describe a card that left the deck)
- Contract: `ValidationIssue` carries `cardId`/`cardName`/`detail` (MTG `set <code> → <status> in <format>`, Pokémon `regulation mark <X> outside window …`); `cardFormatIssue` in `lib/validation` is the single per-card checker both validate loops and the add path share; `copies` issues carry the grouped `cardName` only

### Filter persistence + query syntax guide (NDA-397, `components/filter-persistence.tsx`, `/cards/syntax`)

- Persistence: localStorage key `cards:filters` (`{ last, named[] }`); restore rule = **only a completely bare `/cards` visit** re-applies `last` (Clear filters keeps `game=` → never re-restores — the no-loop contract, unit-tested in `lib/filters-storage.test.ts`); `last` must still carry facet keys; facet-key catalogue lives in **`lib/facet-keys.ts`** — add new facets there FIRST so persistence never misses them
- Component: `useSyncExternalStore` hydration gate (ThemeToggle pattern — no setState-in-effect); Save name input (`w-48 … text-base sm:text-sm`) + `#saved-filter-sets` select with Apply/Remove (`rounded-md border px-3 py-1.5 text-sm hover:bg-muted`, Remove `text-destructive`); named upserts are case-sensitive exact-name
- **Form remount**: `key={JSON.stringify(params)}` on the catalog GET form — React never re-applies `defaultValue` to uncontrolled inputs after client navigation, so without it restored/applied URLs showed stale selects (NDA-397 E2E found it). Keep the key when touching the form
- Guide `/cards/syntax` (static): documents exactly what both translators emit (MTG passthrough + facet tokens incl. `-t:`/`ci>=2`; Pokémon contains-name, case-significant `set.id`, six rarity strings, duplicate `hp=gte/lte` keys), per-game URL deep-link tables, the Pokémon price impossibility (recorded NDA-396 decision), and the persistence rules; linked beside `Clear filters`. `tests/syntax-guide.test.ts` locks guide text to the token families; guide `<code>` chips need `text-foreground` (muted-on-muted is the 4.34:1 UX-10 pair)

### Legality flag in search results (NDA-398, `components/legality-flag.tsx`)

- Flag: `mt-0.5 block truncate text-xs` + `text-destructive` (`title` = full message for truncation); `promote` swaps to `text-foreground` on combobox active rows (destructive-on-muted measures 4.37:1 — same class as UX-10); renders `null` when legal (legal→null is unit-proven in `lib/validation/structured.test.ts`)
- **One rules source:** builder rows + add-time alert share `flagFor(card)` → `cardFormatIssue` (MTG = the builder's selected format, Pokémon = Standard); catalog tiles use `standardFlag(raw)` → `cardFormatIssue(…, "standard")` — no deck exists there, so Standard (site default = publish-gate format) is the labeled reference; suggestions rows share the same helper (null by construction today: `buildSuggestQuery` pins `f:standard`)
- `SearchResult.flag` is REQUIRED (`ValidationIssue | null`) — both mappers always assign it; `ScryfallCard` declares `set?: string` beside the index signature (NDA-394's `legalities?` precedent) so the MTG detail string works at the catalog seam
- Flag → add → alert are string-identical by construction (verify-proven); status words like "banned" live in `issue.detail`, the inline element shows `message` (design of record)

### Loading / empty / error states

- **Shared primitives (NDA-389)**: `components/ui/skeleton.tsx` → `Skeleton` (`animate-pulse rounded-md bg-muted`, `aria-hidden`); `components/ui/feedback.tsx` → `ErrorState` (`role="alert"`, `text-destructive text-sm`, optional `onRetry` "Try again" button + children) and `EmptyState` (`role="status"`, `text-sm text-muted-foreground`)
- Root `loading.tsx` routes: `/cards`, `/decks/new`, `/decks/gallery`, `/decks/community`, `/pro` (composed from `Skeleton`); in-page `Suspense` + `connection()` skeletons on `/collection` and `/decks`. **No** loading file under `/decks/[id]` (history/edit included): a parent segment's `loading.tsx` streams 200 for descendants and breaks their notFound 404s (ADR 0005 contract)
- Inline errors use `ErrorState` everywhere (builder search/save/suggest, import resolve, cards, collection, card detail, root error boundary, checkout/manage/collection-import alerts); flash messages stay inline `<p>` with `role={bad ? "alert" : "status"}` (dual-tone success/failure)
- Root `app/not-found.tsx` — friendly 404 with next-step links (home, build a deck, gallery, community, search cards); for `/decks/<id>` URLs the proxy serves it with a real 404 status
- Every external-API surface has an inline `text-destructive text-sm` error state (search, suggestions, save, card detail)
- Inputs use `text-base sm:text-sm` so iOS Safari doesn't zoom on focus

### Deck editing (`app/decks/[id]/edit/`, edit-token boundary)

- Save redirect carries `?edit=<editToken>`; the view page shows an **Edit deck** link only when the token matches (checked server-side) — plain share URLs stay read-only
- Edit route is `instant = false` (token + DB read are request-bound); wrong/missing token → 404
- `DeckBuilder` accepts `deckId`, `editToken`, `initialGame/Name/Deck` — Save becomes **Update**, which stays in place with a 2s "Saved ✓" state instead of redirecting
- Tokens are uuid columns (`decks.edit_token`, migration `0001`); update matches `WHERE id AND edit_token` — a wrong token updates nothing

### Affiliate surfaces (`lib/commerce/tcgplayer.ts`)

- Card detail: price + `Buy on TCGplayer` box — `mt-4 rounded-md border p-3`, CTA uses primary button classes, `target="_blank" rel="noopener noreferrer"`
- Proximity disclosure line (`AFFILIATE_DISCLOSURE_LINE`) renders **immediately under every CTA** and on the deck view — required by FTC/ASA/EU + the Impact contract; never omit it
- Deck view: one text link (`text-sm text-primary underline-offset-4 hover:underline`) to the game's TCGplayer search
- Policy page at `/affiliate-disclosure`, linked from the layout footer (`border-t px-4 py-4 text-center`)
- MTG price comes from Scryfall `prices.usd`/`usd_foil`; Pokémon has no verified price source — search link only

### Deck import (`components/import-dialog.tsx`, `lib/import/`, `app/api/resolve/route.ts`)

- Self-contained toggle ("Import a deck list") under the builder's search input; panel is `mt-3 rounded-md border p-3`
- Flow: paste → live client-side parse (format + unmatched-line review with `text-destructive` reasons) → "Find cards" POSTs `/api/resolve` (validated, concurrency 5) → review list (`✓`/`✗` rows, `max-h-64 overflow-y-auto`) → "Import N cards" commits via `toResult` + repeated `addCard`
- Unmatched/ambiguous lines are always shown before commit — never a silent partial import
- Exports (`lib/export/`): `exportMtgText` (`4 Name (SET) collector *F*`), `exportPokemonText` (PTCGL sections + Total Cards), `exportJson`; round-trip-tested against the parsers; copy buttons on `/decks/[id]` via `components/export-buttons.tsx` (`border px-3 py-1.5 text-sm hover:bg-muted`, 2s "Copied!" state)

### Community publishing (ADR 0002, `components/publish-controls.tsx`, `app/decks/community/`)

- Tile date line ends with "by <username>" when the owner has a Clerk username; never a real name or email.
- Publish row on the deck view (owner area, next to Edit): outline "Publish to community" → success `text-success` "Published ✓" + Unpublish; validation failing → `text-muted-foreground` "Fix validation to publish" (disabled semantics, no button); signed out + edit link → "Sign in to publish" (Clerk modal). Delete is a two-step armed confirm (NDA-391): idle `Delete` button arms a `role="group"` "Confirm deck deletion" strip (destructive-styled question + `Cancel` + `Confirm delete` submit); the destructive submit exists only while armed, so canceling submits nothing — native `confirm()` is gone
- `?pub=` status messages render as `role="status"` paragraphs (`text-success` / `text-destructive`), same pattern as `?claim=`
- Directory cards: Showcase shape minus blurb — name + price (`text-sm tabular-nums`, muted when "Price unavailable"), badges row including a `tabular-nums` count chip, CTA `mt-4 inline-flex w-fit rounded-md bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground` → `/decks/new?copy=<id>`
- Filters are plain Links (`aria-current="true"` on the active one, `underline underline-offset-4` active style), never buttons: they must compose with `?page=`
- Directory pagination (NDA-391): `countPublishedDecks()` supplies the true total (a first-page length silently capped at 24); nav is `aria-label="Community pages"` — `Previous` / `Page X of Y · N decks` / `Next`, filter-preserving hrefs with `page` omitted at 1, hidden on a single page; out-of-range `?page=` falls back to page 1 **and the counter reports page 1** (`fellBack` captured before the list reassignment)
- Publish UI renders only when `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` is set (env-gated dormancy, same as the claim flow)

### Gallery Showcase card + filter (`components/gallery-index.tsx`, ADR 0001)

- Index grid: `grid grid-cols-1 gap-4 sm:grid-cols-2`; card: `flex flex-col rounded-lg border p-4`
- Card header row: `flex items-baseline justify-between gap-3` — name (`text-base font-semibold`) + price estimate (`text-sm tabular-nums`, add `text-muted-foreground` when the text is "Price unavailable")
- Badges: `rounded border px-1.5 py-0.5 text-xs text-muted-foreground` chips for game/format/archetype
- Blurb: `mt-3 flex-1 text-sm text-muted-foreground`; CTA: `mt-4 inline-flex w-fit rounded-md bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground` ("Open a copy in the builder" → `/decks/new?gallery=<slug>`)
- Filter: `role="group"` button row, active = `bg-primary text-primary-foreground`, inactive = `hover:bg-muted`, always `aria-pressed`; empty state line `text-sm text-muted-foreground` with `role="status"`

### Deck view price cells (`app/decks/[id]/page.tsx` + `lib/pricing/`)

- Header total block: `flex shrink-0 flex-col items-end gap-0.5 text-right` — count/game/format line, total (`text-sm font-medium tabular-nums`, muted when "Price unavailable"), then `text-xs text-muted-foreground` "Prices as of ⟨date⟩"
- Per-card cell: `w-16 shrink-0 text-right text-sm tabular-nums`; unpriced renders muted `—` plus `sr-only` "price unavailable" (never a fabricated number)
- Totals come from `summarizeDeckPrices` (weighted by count, "(N cards unpriced)" annotation); never re-implement the partial rules inline

### Deck view share and print (`components/share-buttons.tsx`, `components/export-buttons.tsx`)
- `ShareButtons` (client): copy link, Show/Hide QR with `aria-expanded`, download share image; the QR encoder (~24 KB) is lazy-imported on first Show QR so the deck view's first-load chunk stays ~17 KB
- `ExportButtons` (client): copy text, copy JSON, and **Print** (`window.print()`, button is `print:hidden`); print CSS hides header, footer, share and action rows, and `.dark` tokens are wrapped in `@media screen` so paper always gets the light palette (`app/globals.css`, asserted by `tests/e2e/print.spec.ts` in dark mode)

### Deck stats block (`components/deck-stats.tsx`, `lib/analysis/`)

- Shared by the builder pane and the saved-deck view; expects a bordered container
- Owns validation issues (`text-destructive` list), success line (`text-success`), mana curve, and balance bars — see the pattern notes above for exact classes
- Also owns **Opening hand odds** (MTG only; `lib/analysis/odds.ts`, never gated): one `li` per copy-count tier, most copies first, `{count} copies` left and `NN.N% in 7 · NN.N% in first 10` (`tabular-nums`) right, alphabetical names below in `text-muted-foreground`; hidden for Pokémon until the prize-card variant exists (walkthrough NDA-372)
- Returns `null` for an empty deck

### Deck save controls (in `components/deck-builder.tsx`)

- Row under the deck header: `flex gap-2 border-b px-4 py-3`; name input `min-w-0 flex-1 rounded-md border px-3 py-1.5 text-sm`; Save button `shrink-0 rounded-md bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground disabled:opacity-50`
- Server action returns `{ id } | { error }` (never throws) — errors render inline as `text-destructive`

### Search form (inline in `app/cards/page.tsx`)

- Plain HTML `<form method="get" action="/cards">` — no client JS required
- Input: `flex-1 min-w-48 rounded-md border px-3 py-2 text-base sm:text-sm`
- Select/button: `rounded-md border px-2 py-2 text-sm` / `rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground`
- **MTG facet panel (NDA-393)**: fieldset inside the same form (`w-full flex flex-wrap items-end gap-3 rounded-lg border p-3`, "Filters" label `text-sm font-medium text-muted-foreground`); controls `rounded-md border px-2 py-1 text-base sm:text-sm` (iOS-zoom rule) — type select + `aria-label="Exclude type"` checkbox (negation `not=1`), color identity (`ci:multi` → `ci>=2`), set code input, rarity, USD min/max. Panel renders **MTG only**; facets-alone searches (no term required)
- **Pokémon facet panel (NDA-396)**: same wrapper, game-gated sibling — Set (`set.id`, case-significant e.g. sv06), Rarity (six LIVE-VERIFIED strings: Common/Uncommon/Rare/Rare Holo/Amazing Rare/Promo — unknown values yield zero results), HP min/max (→ duplicate `hp=gte:`/`hp=lte:` keys; TCGdex ANDs them). **No price** — 13 probed shapes fail and briefs carry no pricing (decision record: `lib/api/tcgdex-query.ts`); no type/ci/negation (MTG-only)
- **Counts (NDA-396)**: TCGdex has NO total (no header/meta; docs domain dead) → `searchCardsPaged` in `lib/api/tcgdex.ts` fetches the full filtered brief set once (worst 23,919 ≈ 2.4MB under the 1h cache), takes the exact total, paginates in-page at `POKEMON_PAGE_SIZE = 48`, hydrates ONLY the visible page, and clamps out-of-range pages to the real last page (MTG keeps Scryfall's 175-native pages + empty-on-422 — intentional asymmetry). Brief ids must be `encodeURIComponent`-ed in hydrate — some are LITERALLY percent-encoded (`exu-%3F` 404s raw)
- Count line `mb-4 text-sm text-muted-foreground`: `N cards · Page X of Y` (Y from `SCRYFALL_PAGE_SIZE` = 175, Scryfall's own pages map 1:1); `Clear filters` link when any facet active; Previous/Next via one `cardsHref` builder that must carry **every** active param including `not` (spec-review HIGH: `typeExclude` boolean must be mapped to the `not=1` string or page links drop negation)
- Facet → Scryfall syntax lives in the pure seam `lib/api/scryfall-query.ts` (`parseMtgFacets` / `buildScryfallQuery` / `hasAnyFacet`, unit-tested with negation + ranges + page params); `searchCardsPaged` in `lib/api/scryfall.ts` maps `total_cards`, treats 404 **and 422** (hand-edited page past the end) as empty; `searchCards` is a thin delegate over it

### /pro page + checkout panel (`app/pro/page.tsx`, `components/checkout-panel.tsx`)

- Page: `mx-auto max-w-3xl px-4 py-8`; `h1 mb-2 text-2xl font-semibold`; benefits `ul space-y-2 text-sm` — each `text-muted-foreground` li matches a shipped entitlement (5-deck cap, ad-free, 30-version history, deep analysis; the stale "coming later" line was removed in NDA-391)
- Status messages `text-sm` with `role="status"` (`text-success`); errors `text-destructive` with `role="alert"`
- Dormant (no Paddle env): single `text-muted-foreground text-sm` line, no checkout markup at all
- `CheckoutPanel` (client): `Button` default for monthly, `variant="outline"` for annual, disabled until Paddle.js is ready; signed-out shows Clerk `SignInButton mode="modal"` wrapping a `Button`

### Deck history (`app/decks/[id]/history/page.tsx`, ADR 0005)
- Route 404s without billing env and for anyone but the signed-in owner; lapsed owner sees a Pro prompt (`text-muted-foreground`, link to `/pro`), no versions
- Pro owner: `divide-y rounded-lg border` list, newest first, `tabular-nums` time (UTC) and card count, per-row Restore `<form>` button (`rounded-md border hover:bg-muted`); status line `role="status"` `text-success` / `text-destructive`
- Deck page shows a "Deck history" link (`underline underline-offset-4`) only to a Pro owner
- "Compare versions" header link (same underline) shows only when ≥2 versions

### Version diff (`app/decks/[id]/history/diff/page.tsx`, `lib/diff.ts`, NDA-361)
- Sub-route of history: identical gates (404 without billing env, 404 for non-owner, Pro prompt for free/lapsed via fail-closed `historyEnabledFor`); data path only after the gate
- Pure `diffVersions(from, to)` over two stored snapshots — added/removed/quantity-changed cards + name/format change, alphabetical; nothing persisted, no migration
- Two native `<select>`s (`rounded-md border px-2 py-2 text-sm`) in a plain GET `<form>` (no client JS) + Compare button (`bg-primary … text-primary-foreground`); defaults to the two most recent versions
- Change list reuses the history row shape (`divide-y rounded-lg border`); `text-success` `+N` adds, `text-destructive` `−N` removes, `from → to` for quantity changes, `text-muted-foreground text-xs` unchanged count; identical versions → `role="status"` line

### Deep analysis panel (`components/deep-analysis.tsx`, NDA-308 / ADR 0007)
- Deck view only, rendered inside the Analysis section; server component, no client JS
- Dormant without billing (nothing renders, no upsell — same as the cap/history pattern); billing on → Pro viewers get the panel, free/signed-out get `DeepAnalysisUpsell` (`text-sm text-muted-foreground` + "See Pro" `underline underline-offset-4` link)
- Panel shell: `mt-4 rounded-lg border px-4 py-3`; header row `flex items-baseline justify-between` — title (`text-sm font-medium`) + `Pro` chip (`rounded border px-1.5 py-0.5 text-xs text-muted-foreground`)
- Sections (`space-y-4`): h3 `text-xs font-medium text-muted-foreground`; meta comparison is prose + `text-xs text-muted-foreground` snapshot line (`Snapshot ⟨date⟩ · ⟨source⟩` — never show a comparison without its date); upgrade rows reuse the balance-row shape (`flex items-baseline justify-between gap-3 text-sm`, name `min-w-0 truncate`, count `shrink-0 text-xs tabular-nums text-muted-foreground`)
- Score blocks: title + `NN/100` (`text-xs tabular-nums text-muted-foreground`), check rows with `✓`/`✗` glyph (`aria-hidden`) and `text-destructive` on failed labels only; a `sr-only` line summarizes "N out of 100: X of Y checks passed"
- Free curve/balance stays in `DeckStats` and is never gated — `tests/analysis-ungated.test.ts` statically guards that

### My collection (`app/collection/`, `components/collection-import.tsx`, `lib/collection/`)
- Route 404s without billing env (ADR 0004 pattern); signed-out/free accounts see a Pro prompt (`text-sm text-muted-foreground` + `See Pro` link), never rows; page is `instant = false` + `await connection()` so the gate is decided per request, never baked into a prerender
- Pro owner: `divide-y rounded-lg border` list (`name` + `set · collector` subtitle, `×N` `tabular-nums` right), alphabetical, 500 per page with `?page=` Previous/Next plain Links; total count `text-xs tabular-nums text-muted-foreground`; empty state `role="status"`, load failure `role="alert"` `text-destructive`
- Import (`CollectionImport`, client): textarea (`rounded-md border px-3 py-1.5 font-mono text-base sm:text-sm`) → live `parseCollectionCsv` preview → unmatched lines always listed (`text-destructive`, line numbers) before the commit button (`bg-primary px-4 py-2` disabled-while-pending) → `importCollectionAction`; success `role="status"` `text-success`, errors `text-destructive` with inline `See Pro` link when `upgrade: true`
- Nav: "Collection" link in the root nav renders only when `billingConfig()` (env-gated like the publish UI)
- CSV dialects (research): Moxfield `Count/Name/Edition/Collector Number`, Archidekt `Quantity/Edition Code/Collector Number`, MTGGoldfish `Quantity/Card/Expansion`, Deckbox `Count/Name` + ignored extras; header-driven mapping (order/case irrelevant), only Name required, duplicates merge by sum (cap 999), set codes lowercased at the door

### Cap upgrade prompts

- Builder: save error line (`border-b px-4 py-2 text-sm text-destructive`) gains an inline `Link` to `/pro` ("See Pro", `underline underline-offset-4`) when the action returns `upgrade: true`
- Deck view: claim status line shows the same link for `?claim=cap`
- `ManageSubscriptionButton` (`components/manage-subscription-button.tsx`): `Button variant="outline"` on `/pro` for Pro users; error `text-destructive text-sm` with `role="alert"`

## Account navigation

`AuthButton` uses Clerk's `Show` inside `AuthButtonSlot`. Signed-out visitors see the Sign in modal trigger. Signed-in users see My decks and the account menu. Without a publishable key the slot stays hidden.

My decks uses a native link to request the current session after modal sign-in. Client navigation could reuse the redirect cached during a previous signed-out visit. Signed out with Clerk keys present renders an explanation panel ("Sign in with the button in the header…") instead of redirecting home (NDA-391); the no-keys setup hint still comes first.

### Sandbox pricing (`/pricing`)

- `PricingPlans` uses a two-button billing interval group with pressed state, a responsive three-tier card grid, and the shared `Button`, `Skeleton`, and `ErrorState` primitives.
- Pricing cards show Paddle's localized formatted totals. Subscribe uses the same price ID as the visible total.
- `/welcome` is the checkout return page. It links to the deck builder.

### Account billing (`/account`)

- The account screen displays the signed-in user’s mirrored tier and subscription status. A server form action creates a Paddle portal session and redirects to Paddle.

### Learn to play (`app/learn/`, `content/learn/`)
Server-rendered pages plus one client component, `components/lesson-quiz.tsx` (fieldset of radios, `text-success`/`text-destructive` feedback in an aria-live status, hidden in print, no storage): hub, game page (lessons, starter decks from the gallery, official links) lesson page (sections, watch-out aside, prev/next) and glossary page (`/learn/[game]/glossary`, definition list, print-friendly). Content is typed in `content/learn/{mtg,pokemon}.ts`; `generateStaticParams` lists every game and lesson. No root `loading.tsx` (soft-404 rule).

## LegalPage (`components/legal-page.tsx`)

- `LegalPage` / `LegalSection` / `LegalLink`: text-page shell (`mx-auto max-w-3xl px-4 py-8`) used by `/privacy`, `/terms`, `/refund`.
- Footer links wrap with `flex flex-wrap justify-center gap-x-4`.

### Layout cleanup (2026-12-29)
- Header: bordered bar, inner `max-w-5xl px-4` matching page content; one row at `lg`, otherwise nav then search/account. Header controls are `h-9`.
- Filter panels: `fieldset` grid with labels stacked above `h-9 w-full` controls (`app/cards/page.tsx`).
- Card rows with a title and price stack below `sm` (`components/gallery-index.tsx`).

### Audit fixes (2026-12-30)
- Hover promotion convention: any 12px meta text (`text-muted-foreground` subtitle, `text-destructive` legality flag) sitting on a row/tile with `hover:bg-muted` must carry `group-hover:text-foreground`, and the container must have `group`. Applied to `components/legality-flag.tsx` and the catalog tile (`app/cards/page.tsx`); builder rows already promoted their subtitle — the flag now matches.
- Shared `Skeleton` always pairs `animate-pulse` with `motion-reduce:animate-none` (`components/ui/skeleton.tsx`).
- `/pricing` config failures show visitor copy ("Pricing isn't available right now — check back soon."); env details go to server logs only.
- `a` is in the `--control-border` element rule (`app/globals.css`): any border-bearing link (catalog tiles, link-styled buttons) renders its boundary at ≥3:1.
- Primary CTAs use the house `hover:bg-primary/80` (or the `Button` primitive via `asChild`, as on card detail's Buy) — hand-rolled primaries without hover are a convention violation.
- Legality flag wraps; it never `truncate`s (phone-width reason text must stay readable).
- Money, dates and list plurals go through `Intl` (`lib/pricing/index.ts`) — no hand-rolled `$`/month arrays/`=== 1 ? "s"`.
- Filter link groups are `role="group"` + `aria-label`; the current filter uses `aria-current="true"` (not `"page"` — filters aren't pages).
- Empty/error copy always names a next step, and instructions inside it carry the affordance (e.g. `EmptyState` children can hold a `<Link>`)
- `ErrorState` takes `announcement` (`alert` default, `status` for static notices); forms validate with `required` on the input, never by `disabled`-ing an sr-only submit
- Header nav current-route cue lives in `components/nav-links.tsx` (exact-match `aria-current="page"` + rest underline)
- A `loading.tsx` may never sit above a `notFound()`-bearing route (AGENTS.md): use in-page `Suspense` + `connection()` — `/cards`' results stream behind `ResultsSkeleton`; `tests/e2e/notfound.spec.ts` guards card-detail 404s
- Personal deck list caps at `DECK_LIST_LIMIT` (50) with a "most recent" note (`lib/decks.ts`).

### Buttons (`components/ui/button.tsx`)
- Every button and button-styled link uses `<Button>` or `buttonVariants()`; no hand-rolled control classes. Primary = default variant, secondary = `outline` (border is `--control-border`).

### Breadcrumbs (`components/breadcrumbs.tsx`)
- Ancestors only (the h1 names the current page), mono, muted. Used on deck view, edit, history, diff and card detail; Learn pages keep their own inline trail.

### Header (`app/layout.tsx`, `components/nav-links.tsx`)
- Build is a `sm` primary button inside the Main nav. Phones stack logo, nav, search in DOM order.

### Builder layout and card preview (`deck-builder.tsx`, `deck-pane.tsx`, `card-preview.tsx`, `curve-chart.tsx`)
- `lg`: two panes at viewport height, each scrolling alone. Below `lg`: sticky "View deck" bar opening a Radix Dialog bottom sheet.
- "Legal only" is on by default: Magic filters in the search query (`/api/cards?legal=`), Pokémon with `cardFormatIssue`.
- `CardThumb`: pointer-only hover preview; `interactive` adds a tap/keyboard Enlarge button (deck rows). Never nest a button in a listbox option.
- Mana curve is a shadcn chart (`--chart-1`) with an sr-only value list; rolling numbers are `aria-hidden` next to readable text.

### Deck view sections (`app/decks/[id]/page.tsx`)
- Anchored sections, not tabs, so everything stays in the server HTML: `#analysis`, `#cards`, `#actions`, each labelled by a mono `text-sm` h2; `scroll-mt-14` clears the nav.
- Section nav: `sticky top-0 bg-background`, ghost `Button` links in mono. Nav and Actions are `print:hidden`.
- `DeckStats` headings are h3, under the Analysis h2. Deep analysis renders inside Analysis, not after the card list.

### Form fields and card pages (`components/ui/field.ts`, `app/cards/`)
- Raw inputs and selects use `fieldClass` (`border-control-border`, `rounded-lg`, ring on focus); labels use `fieldLabelClass` (mono `text-xs` muted).
- Card detail: framed art (`rounded-xl border bg-card p-3`, 320px from `sm`, `max-w-xs` centred on phones). Mana cost, type, HP, badges and price are mono; oracle, ability and attack text stay sans.

### Deck cover strip (`components/deck-cover.tsx`, `lib/deck-cover.ts`)
- Four key cards (`grid-cols-4 gap-1.5`, `aspect-[5/7]`), `aria-hidden`; nothing renders when a deck has no usable image. Lands and Energy excluded; only known card hosts load.
- Used on gallery and community tiles (`rounded-lg border bg-card p-4`; badges and prices mono). Loading skeletons are `h-80` to match.

### Home hero and feature grid (`app/page.tsx`, `components/hero-cards.tsx`)
- Two columns from `lg`; five gallery cards fanned with a one-time spring, decorative (`aria-hidden`).
- Feature tiles: `rounded-xl border bg-card p-5`, mono h2, illustrative example hidden from AT; validation tile spans both columns.

