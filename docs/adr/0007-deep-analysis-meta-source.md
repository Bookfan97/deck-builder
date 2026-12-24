# 0007. Deep analysis meta source: a dated snapshot in the repo

**Date**: 2026-12-24
**Status**: Accepted

## Summary

Pro deep analysis (NDA-308) compares a deck against top meta archetypes. The meta data source is a **curated, dated snapshot checked into `content/meta/`** — typed files, same shape as the ADR 0001 gallery — captured from public metagame aggregators (share percentages and representative top lists from yestcg.com's trailing 7-day window, 2026-12-24). No live API, no key, no account, no schema change. The UI shows the snapshot date and source next to every comparison, so staleness is visible rather than implied.

## Decision

**Chosen option**: Option A — checked-in dated snapshot.

- **A: Checked-in dated snapshot (`content/meta/`).** Zero-account, zero-key, zero-rate-limit, testable offline with fixture data, and it follows the repo's established pattern of typed content proven in CI (ADR 0001 gallery). The snapshot carries `asOf` + `source` and renders both, so a stale comparison is always labelled. **Chosen.**
- **B: Live metagame API.** Rejected: no keyless source exists. Scryfall exposes **no decks endpoint** (`GET https://api.scryfall.com/decks` → 404, verified in-sandbox) and no metagame collections — it is a card database, not a tournament site. TCGdex is card data only (ADR 0003). TopDeck.gg runs a free REST API but every request needs an **API key from an account** (topdeck.gg/docs/tournaments-v2: "Every request must include your API key"), and Limitless has no endpoint at all — community tooling scrapes it (research_notes/Deck import export and site integrations/pokemon_import_export.md). The ticket forbids choosing a source that needs an account signup the maintainer can't do, so a paid/keyed live source would have been a needs-human; the snapshot avoids the trade entirely.
- **C: Scrape aggregators at runtime.** Rejected: brittle, rate-limit hostile, and against the conservative terms posture (strategy §5).

**Consequences**: the snapshot goes stale between manual refreshes; that is bounded and visible (dated line in the UI) rather than hidden. Refresh = edit `content/meta/*.ts` with a fresh capture. MTG Pioneer/Modern have no snapshot yet — the panel shows an honest empty state instead of comparing against Standard by mistake. If a keyless live source appears later, only `content/meta/` + `findMetaArchetypes` need to change; `compareToMeta` takes the archetypes as a parameter.

**Not covered here**: the free/Pro gate itself is ADR 0004's (`isPro`, fail-closed); this ADR only records the data-source choice NDA-308 delegated.

## Verification status

Snapshot structure and comparison logic unit-tested against fixtures (vitest); live-source alternatives probed in-sandbox (Scryfall 404 documented above). No live fetch exists to prove — the app never calls a meta API.
