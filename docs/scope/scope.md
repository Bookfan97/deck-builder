# Scope

## At a glance

| Feature | Status |
|---|---|
| Prebuilt gallery and deck pricing | in-progress |
| Community deck publishing | in-progress |

## Prebuilt gallery and deck pricing · in-progress

**Intent**: a public gallery of six curated Standard decks with a copy to builder handoff, plus live daily pricing (deck total and per card) on the deck view and gallery cards, honest when incomplete. Decided in [0001](../adr/0001-gallery-and-deck-pricing/index.md); source of truth for tasks is that ADR's Build plan.

**Code**: `content/gallery/`, `components/gallery-index.tsx`, `app/decks/gallery/`, `app/decks/new/page.tsx` (prefill), `lib/pricing/`, `app/decks/[id]/page.tsx` (price column), header nav in `app/layout.tsx`.

**Done when**: acceptance criteria AC-1 through AC-11 of ADR 0001 hold in production and `/check verify` passes.

- [x] Design it (ADR): [0001](../adr/0001-gallery-and-deck-pricing/index.md)
- [ ] Build it: /develop prebuilt gallery and deck pricing
  - [ ] Gallery surface: content model, CI legality gate, Showcase route, header nav, home link, game filter — covers AC-1, AC-2, AC-4, AC-9, AC-10 — **route/nav/filter/gate all built; waits on the 3 Pokémon decks (ADR task 1 partial)**
  - [x] Copy flow: gallery slug prefill into the builder — covers AC-3
  - [x] Pricing: `lib/pricing`, deck view totals and partial rendering, gallery totals, disclosure placement — covers AC-5, AC-6, AC-7, AC-11
  - [x] Resilience: source failure degradation plus Playwright coverage of gallery to copy to prefilled builder — covers AC-8
- [x] Verify it: /check verify prebuilt gallery and deck pricing
- [x] Test it: /test prebuilt gallery and deck pricing

## Community deck publishing · in-progress

**Intent**: signed-in users publish their saved decks to a public, filtered directory at `/decks/community` where anyone can browse and copy; only validation-passing decks can post, and moderation is author controls only (charting map NDA-330). Decided in [0002](../adr/0002-community-deck-publishing/index.md); source of truth for tasks is that ADR's Build plan.

**Done when**: acceptance criteria AC-1 through AC-8 of ADR 0002 hold in production and `/check verify` passes.

- [x] Design it (ADR): [0002](../adr/0002-community-deck-publishing/index.md)
- [x] Build it: /develop community deck publishing
  - [x] Data model and mutations: `published_at` migration, publish/unpublish/delete actions with the transactional auto unpublish — covers AC-4, AC-5, AC-6
  - [x] Deck view publish controls: publish states, sign-in prompt, delete — covers AC-3, AC-4, AC-5
  - [x] Directory: `/decks/community` query, cards, filters, copy flow, nav, metadata — covers AC-1, AC-2, AC-7, AC-8
- [ ] Verify it: /check verify community deck publishing
- [ ] Test it: /test community deck publishing
