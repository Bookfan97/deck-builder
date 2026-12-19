# 0003 Rationale

## Context

NDA-285 asked for the pokemontcg.io → TCGdex card-source migration. Research (NDA-303, `research_notes/Pre-built decks and deck pricing/Pokemon price source.md`) had already selected TCGdex for prices (ADR 0001 task 8); this decision extends it to all card data. Probing on 2026-12-18 verified the facts the options turn on:

- TCGdex search: `name=` is a case-insensitive substring filter (laxist), `eq:` gives strict match, pagination is `pagination:page` / `pagination:itemsPerPage` (unknown params silently return `[]`).
- TCGdex sets carry `abbreviation.official` — the PTCGL set code (`sv05` → `TEF`).
- TCGdex ids are `set-localId` with a zero-padded set segment and a 3-digit localId (`sv06.5-018`); pokemontcg ids are unpadded (`sv6pt5-18`). The shapes differ only by padding rules plus two override sets (`zsv10pt5`, `30c`).
- Stored deck cards are opaque `jsonb`; the only id-shape assumptions in the codebase are the pricing converter and the card-detail URL.

## Why A over B and C

The converter already exists and is proven (32/32 gallery ids, ADR 0001 task 8). Making it **dual-shape** — always pad the localId, map only unpadded set segments — is a superset of today's behavior: pokemontcg-shaped input maps forward exactly as now, TCGdex-shaped input passes through. That single rule deletes the migration problem: no DB rewrite (C) and no read-time inversion (B). B's inversion is lossy exactly where the override sets live, and both B and C still need a converter for old bookmarks, so the "clean end-state" C promises is not actually reachable without keeping the same code. The permanent cost — one more shape in the test table — is the price of never touching user data.

## Why no fallback

A fallback path is only worth its complexity when there is live traffic to protect or a source with a future. Neither holds: the app is not deployed, and pokemontcg.io is announced-dead in 2027. The failure states (502 with copy, empty states, degraded pricing) already exist and are tested; routing failures through a second dead-end source would mask which API is broken and double the test matrix. If TCGdex reliability proves poor in production, the fallback decision reopens with data — recorded as a follow-up question, not built speculatively.

## Why not a feature flag

Flags exist to stage risk in front of users. There are no users yet (deploy blocked), so a flag would be configuration with no one to turn it.
