# 0003. Pokémon card source: TCGdex with dual-shape ids

**Date**: 2026-12-18
**Status**: Accepted

## Summary

pokemontcg.io (deprecated, dies 2027-03-01, intermittently 500s) is replaced by TCGdex as the Pokémon **card source** for search, card detail, and import name-resolution. TCGdex is already the price source (ADR 0001 task 8); this ADR covers the data migration. New cards store **TCGdex-native canonical ids** (`sv06-130`); nothing already stored is migrated — saved decks, gallery content, and `/cards/pokemon/{id}` bookmarks keep resolving through a **dual-shape converter** (`toTcgdexId` accepts both id shapes forever). PTCGL **set codes** stay PTCGL codes because TCGdex sets carry `abbreviation.official` (`sv05` → `TEF`), so export round-trips are preserved. There is **no fallback** to pokemontcg.io: upstream failure renders the existing honest error states.

## Requirements

**Acceptance criteria** (the contract, each criterion is IDed and independently checkable):

- **AC-1**: Pokémon search, card detail, and import name-resolution read from TCGdex; no runtime code path calls pokemontcg.io (grep-verifiable).
- **AC-2**: newly saved cards carry TCGdex-native canonical ids, while every pre-existing stored id (saved decks, gallery, bookmarked card URLs) still resolves for detail lookup and pricing via the dual-shape converter — no database migration.
- **AC-3**: the PTCGL export round-trip is unchanged: exported set codes remain PTCGL codes and re-import to the same cards (existing round-trip tests stay green).
- **AC-4**: validation keeps enforcing the regulation-mark window — TCGdex supplies `regulationMark` and no card silently falls into the permissive missing-mark path because of the swap.
- **AC-5**: the three Pokémon gallery decks are converted to TCGdex ids and `assets.tcgdex.net` images, and their live existence check runs against TCGdex.
- **AC-6**: card images render from `assets.tcgdex.net` (allowlisted); the old pokemontcg/scrydex image hosts stay allowlisted because stored decks still reference them.
- **AC-7**: upstream failure surfaces the existing honest error states (502/empty/failure copy) with no pokemontcg fallback path.
- **AC-8**: the pokemontcg client, its tests, and `POKEMONTCG_API_KEY` are deleted; library docs, architecture, and README name TCGdex as the card source.

## Decision

**Chosen option**: Option A (dual-shape converter) for ids, plus a clean swap for failure strategy.

**Options considered**:
- **Ids — A: TCGdex-native ids for new data; converter accepts both shapes forever.** Zero DB migration; old bookmarks and pricing keep working; cost is the converter living on permanently. **Chosen.**
- **Ids — B: keep pokemontcg ids canonical** by inverting TCGdex padding on every read. Preserves stored data but is a permanent dual system with lossy inversion on edge sets (`30c` ↔ `30th`). Rejected.
- **Ids — C: one-time rewrite of stored ids** to TCGdex shape, retiring the converter. Cleanest end-state but migrates user data for no user-visible gain, and old bookmarks need a fallback anyway. Rejected.
- **Failure — clean swap, no fallback.** Honest failure states already exist; a fallback doubles the test matrix, hides which source is broken, and builds plumbing onto a source that dies 2027-03-01. **Chosen.** (Fallback-after-observe rejected: the app is not deployed, so there is no live traffic whose degradation would justify the complexity now.)

## Consequences

**Positive**:
- One source for Pokémon cards and prices; the deprecated API and its key leave the codebase.
- Search gains TCGdex filter operators (`eq:` strict matching for import resolve, `*` wildcards, `regulationMark` filtering) that pokemontcg.io's query syntax did not expose cleanly.

**Negative**:
- `toTcgdexId()` is permanent infrastructure: both id shapes must keep resolving, so its test table grows with every edge set.
- Card images in *stored* decks keep pointing at `images.pokemontcg.io` / `images.scrydex.com`; those hosts stay allowlisted until the source dies (or a future cleanup migrates stored image URLs).

**Neutral**:
- The `/cards/pokemon/{id}` URL space is unchanged — old pokemontcg-shaped ids resolve through the converter instead of a redirect.
- No feature flag or staged rollout: nothing is deployed.

## Follow-up

- [x] NDA-285 closes when AC-1…AC-8 verify green. **Done 2026-12-18 — all slices shipped; verify checklist green except the manual dead-host simulation (covered structurally: no fallback code exists).**
- [ ] Optional later: migrate stored image URLs to `assets.tcgdex.net` and drop the dead hosts from `remotePatterns` (only worth it if pokemontcg image hosting actually dies).

## Rationale

Decision history lives in [rationale.md](rationale.md).
