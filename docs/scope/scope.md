# Scope

## At a glance

| Feature | Status |
|---|---|
| Prebuilt gallery and deck pricing | in-progress |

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
