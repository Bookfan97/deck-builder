## Context

The site today has no prebuilt decks and no deck level pricing. Someone who does not want to build from scratch has nothing to start from, and someone looking at a deck list cannot tell what it costs. Both gaps were mapped and decided in the wayfinder map "Pre built decks and deck pricing map" (Linear NDA-322), which this ADR turns into a build spec.

Forces that shaped this: the project is a solo effort that must stay cheap to run and easy to maintain on a quiet week; the monetization map (Linear NDA-272) guarantees deck building, search, validation, analysis and sharing stay free forever, and it records that price columns on search result rows and a "buy this deck" cart are out of scope; the legal posture is conservative, so price data must respect Scryfall's terms (no paywalling or bare repackaging of their data) and every affiliate call to action must carry the standing disclosure line required by the Impact contract and by FTC, ASA and EU rules; and Pokémon card data is mid migration (pokemontcg.io is deprecated, tracked as NDA-285), which is why the Pokémon price source had to be researched before this spec could close.

If we do not decide this now, `/develop` would guess at the gallery storage format, the copy mechanism, and how stale prices may be, and any of those guesses can quietly break the free flow guarantee or the disclosure rules.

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

## Rationale


