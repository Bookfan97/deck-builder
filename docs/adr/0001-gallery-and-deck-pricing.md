# 0001. Prebuilt deck gallery and deck view pricing

**Date**: 2026-12-16
**Status**: Accepted

## Summary

We will add a public gallery page of six curated, ready to copy decks, and we will show per card prices and a deck total on the deck view. Gallery decks live as typed files in the repo, checked by the existing Standard legality rules in CI (the build fails if a deck is illegal), so nothing new runs in production to serve them. Prices are fetched live from Scryfall and TCGdex, refreshed once a day, clearly dated, and shown honestly when missing. There is no database change at all.

## Context

The site today has no prebuilt decks and no deck level pricing. Someone who does not want to build from scratch has nothing to start from, and someone looking at a deck list cannot tell what it costs. Both gaps were mapped and decided in the wayfinder map "Pre built decks and deck pricing map" (Linear NDA-322), which this ADR turns into a build spec.

Forces that shaped this: the project is a solo effort that must stay cheap to run and easy to maintain on a quiet week; the monetization map (Linear NDA-272) guarantees deck building, search, validation, analysis and sharing stay free forever, and it records that price columns on search result rows and a "buy this deck" cart are out of scope; the legal posture is conservative, so price data must respect Scryfall's terms (no paywalling or bare repackaging of their data) and every affiliate call to action must carry the standing disclosure line required by the Impact contract and by FTC, ASA and EU rules; and Pokémon card data is mid migration (pokemontcg.io is deprecated, tracked as NDA-285), which is why the Pokémon price source had to be researched before this spec could close.

If we do not decide this now, `/develop` would guess at the gallery storage format, the copy mechanism, and how stale prices may be, and any of those guesses can quietly break the free flow guarantee or the disclosure rules.

## Requirements

**User stories**:
- As a visitor who does not want to build from scratch, I want a gallery of curated legal decks so that I can start from a proven list.
- As a deck builder, I want a deck total and per card prices on the deck view so that I know what a deck costs before I buy anything.
- As a shopper, I want to see when prices were last updated so that I can trust the numbers I am acting on.

**Acceptance criteria** (the contract, each criterion is IDed and independently checkable):
- **AC-1**: `/decks/gallery` renders every curated deck as a Showcase card (name, estimated USD price, game/format/archetype badges, one paragraph blurb, "Open a copy in the builder" call to action), publicly, with page metadata, an `ItemList` JSON LD block, and a sitemap entry.
- **AC-2**: a game filter (All, Magic, Pokémon) narrows the index without a page reload and shows an explicit "no decks match" line when a filter empties the list.
- **AC-3**: "Open a copy in the builder" opens `/decks/new` with that deck's exact card list prefilled, makes no database write, and works signed out; an unknown gallery slug redirects to `/decks/gallery`.
- **AC-4**: CI runs the existing Standard validation engine over every gallery deck; any illegal deck fails the build.
- **AC-5**: the deck view shows a per card price column plus a deck total in the header area, with a visible "Prices as of ⟨date⟩" line; price data revalidates at most every 24 hours.
- **AC-6**: cards without prices render a muted "—" with an accessible "price unavailable" label, are excluded from the sum, and the total is annotated "(N cards unpriced)"; when no card is priced the total line reads "Price unavailable" and the TCGplayer links remain.
- **AC-7**: gallery cards show the same deck estimate, under the same partial rules as AC-6.
- **AC-8**: if every price source fails, the deck view and the gallery still render, prices degrade to the AC-6 zero coverage state, and no error page appears.
- **AC-9**: the header shows a home link plus Gallery, Cards and Build links on every page, usable at 320px width.
- **AC-10**: the home page links to the gallery from a discovery section.
- **AC-11**: the affiliate disclosure line renders immediately under every price/buy call to action on the deck view (unchanged compliance).

## Options considered

### Option 1: Typed gallery files in the repo, prices fetched at read time (chosen)

Gallery decks are TypeScript files under `content/gallery/`, validated by a unit test that runs the existing legality engine in CI. Prices are fetched live during server rendering and cached for 24 hours by the framework's revalidation, never stored.

**Pros**:
- Zero schema change, zero background jobs, zero admin tooling; content ships with the code it is reviewed in.
- Prices are never a stored derived value going stale; one cache window bounds staleness and the date line states it.

**Cons**:
- The deck view and gallery now wait on third parties during render (mitigated by the 24 hour cache and by AC-8 graceful degradation).
- Editing decks requires a deploy, which is fine for six curated lists but does not scale to community submissions (ruled out of scope by the map anyway).

### Option 2: Gallery decks as database rows, seeded

Store curated decks in the existing `decks` table (or a sibling) with an `isCurated` style flag, managed by seed scripts.

**Pros**: reuses the existing persistence path and share view wiring; runtime edits without deploys.

**Cons**: contradicts the charted decision (static, in repo); mixes curated content with user data and needs a flag or ownership story; seed scripts are admin tooling the solo operator does not need yet.

### Option 3: Store a price snapshot per deck card, refresh lazily

Persist prices (or totals) on rows and refresh them in the background.

**Pros**: reads never touch a third party; totals render instantly.

**Cons**: stored derived values go stale by definition and need a refresh job, a migration, and failure handling for exactly the data users make purchase decisions on; it also contradicts the confirmed data model (no price columns).

### Option 4: Status quo (no gallery, no deck pricing)

**Pros**: no new surface, no third party dependency on render.

**Cons**: does not solve either problem this effort exists for; rejected by the map's destination.

## Decision

**Chosen option**: Option 1: Typed gallery files in the repo, prices fetched at read time.

Build the gallery as static repo content served by one new public route with the Showcase layout from the approved prototype, wire a prefill handoff into the existing builder, and add a small pricing module that batches live price lookups (Scryfall for Magic, TCGdex for Pokémon) behind a 24 hour cache, rendering honest partial totals everywhere prices appear.

## Rationale

The map's forces all point the same way. Static typed files give a solo maintainer the smallest thing that can be reviewed, type checked, and legality checked in CI, and Option 2's runtime flexibility buys nothing for six curated decks while importing a data management problem. On prices, the rule "never compute and store derived values" meets a data set that updates daily and drives purchase decisions: a snapshot is a lie waiting to happen, so we fetch at read time and let the 24 hour cache plus an explicit date line make staleness bounded and visible. Option 1 also keeps price display out of any paywall, satisfying Scryfall's terms and the free flow guarantee in one move. The engineer chose a game filter despite six decks; the cost is one small client component and it is their call, recorded in AC-2.

## Feature design

**Data model sketch**:
- `GalleryDeck` (TypeScript type, lives in `content/gallery/*.ts`, **not** a database table): `slug: string` (unique across files), `name: string`, `game: "mtg" | "pokemon"`, `format: "standard"`, `archetype: string`, `blurb: string` (one paragraph), `cards: GalleryCard[]`.
- `GalleryCard`: the deck view's existing card object shape (`id`, `name`, `subtitle?`, `image?`, `count`), where `id` is the Scryfall id (Magic) or TCGdex id (Pokémon), plus `set?: string` and `collector?: string` as the Pokémon price resolution fallback. Display fields live inline, so the copy flow needs no hydration step: stored objects are handed straight to `DeckBuilder`.
- Database: **unchanged**. The `decks` table, card cache tables and migrations stay as they are; no price column exists or is added.
- Prices exist only as a runtime value: `Map<cardId, number | null>` plus the fetch timestamp, held in the framework cache for 24 hours.

**API surface** (no new HTTP API routes; both new surfaces are pages, plus one internal fetch helper):

| Endpoint | Method | Key inputs | Key outputs | Auth | Key errors |
|---|---|---|---|---|---|
| `/decks/gallery` | GET | `game?: "all" \| "mtg" \| "pokemon"` (client filter state) | static page regenerated every 24h (priced cards), ItemList JSON LD | public | zero price coverage renders AC-6 state |
| `/decks/new?gallery=slug` | GET | `gallery: string` (req for prefill) | builder with `initialGame`/`initialDeck` prefilled via existing `DeckBuilder` props | public | unknown slug → redirect `/decks/gallery` |
| `/decks/[id]` (existing) | GET | `id` | existing view + price column, header total, as-of line | public | price source failure → AC-6 degradation |
| `lib/pricing` `getDeckPrices(game, ids)` (internal, outbound) | server fetch | `game`, `ids: string[]` | `{ prices: Map<id, usd \| null>, fetchedAt: string }`, cached 24h via a function level `use cache` entry keyed on game + id set (fetch revalidation does not cover the POST batch) | n/a | any upstream error → all `null`, never throws |

**Key invariants**:
- No price is ever written to the database; the schema is untouched (confirmed data model).
- Deck total = sum over priced rows only; the total carries the "(N cards unpriced)" annotation whenever `N > 0`, and reads "Price unavailable" when `N = all`.
- Price data is never older than 24 hours at render time, and the "Prices as of" date always renders next to totals (mechanism: the `use cache` entry above, because Next's fetch cache does not cover POST requests).
- Upstream price lookups run with bounded concurrency (max 5 in flight), reusing the existing `/api/resolve` pattern.
- Every affiliate or price call to action has `AFFILIATE_DISCLOSURE_LINE` immediately beneath it.
- Every gallery deck is Standard legal for its game, enforced in CI (build fails otherwise).
- All price display stays free (never gated), satisfying Scryfall terms and the free tier guarantee.
- Currency is USD only; no toggle.
- No new environment variables or secrets: both price sources are keyless (Scryfall uses only the existing custom User-Agent; TCGdex needs no credentials).

**Security model**: all new surfaces are public read only. The copy flow writes nothing, so there is no new authorization decision: signed out visitors can browse the gallery and prefill the builder exactly as today, and saving still goes through the existing Clerk owned deck path. No PII is touched. Compliance scope: affiliate disclosure proximity (FTC 16 CFR 255.0(f), ASA CAP 2.1/2.3, EU UCPD Art. 7(2), Impact contract mandate) and Scryfall data terms (no paywall, no bare repackaging); both are honored by the invariants above.

**Critical test scenarios** (each maps to an acceptance criterion in ## Requirements):
- Happy path: gallery renders six Showcase cards, a click prefills the builder with the identical list, verifies **AC-1**, **AC-3**
- Failure case: price sources return 500/timeouts, deck view and gallery still render with "Price unavailable" and intact links, verifies **AC-8**, **AC-6**
- Auth/permission: signed out visitor prefills and builds with no database row created; unknown `?gallery=` slug lands on the gallery, not an error page, verifies **AC-3**
- Regression guard: an illegal gallery deck (banned or wrong count) fails `npm test` in CI, verifies **AC-4**
- Partial data: one Magic card without a price renders "—", total shows "(1 cards unpriced)", verifies **AC-6**, **AC-7**
- Filter: selecting a game with no matches shows the explicit empty line, verifies **AC-2**

## Build plan

Tracer Bullet slices (assumed default: no build approach is recorded in `AGENTS.md` or a scope header; end to end vertical slices chosen and noted here). No migration task exists because the confirmed data model changes no tables; the content model is the foundation task.

- [ ] 1. Create the `GalleryDeck`/`GalleryCard` types and `content/gallery/` entries (six decks: 3 Magic Standard, 3 Pokémon Standard), plus a test that resolves legality live for each unique card and runs `lib/validation/` over every entry — satisfies **AC-4** — **partial: types, the live legality test, and all 3 Magic decks are done and green; the 3 Pokémon entries are blocked on TCGdex availability (see Follow-up)**
- [x] 2. Build `/decks/gallery` rendering the Showcase layout from prototype PR #8 Variant B (no prices yet), with metadata, `ItemList` JSON LD and the sitemap entry — satisfies **AC-1**
- [x] 3. Add the header nav (home, Gallery, Cards, Build) and the home discovery section — satisfies **AC-9**, **AC-10**
- [x] 4. Add the client side game filter with the empty state line — satisfies **AC-2**
- [x] 5. Wire the prefill: `/decks/new` reads `?gallery=`, resolves the slug server side, and passes the stored card objects straight to `DeckBuilder` as `initialDeck` (no hydration fetch); unknown slug redirects — satisfies **AC-3**
- [x] 6. Build `lib/pricing/getDeckPrices` for Magic: Scryfall `POST /collections` batch (≤100 ids) behind a 24h `use cache` entry keyed on game + ids, payload carries `fetchedAt` — satisfies **AC-5** (Magic path)
- [x] 7. Integrate prices into the deck view: header total, per card column, "Prices as of" line, partial and zero coverage rendering, disclosure line placement preserved — satisfies **AC-5**, **AC-6**, **AC-11**
- [ ] 8. Add the TCGdex client and Pokémon price resolution (by id, set/collector fallback, max 5 requests in flight), then cover Pokémon decks end to end — satisfies **AC-5**, **AC-6** (Pokémon path) — **blocked: TCGdex API down (self-signed cert, tracked on NDA-303/NDA-325 follow-up)**
- [x] 9. Reuse `getDeckPrices` for gallery card totals behind 24 hour revalidation — satisfies **AC-7**
- [x] 10. Test the failure path (mocked source failure renders the degraded state) and add Playwright coverage for gallery → copy → prefilled builder — satisfies **AC-8**, **AC-3** — *failure path covered by the `lib/pricing` degrade unit tests plus the seeded zero-coverage deck render test (`00000000-0000-4000-8000-000000000001`)*

## Consequences

**Positive**:
- A new public acquisition surface (gallery) that doubles as the SEO entry the site lacked, at zero runtime infrastructure cost.
- Deck affordability, the question price display exists to answer, gets an honest answer on both the deck view and the gallery.
- Zero schema drift and no derived storage, so nothing in the data layer needs babysitting.

**Negative / tradeoffs**:
- Deck view and gallery render now depend on two third parties; cold cache renders pay upstream latency, and we accept daily granularity as the price of free data (visible via the date line).
- The game filter adds a small interactive surface for six items, a cost the engineer chose deliberately.
- Pokémon pricing inherits TCGdex quirks (known id mapping bugs it is actively fixing, no formal ToS page beyond its FAQ) and may land after Magic.
- Content edits require a deploy; the gallery is not self service.

**Neutral**:
- `app/sitemap.ts` gains one route; the existing TCGplayer text link on the deck view stays as is.
- `context/architecture.md` still says "Auth: None at launch" while Clerk is wired; doc drift for `/sync`, not this build.
- Next.js `middleware` and Clerk `createRouteMatcher` deprecation warnings surfaced during this work; separate small chore, not part of this feature.

## Follow-up

- [ ] Verify the exact TCGdex id/set-collector price endpoint shape against the research notes (`research_notes/Pre-built decks and deck pricing/Pokemon price source.md`, branch `research/pokemon-price-source`) during task 8; the broader Pokémon card source migration (pokemontcg.io → TCGdex) is tracked separately as Linear NDA-285 and is not a blocker, because pricing queries TCGdex directly.
- [ ] Wire the Impact affiliate tag into `lib/commerce/tcgplayer.ts` when the account is approved (existing `shortcut:` note in that file); affects deck view buy surfaces once live.
- [ ] Park the prototype source (`app/prototype/gallery/`, `components/prototype-switcher.tsx`) per PR #8 handling: the real gallery route supersedes it, and the losing variants must never merge.
