# UI Look-and-Feel Decision Spec

**Status:** decided — ready for implementation. **Date:** 2026-12-30.
**Produced by:** wayfinder map [NDA-455](https://linear.app) "Map: UI libraries & design direction for deck-builder" — all six decision tickets closed; full reasoning lives in their resolution comments.
**Consumer:** a later build session that applies this spec to the site. This document decides; it does not implement.

---

## 1. Non-negotiable constraints

Every change made under this spec must hold all of these (agreed at charting, reaffirmed per ticket):

1. Tailwind 4 + shadcn/ui tokens only — colors as CSS variables in `app/globals.css`; **no hardcoded hex or raw color utilities** in components.
2. WCAG AA contrast preserved: `--ring` full-strength ≥ 3:1, `--control-border` ≥ 3:1, `--success`/`--destructive` AA for body text. `tests/contrast.test.ts` must pass after every token change.
3. Works in both light and dark mode (`next-themes`).
4. Font stays **Geist + Geist Mono**.
5. React 19 / Next 16 compatible; actively maintained dependencies.
6. Before installing any third-party library: load its installed skill, then read `context/library-docs.md` (repo rule).

## 2. Design direction — "Binder + Deck Lab" hybrid

Chosen in [NDA-459](https://linear.app) over pure Binder, pure Deck Lab, and Arena.

**Feel:** warm "card stock" surfaces that recede so card art carries the color, combined with a dense instrument treatment for all data — the site reads as a bench tool for cards, not a generic shadcn app and not a game client.

### Token changes (`app/globals.css`)

| Token | Change |
|---|---|
| Neutral ramp (`--background`, `--muted`, `--border`, `--card`, `--foreground`…) | Low-chroma **warm** tint: chroma ≈ 0.005–0.01, hue ≈ 80–95 (light: paper, e.g. `oklch(0.99 0.005 90)`; dark: warm charcoal ≈ `oklch(0.17 0.01 80)`). Same lightness steps as Nova so AA carries over — re-run contrast tests regardless. |
| `--radius` | `0.625rem` → **`0.5rem`** site-wide. |
| `--primary` | **Stays achromatic** (Nova black/white buttons). No chromatic accent. |
| `--chart-1..5` | Card-frame-inspired **tints** for the analysis viz — the only new hue in the system. |
| `--ring`, `--control-border`, `--success`, `--destructive` | **Untouched.** |

### Typography split (strict)

- **Geist Mono + `tabular-nums`** for: numerals, labels, section headers, readouts, nav links, buttons (they are labels).
- **Geist sans** for: card rules/oracle/attack text, blurbs, body copy — mono never touches prose (documented failure mode of the Deck Lab direction).

### Motion philosophy

- **Showcase surfaces expressive:** home hero, gallery/community deck covers, entrances — real Motion choreography.
- **App routes restrained:** hover/press states, list transitions (`@formkit/auto-animate`), number rolls (`@number-flow/react`). **No scroll effects on app routes.**
- All motion respects `prefers-reduced-motion`.

### Ruled out

- **Arena** (chromatic `--primary`, tinted game-client dark) — not chosen; accent question moot.
- Any font swap; any shadcn replacement.

## 3. Libraries (decided in [NDA-460](https://linear.app))

### Install (4)

| Library | Role | Primary use sites |
|---|---|---|
| **shadcn Charts** (over Recharts 3) | chart layer | mana curve rebuilt as a real chart with `--chart-*` tints; future viz |
| **Motion v15** (`motion/react-client` for RSC) | animation layer | hero/cover choreography, entrances; restrained states on app routes |
| **@formkit/auto-animate** | list transitions | deck-list add/remove in builder |
| **@number-flow/react** | rolling numbers | price cells, deck counts/stats |

### Approved, deferred

- **sonner** — install only at the first genuine new toast need. **No migration** of existing `role="status"`/`role="alert"` inline feedback; that pattern stays.

### Not approved for this effort

- Landing registries (**Magic UI, react-bits, animata, Aceternity**) — the expressive moment is built from **card art + Motion only**. If ever revisited: one component at a time, re-tokenized, contrast-audited.
- **Rejected:** daisyUI, HeroUI (own theme systems), Tremor, Nivo (dormant), ECharts (heavy canvas), Origin-UI/coss line (legacy) — causes in `docs/research/ui-library-landscape-2026.md`.

### Deferred with triggers (no install)

- **visx** — only if shadcn Charts cannot express a bespoke mark.
- **GSAP** — only for complex sequenced landing storytelling beyond Motion.
- **Lenis** — only if the landing explicitly wants inertia scrolling.

## 4. Per-surface treatment

Derived from the direction; specifics below were settled in NDA-459/NDA-460/NDA-462 or follow directly from them.

- **Home (`/`)** — the one loud moment: **card-art hero** (collage/mosaic of real cards, Motion choreography). Feature grid differentiated (not three identical muted columns). Text hierarchy kept quiet around the hero.
- **Header/nav** — primary **Build** treatment (main CTA), fix mobile wrap, breadcrumbs on detail routes; presentation only, routing unchanged.
- **Catalog (`/cards`)** — card art remains the identity; filter controls get the instrument treatment (mono labels, `Button` primitives instead of raw inputs where applicable), tighter radius follows `--radius`.
- **Card detail** — art-forward (larger framed image, Binder), data in instrument styling (mono tabular prices, rules boxes keep sans prose). Functional gaps (add-to-deck, mana symbol images) are **not** part of this spec.
- **Deck builder** — viewport-height **two-pane layout** with independent pane scroll (bench-tool feel); deck list rows get auto-animate transitions and number-flow prices; restrained motion; analysis block gets instrument readouts.
- **Deck view** — sectioned: **Analysis / Cards / Actions** as tabs or anchored sections instead of one long scroll; curve via shadcn Charts.
- **Analysis panel** — mana curve rebuilt on **shadcn Charts** with `--chart-*` tints (axes, structure, tooltips); balance/odds stay as styled CSS readouts, tinted + instrument-treated, not charted; upgrade mono/sans split (headers mono, explanations sans).
- **Gallery** — **deck cover imagery** (sampled-card mosaic or key-card strip) per deck; existing filters keep.
- **Community** — deck covers **+ author/date displayed** (existing fields, display-only; no content-model work).

## 5. Structural fixes in the adoption plan ([NDA-462](https://linear.app))

1. **Step zero:** consolidate ~10 hand-rolled CTA/control class strings into the `Button` primitive before any new component lands.
2. Nav presentation (above).
3. Deck view sectioning (above).
4. Directory display: covers + author/date (above).
5. Builder viewport-height panes (above).

## 6. Adoption order

0. **Button/control consolidation** (drift-precondition).
1. **Tokens + shared shell:** warm re-tint, `--radius` 0.5rem, chart tints, contrast-test green; nav Build emphasis + breadcrumbs + mobile wrap.
2. **Deck builder + analysis:** pane layout, shadcn Charts curve, auto-animate, number-flow, instrument readouts.
3. **Deck view:** sectioning + Charts.
4. **Catalog + card detail:** instrument controls, art-forward detail.
5. **Gallery + community:** deck covers, author/date.
6. **Home hero + feature grid** (landing second, per standing preference — the audit may veto and reorder, never expand).

Each step lands with its own tests (see §7). The build session may split steps across PRs; it may not reorder without recording why on the map.

## 7. Verification gates

- `tests/contrast.test.ts` passes after every token edit (warm tints are the risk).
- axe passes on the 9 audited routes; new UI meets the same floor.
- Chart tints verified AA **in both modes** before shipping.
- Motion honors `prefers-reduced-motion`.
- Library install protocol: skill first, then `context/library-docs.md`.
- Update `context/progress-tracker.md` and `context/ui-registry.md` as the repo rules require.

## 8. Out of scope (for this spec and the effort that applies it)

- Replacing shadcn/ui with another component system.
- Server-GET card search → client-side search conversion (future engineering effort; ruled out in NDA-462).
- Functional changes (add-to-deck CTA, mana symbol images, price history, content-model/dedup work).
- Applying the spec — that is the separate build effort.

## 9. Sources

- Map: NDA-455 — decisions NDA-456 (audit), NDA-457/NDA-458 (research), NDA-459 (direction), NDA-460 (libraries), NDA-462 (structural); assembly NDA-461.
- Research branches (pushed, never merged): `research/ui-library-landscape` → `docs/research/ui-library-landscape-2026.md`; `research/design-directions` → `docs/research/design-directions.md`.
- References: Scryfall, Archidekt, Moxfield, PCPartPicker, Limitless, MTG Arena, Pokémon TCG Live (availability verified at research time).
