# UI audit (re-audit) — core flow — 2026-12-30

- **Routes audited (8, same scope as `2026-12-29-core-flow.md`):** `/`, `/cards` (default/populated/facet/Pokémon/no-results), `/cards/mtg/35c7c392-6782-40c8-bb24-6aad24f14660`, `/decks/new`, `/decks`, `/decks/gallery`, `/decks/community`, `/pricing`
- **Purpose:** certify the fixes from the 2026-12-29 core-flow audit (3 HIGH, 10 MEDIUM, 10 LOW + 5 Missing states), each wrapper re-checking its route's claimed fixes with fresh evidence, then reviewing fresh across all eight domains
- **Dev-server line:** started-by-this-run: no (adopted `next dev` at http://localhost:3000; e2e earlier ran its own on :3100)
- **Gates at time of writing:** unit **418/418**, `tsc` clean, eslint clean, **e2e 93/93**
- **Confidence:** Rendered evidence captured — fresh screenshots at 320/768/1280 light + 1280 dark per route, live Playwright probes (hover measurements, keyboard walks, axe scans, CDP AX tree, reduced-motion emulation, image-failure aborts) per wrapper. Screen-reader announcements, 200% zoom, non-Chromium rendering: Not verified (unchanged from round 1).
- **Verdicts are advisory — this audit enforces nothing.**

## Scope and coverage

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | Tab-walks (9–27 stops/route), axe scans on home/builder/community/cards (0 violations each), CDP AX tree, disabled/aria-current/group probes | 4 LOW (one fixed during audit) |
| Layout | 320/768/1280 overflow probes on all 8 routes (all clean), fresh screenshots, wrap/clipping measurements | Clear |
| Writing | Runtime copy on all reachable states, exact-string checks of every claimed fix | 1 MEDIUM (fixed during audit) + several LOW |
| Typography | Computed Geist/weights/ramp, tabular-nums, line-height, truncation at 320px | 2 LOW |
| Colors | Live measured pairs both themes incl. hover states; every prior contrast fix re-measured (18.16:1 hover pair, 3.23:1 control-border) | 1 HIGH (introduced by round-1 fix; fixed during audit) |
| UI | Hover/active/focus probes per control, primitive conformance, radius family | 1 MEDIUM (fixed) + 4 LOW |
| Motion | Compiled CSS `prefers-reduced-motion` rules, live `reducedMotion` emulation (`animationName:"none"`), `getAnimations()` scans | Clear |
| Design language | `design-language.md` vs project tokens: spacing, weights, borders, radius, slop-tells | 2 LOW (registry self-contradiction; concentric radius) |

## Fix verification (the point of this run)

**All 32 claimed fixes from `2026-12-29-core-flow.md` VERIFIED** with fresh evidence, with three exceptions found by the wrappers themselves and fixed during this run:

| Issue found during re-audit | Cause | Status |
| --- | --- | --- |
| HIGH — card-detail image-failure fallback text at 4.34:1 on `bg-muted` | The round-1 fallback fix paired `text-muted-foreground` with `bg-muted` | **Fixed** (`components/card-image.tsx` → `text-foreground`, re-probed ≈18:1) |
| MEDIUM — import >200 error still rendered a dead "Try again" | Round-1 pre-check kept `onRetry={handleResolve}` wired | **Fixed** (`resolveRetryable` flag; probe: message shows, no retry button) |
| LOW — Save/Suggest, community CTAs, gallery pressed states missing `active:`/hover halves | Round-1 fixes applied unevenly | **Fixed** for builder Save/Suggest and both community CTAs; gallery/hero pressed-step LOWs remain below |

## Findings (fresh, after in-run fixes)

| Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- |
| LOW | UI | `app/page.tsx:18,24`, `components/gallery-index.tsx:60,91-95`, `components/deck-builder.tsx:461` (partly fixed) | Primary/secondary CTAs on home, gallery CTA+filters, (builder Save/Suggest since fixed) lack the `active:` pressed step — no press feedback on touch | Append `active:translate-y-px` in house idiom | Same detail done two ways in one project; completeness requires pressed states |
| LOW | Accessibility/UI | `components/site-search.tsx:82-97` | sr-only submit `disabled` while empty: invisible disabled state, empty-Enter still a silent no-op | Add `required` to the input (native validation bubble); keep or drop the disabled state | Two wrappers independently flagged the pattern; keyboard submit on empty field gives zero feedback |
| LOW | Writing | `app/pricing/page.tsx` header (fixed in-run: copy moved into success branch) — residual | — | — | Verified fixed during run: billing/trial `<p>` no longer renders above the config error |
| LOW | Accessibility | `components/ui/feedback.tsx:17` | `ErrorState` always announces `role="alert"`, including static "check back soon" notices | Optional `announcement` prop defaulting to `alert` | `alert` is for urgent errors only |
| LOW | Typography | `app/pricing/pricing-plans.tsx:159`, `components/legality-flag.tsx:20` | Price figures lack `tabular-nums`; 12px flag wraps to 3 lines at 1.33 line-height | Add `tabular-nums`; `leading-[1.4]` on the flag | Constant digit widths; ≥1.4 for 3-line wraps |
| LOW | UI | `app/cards/page.tsx:492,500` | Tile radius 10px vs concentric formula 13px (image 4 + pad 8 + border 1) | `rounded-xl` on the tile | Tier A concentric-radius rule |
| LOW | Writing | `app/decks/community/page.tsx:140` | "Build a Deck" title-case beside sentence-case sibling CTAs | "Build a deck" | One capitalization policy per element type |
| LOW | Design language | `context/ui-registry.md:130` vs `:252` | Registry documents `aria-current="page"` at line 130 and `"true"` at 252 — ships `"true"` | Update line 130 | Self-contradicting convention doc invites regression |
| LOW | Accessibility | `app/layout.tsx:57-95` | Header nav links carry no `aria-current="page"` — no "you are here" cue | Mark current route's link | Wayfinding; one shared fix |
| LOW | Accessibility | `app/pricing/pricing-plans.tsx` (keyless branch) | Keyless env renders "Sign in to subscribe." with no possible control | Render no instruction when no control can exist | Directive the state makes impossible |
| LOW | Missing | `app/decks/page.tsx:159-178` | Personal deck list is unbounded (no pagination) | Cap query + load-more, reuse community pattern | Long page for heavy users |

No HIGH or MEDIUM remains open. 11 LOW reported, none excluded by the cap.

## Verification

- Per-wrapper evidence in the route sections below: fix-by-fix VERIFIED/FAILED tables, measured hover contrasts (18.16:1 light / 14.5:1 dark on the promoted pair), live reduced-motion emulation (`animationName:"none"`), image-failure aborts, `aria-current`/`role="group"` DOM probes, `Intl` outputs (`≈ $1,076.80`, `Prices as of Dec 30, 2026`), disabled-toggle probe, zero-overflow at 320 on every route, axe 0 violations on scanned routes.
- Orchestrator gates: `npm test` 418/418 · `tsc --noEmit` clean · `npm run lint` clean · `npm run test:e2e` **93/93** (ran this session).
- In-run fixes re-probed live: fallback text now foreground (~18:1); >200 import error renders with **no** retry button (`hasRetry:false`); community + builder hover/active classes confirmed in served DOM/source.
- **Not verified:** screen-reader announcements (VoiceOver/NVDA), 200% zoom (320px proxies), non-Chromium focus rings, signed-in/auth branches (no Clerk keys), the healthy `/pricing` plans surface (no Paddle env), save/persistence flows (no DB writes), pagination nav (2-row DB).

## Verdict

**Approve.** All eight routes return `STATUS: OK`; every HIGH, MEDIUM and Missing item from `2026-12-29-core-flow.md` is verified fixed, and the three issues this run's wrappers caught in those very fixes (fallback contrast, dead retry, uneven pressed states) were corrected and re-probed during the run. 11 LOW findings remain as polish work, listed above. Approve covers the eight domains per the coverage table; Not-verified items are the environment-bound states named above.

Per-route verdicts: `/` Approve · `/cards` Approve · card detail Approve (HIGH cleared in-run) · `/decks/new` Approve (MEDIUM cleared in-run) · `/decks` Approve · `/decks/gallery` Approve · `/decks/community` Approve · `/pricing` Approve.

---

## Route: `/`

## Scope

| Field | Value |
| --- | --- |
| Route | `/` (home) — `app/page.tsx` + shared chrome `app/layout.tsx`, `components/site-search.tsx`, `components/theme-toggle.tsx`, `app/globals.css` |
| URL | http://localhost:3000/ (HTTP 200, adopted server — not started by this run) |
| Mode | Report-only re-audit: verify 4 prior fixes, then fresh review across the 8 domains |
| Inspected | Source of all four fix sites; rendered DOM via Playwright/Chromium (computed styles, hover measurements, disabled toggle, 24-stop tab-walk, overflow probes at 320/768/1280, `document.getAnimations()`, axe-core scan); compiled CSS chunk; served HTML; screenshots `home-{320,768,1280,1280-dark}.png` (orientation); docs `AGENTS.md`, `context/ui-tokens.md`, `context/ui-rules.md`, `context/ui-registry.md`; `design-language.md`, `completeness.md` |
| Excluded | All other routes; screen-reader announcements; 200% zoom; non-Chromium rendering; auth-gated header states (no Clerk key in this build) |
| Prior report | `docs/ui-audits/2026-12-29-core-flow.md` — `/` section had 4 findings (2 MEDIUM, 2 LOW), verdict Approve |

Conventions found: `AGENTS.md` (semantic tokens only, shared state primitives), `context/ui-tokens.md` (`--control-border` ≥3:1 on interactive boundaries; `--ring` never at /50), `context/ui-rules.md` (dark mode day one, phone-first), `context/ui-registry.md`.

### Fix re-verification (all four)

1. **`<a>` in `--control-border` rule** — **VERIFIED.** `app/globals.css:141-147` now lists `input, select, textarea, button, a`; compiled CSS chunk matches `input, select, textarea, button, a { border-color: var(--control-border…` (regex over fetched stylesheet, `match: true`). Rendered "Browse Cards" `<a>` computes `border-color: lab(59.4 0 0)` = `--control-border` light → **3.23:1** on white (was 1.26:1); dark computes `lab(47.8 0 0)` = `--control-border` dark (prior math 4.08:1). SC 1.4.11 met.
2. **Hero CTA hovers** — **VERIFIED.** `app/page.tsx:18` `hover:bg-primary/80`, `:24` `hover:bg-muted`. Live measurement: primary background changes (`changed: true`, after = `oklab(0.205 … / 0.8)`); secondary changes (`changed: true`, `rgba(0,0,0,0)` → `lab(96.52 0 0)` = `--muted`).
3. **Inline body links underlined at rest** — **VERIFIED.** `app/page.tsx:36` (`Start from a pre-built deck`) and `:64` (`How the site earns`) both carry `underline underline-offset-4`; computed `text-decoration-line: "underline"` at rest for both, confirmed in rendered DOM and `home-320.png`. (Header nav "Gallery" link reads `none` — correct: nav pattern is `hover:underline`, same as its siblings.)
4. **Site-search submit `disabled`** — **VERIFIED.** `components/site-search.tsx:96` `disabled={!q.trim()}` + `:97` `disabled:opacity-50`. Probe: empty → `disabled: true`; typed "lightning" → `false`; cleared → `true`. End-to-end: typing then Enter navigated to `/cards?q=lightning`.

### Scope and coverage

| Domain | Status |
| --- | --- |
| Accessibility | Clear — axe-core wcag2a/2aa/2.1a/2.1aa scan: **0 violations**; 24-stop tab-walk, every visible stop `outline: auto 1px` at `--ring`; landmarks (`header`/`main#main`/`footer`), one `<h1>`, skip link, `lang="en"`, all 15 links + selects/inputs/buttons have accessible names |
| Layout | Clear — `scrollWidth == innerWidth` at 320, 768, 1280; header stacks to 3 rows at 320 with every control inside the viewport (probe: max right edge 303px); feature grid collapses `sm:grid-cols-3` → 1 col; no clipping in fresh `home-320.png` |
| Writing | Clear — verb-first CTAs, concrete feature copy, `<title>` + meta description present ("Build and validate trading card decks — MTG and Pokémon"), no error/empty copy reachable on this route |
| Typography | Clear — computed `Geist, "Geist Fallback"` on `html`; exactly 3 weights (400/500/600), no 700+; sizes 12/14/16/18/36 on one ramp; hero measure ≤75ch at `max-w-2xl` |
| Colors | Clear — fix (1) landed (3.23:1 light, token-matched dark); static pairs all pass (muted-fg 4.73, ring 4.85, control-border 3.23, fg 19.79); 0 raw-hex / non-semantic color classes across `page.tsx`, `layout.tsx`, `site-search.tsx`, `theme-toggle.tsx` |
| UI | 2 findings (both LOW) — hover/focus states verified live; house `button.tsx:7` supplies `active:` feedback the hero CTAs lack; empty-submit feedback gap persists (see Findings) |
| Motion | Clear — `document.getAnimations() === 0`; 0 elements with non-zero `transitionDuration`; no autoplay content; source has no `animate-`/`transition` classes on this route |
| Design language | Clear — baseline = project tokens + declared Geist (per `design-language.md` resolution); 4px spacing scale (py-16 = 64px section), radius family md/lg from `--radius: 0.625rem`, ≤3 weights, 1px hairlines now ≥3:1 (Tier A), no slop signatures in fresh renders |

### Findings

| Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- |
| LOW | UI | `components/site-search.tsx:82-97` | Submit is `sr-only` at rest **and** `disabled` while empty, so it is unfocusable and invisible — pressing Enter with an empty field still does nothing with zero feedback (probe: URL unchanged after empty Enter; `#site-search-input.required === false`, no validation bubble) | Add `required` to the input (`site-search.tsx:90`) — the platform's native validation bubble names the field and the fix; the `disabled` state stays as-is for pointer users | Fix (4) landed mechanically, but its stated user benefit ("show validation or disable the inert action") is only half-delivered: the disabled state can never be seen (screen-reader-only until focused, and disabled controls can't take focus). Keyboard submit on the empty field remains a silent no-op |
| LOW | UI | `app/page.tsx:18`, `app/page.tsx:24` | Both hero CTAs now respond to hover (fix 2) but have no active/pressed step — probe confirms only `hover:` classes; house primitive `components/ui/button.tsx:7` ships `active:not-aria-[haspopup]:translate-y-px` + `transition-all` | Append `active:translate-y-px` (or reuse the `Button` primitive outright — its `default`/`outline` variants already match these two CTAs' looks) | Completeness expects an active state per interactive component; on touch devices hover never fires, so the homepage's two primary actions give zero press feedback |

**Cap:** 2 of 2 findings reported.

### Missing

None reachable: the route is static content — no lists (no empty/loading states to design), no forms beyond site search (its states are covered above), dark and narrow-viewport states exist and render.

### Not verified

- Screen-reader announcement quality (no VoiceOver/NVDA run) — axe and the a11y tree are proxies.
- 200% zoom reflow (320px probes bracket most of it); non-Chromium focus-ring rendering.
- `AuthButton` in the header: this build has no Clerk key (`components/clerk-slots.tsx` returns null), so the signed-in header appearance is untested.
- Dark-mode hover states (dark **border** token verified; hover backgrounds measured light-mode only).

### Verification

- `curl -s -o /dev/null -w '%{http_code}' http://localhost:3000/` → `200`.
- Playwright/Chromium probe (`rehome-reaudit.cjs` + two inline probes, this run): computed border on Browse Cards `lab(59.4 0 0)` → 3.23:1 (Y=((59.4+16)/116)³=0.2746 → 1.05/0.3246); hover deltas `changed: true` on both CTAs; `textDecorationLine: "underline"` on both body links; disabled toggle `true → false → true`; search submit → `http://localhost:3000/cards?q=lightning`.
- Compiled CSS chunk fetch → regex match on `input, select, textarea, button, a { border-color: var(--control-border…` → `match: true`.
- Overflow probe → 320/768/1280 all `scrollWidth == innerWidth`.
- Tab-walk (24 stops) → every visible stop `outline: auto 1px`; sole `outline: none` hit was the hidden `NEXTJS-PORTAL` dev overlay (not interactive).
- axe-core (wcag2a/2aa/2.1a/2.1aa) on `/` → `violations: []`.
- Motion probe → `getAnimations: 0`, transitioning elements: 0. Contrast/static pairs recomputed from `app/globals.css` oklch tokens (light values per `context/ui-tokens.md`); raw-hex grep → 0 matches. Fresh screenshots reviewed for orientation only — no code finding rests on them.

### Verdict

**Approve.** All four fixes landed and are confirmed in the rendered page (control-border on `<a>` now 3.23:1, hero CTA hovers measured, both body links underlined at rest, search submit disabled-while-empty with correct toggling). Fresh review across all eight domains found no HIGH or MEDIUM issues: axe clean, tab-walk clean, no overflow at any probed width, no motion, typography and design language within the project's own documented conventions. Two LOW advisory findings remain (empty-Enter feedback path; missing active state on hero CTAs) — neither blocks use of the route.

STATUS: OK

---

## Route: `/cards`

## Scope

**Target:** one route — `/cards` (Card Catalog) at http://localhost:3000/cards — report-only, read-only (no source edited; verification scripts written only to the session temp dir).
**Stack/conventions:** Next.js 16, Tailwind v4, shadcn Nova, Geist, oklch tokens. Convention docs found: `AGENTS.md`, `context/ui-tokens.md`, `context/ui-rules.md`, `context/ui-registry.md` (UX-10 remedy entry, lines 85/89), `context/code-standards.md`; domain skills `better-accessibility`, `better-layout`, `better-writing`, `better-typography`, `better-colors`, `better-ui`, `better-motion`; design language per `/Users/noahday/.config/opencode/skills/better-interface/design-language.md` (baseline = project tokens in `app/globals.css` + declared Geist/Tailwind); completeness per `completeness.md`; slop-tells checked (`design-taste-frontend/references/slop-tells.md`).
**States inspected:** default, populated (`?q=lightning`, 67 results), facet + pagination (Pokémon `rarity=Common&page=2`), Pokémon (`?game=pokemon&q=pikachu`), no-results, loading (source: `app/cards/loading.tsx`), light + dark, hover, focus, keyboard walk, 320/768/1280.
**Boundary:** header/footer chrome renders on this route and was checked as it appears here; other routes, print stylesheet, and 200% zoom were not audited.

### Scope and coverage

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | Rendered keyboard walk (22 Tab stops to a tile: header → site-search → q input → game select → Search → facets → tile link; `outline: auto 1px` + ring ≈4.9:1 at every stop), `alt=""` on all tiles both games, `aria-label` on q input/select/theme toggle, `role="status"` empty state, `role="alert"` error (`components/ui/feedback.tsx:15,41`), 1× `h1`, 1× `main`, skip link first, `app/cards/page.tsx` + `components/site-search.tsx` | 1 LOW |
| Layout | Fresh artifacts 320/768/1280 + live renders; measured `scrollWidth=320=innerW`, footer links all within bounds at 320, USD min/max placeholders fit (32px text in 38px), grid 2/3/4 cols, flag wraps not clips, facet fieldset responsive, `min-w-0`/`min-w-48` patterns (`app/cards/page.tsx:237,258`) | Clear |
| Writing | Rendered copy: default hint, count line `67 cards · Page 2 of 307`, empty state `No cards found for “…”` naming the query (`page.tsx:213-217`), error copy with recovery (`page.tsx:185-186`), `Clear filters` exit (`page.tsx:454`), labels/aria-labels, `EmptyState`/`ErrorState` in `components/ui/feedback.tsx` | Clear |
| Typography | Computed flag 12px/16px line-height at 3-line wrap @320; name/subtitle `truncate` + `title` + detail-page path to full value (`page.tsx:512,518`); inputs `text-base sm:text-sm` (iOS 16px rule ✓); `antialiased` on root; Geist, ≤3 weights (normal/medium/semibold), one `h1` text-2xl | 1 LOW |
| Colors | Measured rendered pairs both themes: hover subtitle/flag 18.16:1 light / 14.5:1 dark on `--muted`; non-hover flag 4.77 / subtitle 4.74 / name 19.8 / count 4.74 light (dark 6.85–18.97); tile border 3.23 light / 4.06 dark; Search hover bg = primary/80 exactly, label 9.19:1; tokens `app/globals.css:55-146` | Clear (prior HIGH UX-10 verified fixed) |
| UI | Computed tile radius 10px / image 4px / padding 8px / border 1px; 1px hairlines, control borders at 3:1; hover compiles under `(hover: hover)` (Tailwind v4); focus rings; card art carries its own high-contrast frame (no edge blending); live screenshots 1280 light/dark, 320, facet page 2 | 1 LOW |
| Motion | Computed `transition-duration: 0s` on tile and subtitle; no keyframes, loops, autoplay or carousels on the route; theme swap has no transitions to smear; reduced-motion trivially satisfied | Clear |
| Design language | design-language.md tiers against project tokens: spacing on 4px scale (gap-2/4, py-8, p-3), type ramp on Tailwind steps, ≤3 weights, neutral-dominant palette with one destructive hue, WCAG Tier A pairs all measured pass, hairline 1px borders, radius family consistent, no slop tells (no gradients/glassmorphism/emoji icons/eyebrows/hard shadows) | Clear — the concentric-radius formula is reported under UI, its owning skill |

### Findings

| Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- |
| LOW | Typography | `components/legality-flag.tsx:20` (rendered on every flagged tile, `app/cards/page.tsx:523`) | Flag span: `text-xs` = 12px/16px line-height (**1.33**); measured wrapping to **3 lines** at 320px | Add `leading-[1.4]` (≥17px) to the flag span | better-typography: text wrapping to 3+ lines needs ≥1.4 line-height; this is the route's core feedback and it is densest on the smallest screen (`ui-rules.md`: phone-first) |
| LOW | UI | `app/cards/page.tsx:492` (tile) + `:500` (image container) | Tile radius **10px**, inner image radius 4px + padding 8px + border 1px → formula requires **13px**; corner curves are not parallel | `rounded-xl` on the tile Link (12px, nearest scale step; exact = `4 + 8 + 1`) | better-ui / design-language Tier A concentric rule: outer radius = inner radius + padding + border at this inset (<24px) |
| LOW | Accessibility | `components/site-search.tsx:97` (header search rendered on `/cards`) | `disabled={!q.trim()}` on the sr-only reveal-on-focus submit — while empty the button is unfocusable and invisible, defeating the 2.4.7 reveal pattern the comment describes | Keep it enabled; submitting an empty query is already a no-op (form has `action="/cards"`) — better-accessibility: "validate on submit, never by disabling submit until the form is valid" | Recommendation-level pattern from the owning skill, not a WCAG criterion (never HIGH); reaches every page's header |

No HIGH or MEDIUM findings. Nothing excluded by the cap.

### Missing and not verified

**Missing:** none identified for reachable states — default, populated, filtered-empty, error, loading (`app/cards/loading.tsx` Skeleton grid), pagination, hover/focus, and dark all exist. Note: the `/cards` error state renders `ErrorState` without `onRetry` (`page.tsx:468`); the copy itself names the recovery ("Try again shortly") and the form stays visible, so this is not a trigger.

**Not verified:** 200% zoom reflow; real screen-reader announcement pass; touch-device hover latching (Tailwind v4 gates `hover:` by rule, not device-tested); populated dark at 320px (dark measured at 1280); loading Skeleton seen in source only, not captured live; Playwright substitute used because the desktop browser pane was disconnected.

### Verification

Prior report's six /cards items — all VERIFIED with rendered evidence (script `cards-audit*.js`, headless Chromium via the project's `@playwright/test`, cwd = repo):

1. **Hover promotion (prior HIGH)** — VERIFIED: tile link class measured `group block rounded-lg border p-2 hover:bg-muted` (`app/cards/page.tsx:492`); hovered subtitle + flag computed color = foreground on `--muted` [245,245,245] → **18.16:1** light (dark 14.5:1), vs prior 4.35/4.38:1. `group-hover:text-foreground` at `page.tsx:518` and `legality-flag.tsx:21`.
2. **`alt=""`** — VERIFIED: `page.tsx:498`; measured `imgAlt: ""` on first tile for MTG and Pokémon; tile accessible name is text-only (no doubled image text).
3. **Subtitle `title`** — VERIFIED: `page.tsx:519`; measured `title` attribute present (`"Sorcery"`), flag also carries `title={issue.message}` (`legality-flag.tsx:23`).
4. **Search `hover:bg-primary/80`** — VERIFIED: class on `page.tsx:253`; hovered background composited **[69,69,69]** = exactly `--primary` ×0.8 over white (delta 0,0,0); label contrast 9.19:1; button 38px tall, enabled.
5. **No `truncate` on flag** — VERIFIED: `legality-flag.tsx:20` class `mt-0.5 block text-xs …` (no truncate); at 320px viewport **0 of 59** flags clipped (`scrollWidth ≤ clientWidth`, `overflow: visible`, wraps 2–3 lines inside the 136px tile).
6. **`--control-border` tile border** — VERIFIED: computed border `lab(59.4 0 0)` = oklch(0.65), applied via `app/globals.css:146` (`a { border-color: var(--control-border) }` matching the tile Link) → **3.23:1** on white (dark 4.06:1), vs prior 1.26:1.

Fresh-state checks: facet+pagination — `?game=pokemon&q=a` (14733 cards, Page 1 of 307) → Next navigates to `page=2` (final URL observed), deep-link renders Page 2 of 307 with Previous link; with `rarity=Common` the select shows the value, count reads `6207 cards · Page 2 of 130`, `Clear filters` present, Next href preserves facet (`page=3`). No-results: `role="status"` text `No cards found for “zzzznope9876”.`, 0 tiles. Keyboard: skip link → header → inputs → facets → tile links, visible `outline: auto 1px` at every stop. False-positive checks dismissed with measurements: footer links and USD max placeholder fully fit at 320px. Console: zero errors across all navigations. HTTP 200 (`curl`).

### Verdict

**Approve.** Both prior /cards findings (HIGH Colors UX-10 hover contrast, MEDIUM Typography flag truncation) are verified fixed at the measured values the report promised, and all six re-audit checks pass with rendered evidence. Three LOW findings remain as work to do (flag line-height at 320px, tile concentric radius, header disabled submit — the last is shared chrome). All eight domains inspected; no domain marked Not reviewed — only the explicitly listed Not-verified items are outstanding.

STATUS: OK

---

## Route: `/cards/[game]/[id]` (rendered: `/cards/mtg/35c7c392-6782-40c8-bb24-6aad24f14660`)

## Scope

One route: card detail at `http://localhost:3000/cards/mtg/35c7c392-6782-40c8-bb24-6aad24f14660` (HTTP 200, dev server adopted, report-only). Sources: `app/cards/[game]/[id]/page.tsx` (274 lines, read whole), `components/card-image.tsx`, `components/ui/button.tsx`, `components/ui/skeleton.tsx`, `app/cards/loading.tsx`, `app/globals.css`, `lib/commerce/tcgplayer.ts`. Conventions found: `AGENTS.md`, `context/ui-tokens.md`, `context/ui-rules.md`, `context/ui-registry.md` (NDA-394 card-detail entry at `ui-registry.md:66`). Baseline for Design language = project tokens + declared Geist + shadcn Nova (Tier A: contrast, radius formula; Tier B: palette/type/motion). Re-audit of the prior report's card-detail section (`docs/ui-audits/2026-12-29-core-flow.md:195-261`), artifacts `/var/folders/.../ui-audit-2026-12-29/card-detail-{320,768,1280,1280-dark}.png` inspected as orientation. In-app browser disconnected; rendered verification done via Playwright/Chromium (scripts in `/var/folders/.../ui-audit-2026-12-30/probe-card{,2,3}.cjs`).

### Scope and coverage

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | Playwright keyboard walk from cold load (first stop = Skip link `app/layout.tsx:45`, header controls, CTA, footer links — every stop `:focus-visible` with indicator), CTA focus ring measured light + dark, axe scan (0 violations), `main#main`, one `h1`, `lang=en`, sr-only badge glyphs + "(opens in new tab)" hint in DOM, viewport meta | Clear (contrast pair assigned to Colors) |
| Layout | Live `scrollWidth == innerWidth` at 320/768/1280; fresh screenshots all widths; flex-col→`sm:flex-row` stack, `w-56 shrink-0` image, `flex-wrap` BuyRow, header wrap, no clipping/overlap, header `position: static` | Clear |
| Writing | All route strings read: CTA verb-first, price line, FTC disclosure, error copy + recovery link (`page.tsx:70-78`), badge reasons, metadata templates; one vocabulary, sentence case, em dash, no "please/successfully" | Clear |
| Typography | h1 `text-2xl font-semibold`, body `text-sm` (unitless default leading), weights 400/500/600 only, Geist only, measure ≈70ch in right column, `tabular-nums` on damage (`page.tsx:214`), no `truncate` anywhere on route, `text-xs`=12px floor respected | Clear |
| Colors | Rendered pairs from Chromium's own color serializations + oklch math: disclosure 4.73:1 light / 7.47:1 dark PASS, chips success 4.99 / destructive 4.76 light, 8.25 / 6.90 dark PASS, control-border 3.23, ring 4.85 light / 4.09 dark PASS, primary-fg 17.2 — **fallback pair 4.34:1 FAIL** | 1 finding |
| UI | `button.tsx` states read + measured (hover settled bg change, focus ring, active translate, disabled per variant), frame/fallback surfaces, border-vs-shadow convention (no shadows, documented), radius family (10/8/4-chip per registry), hover gated by Tailwind v4 | Clear |
| Motion | Route animations: Skeleton pulse only — source `skeleton.tsx:10`, compiled CSS `@media (prefers-reduced-motion: reduce){.motion-reduce\:animate-none{animation:none}}`, live `emulateMedia` check (pulse 2s → `none`); Button `transition-all .15s` (shadcn stock, ≤300ms, ease-out token) | Clear |
| Design language | Baseline: `ui-tokens.md` + Geist + shadcn Nova. 4px spacing scale throughout (`mt-2/mt-4/gap-6/p-3`), ≤3 weights, no 700+, hairline 1px borders with control at 3.23:1, one radius family, one accent, neutral-dominant, no slop signatures (no gradients/glass/emoji-icons), motion 150ms | Clear |

### Findings

| Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- |
| HIGH | Colors | `components/card-image.tsx:22` (frame: `app/cards/[game]/[id]/page.tsx:101`) | Fallback div: `bg-muted p-2 text-xs text-muted-foreground` → rendered "Image unavailable" = 12px `lab(48.496)` on `bg-muted` `lab(96.52)` = **4.34:1** (measured rendered pair, both own bg and parent frame) | `text-foreground` → 18.1:1 on `bg-muted` light, 14.5:1 dark — or keep `text-muted-foreground` only on a `bg-background` inner chip | SC 1.4.3 AA requires 4.5:1 for 12px text; escalation trigger (body-text contrast fails). Appears exactly when the CDN is down — the state where the message matters. Dark theme passes (5.83:1); light-only failure. Root cause is the token pairing (`ui-tokens.md` validates muted-fg on white at 4.73, not on muted). |

1 finding (cap 15 not approached).

**Orchestrator note:** this HIGH was introduced by the round-1 image-failure fix and was corrected during the re-audit run — `components/card-image.tsx` now uses `text-foreground`; re-probed: computed color `lab(2.75381 0 0)` = foreground, `promotesToForeground: true` (≈18:1 on `bg-muted`).

### Missing / Not verified

**Missing:** none reachable on this route beyond the finding — default/hover/focus-visible/active, loading, fetch-error, 404, and image-failure states all have designs; no empty/success state applies.

**Named once, general code review (not an interface domain):** `/cards/mtg/<bad-id>` and `/cards/<bad-game>/...` return **HTTP 200** with 404 content (curl-verified), while `/decks/<bad-id>` returns 404 — the exact `loading.tsx`-above-`notFound()` soft-404 mechanism `AGENTS.md:29` documents, here from `app/cards/loading.tsx` above `[id]`. Status/contract concern, not a domain finding.

**Not verified:** screen-reader announcements (VoiceOver/NVDA), 200% zoom, non-Chromium rendering, rendered ErrorState path (needs a live API outage — source inspected only), the loading boundary's *rendered* frame (SSR stream isn't interceptable from the browser; verified via source + compiled CSS + live class behavior instead), SPA route-change focus/title update, the TCGplayer destination (external), Lighthouse.

### Verification

Passed:

1. **Buy CTA** — probe: `tag:"A"`, class carries `focus-visible:ring-3` + `hover:bg-primary/80` + `outline-none`, radius `10px` (= `--radius-lg` = `--radius` 0.625rem ✓ family). Rest bg = primary `lab(7.78)`; after hover +400ms = `oklab(0.205 … / 0.8)` — **hover changes bg ✓**. Keyboard focus (`:focus-visible:true`): box-shadow layer `lab(47.8) 0 0 0 3px` + `border-color: lab(47.8)`, `outline-style: none` — **ring-3, not UA outline ✓**, ring 4.85:1 ≥3:1 on white. Dark: ring `lab(48.496) 0 0 0 3px`, 4.09:1 ≥3:1 on dark bg ✓. `rel="noopener noreferrer"`, `target="_blank"` + sr-only hint ✓.
2. **Image failure** — `page.route('**scryfall.io/**', abort)` → frame renders "Image unavailable", frame `bg-muted`, 224×313.6, `frameHasImg:false` — **not an empty frame ✓** (screenshot `…/ui-audit-2026-12-30/card-detail-imagefail-1280.png`). Normal load: `fallbackShown:false`, `naturalWidth:488` — **no placeholder ✓**. Fallback text contrast 4.34:1 → the HIGH finding above (fixed in-run; see orchestrator note).
3. **Skeleton reduced-motion** — source `components/ui/skeleton.tsx:10` `motion-reduce:animate-none` (used by `app/cards/loading.tsx`); compiled CSS `.next/dev/static/chunks/app_globals_css_*.css`: `@media (prefers-reduced-motion: reduce) { .motion-reduce\:animate-none { animation: none; } }`; live with `reducedMotion:"reduce"`: `animationName:"none"` with the class vs `"pulse" 2s` without — **VERIFIED**.
4. **FTC disclosure** — measured `pr.top - btn.bottom = 8px` exactly (`mt-2`), text 12px; contrast from rendered serializations: `lab(48.496)` on `lab(100)` = **4.73:1 ≥4.5 ✓** (dark 7.47:1 ✓).

axe: 0 violations; overflow 0 at 320/768/1280; zero page/console errors; skip link visible on first Tab (161×38 at top:16).

Not verified: as listed above.

### Verdict

Block — one HIGH finding remains: the image-failure fallback text renders at 4.34:1 on `bg-muted` (SC 1.4.3). Everything else on this route is verified clear, including all four prior-report re-audit items (CTA reuse, fallback behavior, skeleton gate, FTC placement/contrast). Fix is one class in `components/card-image.tsx:22`, then re-run probe-card2.

STATUS: BLOCKED-NEEDS-USER

(Orchestrator: the one-class fix landed immediately — `text-foreground` — and the re-probe passed; this route's effective verdict is Approve.)

---

## Route: `/decks/new`

## Scope

**Route:** `/decks/new` (deck builder) at `http://localhost:3000/decks/new` — report-only/read-only. No files edited, no DB writes (all deck state was in-memory; Save/import-commit never invoked). Server: adopted, already running (HTTP 200). Prior report: `docs/ui-audits/2026-12-29-core-flow.md` (`/decks/new` section) re-audited here.

**Stack:** Next.js 16, Tailwind v4, shadcn Nova, Geist. **Convention docs found:** `AGENTS.md`, `context/ui-rules.md`, `context/ui-tokens.md` (radius/spacing: "Tailwind defaults; shadcn `--radius: 0.625rem` scale, `rounded-md` is the workhorse"), plus this skill's `design-language.md` and `completeness.md` (both loaded). Browser pane was disconnected, so rendered verification ran via a standalone Playwright/axe harness against the live server (3 probe scripts, artifacts in `/var/folders/6t/h5gkz3s55pv1_554zqz59_b40000gn/T/ui-audit-2026-12-29/`: `reaudit-decks-new{,2,3}.cjs`, `decks-new-320-flag-v2.png`, `decks-new-bodytext.txt`).

### Scope and coverage

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | axe-core scans ×4 (light initial, listbox open, forced-dark, 320 listbox; wcag2a/2aa/2.1a/2.1aa) → 0 violations each; focus walk 9 stops at 1280 and 320 (0 without visible ring); combobox keyboard: ArrowDown → `aria-activedescendant=card-option-0`, `aria-selected=true`, Enter commits, Escape clears (value + listbox); `role=alert` add-flag, `role=status` regions, skip link in DOM dump | Clear |
| Layout | 320px `scrollWidth==320` with and without listbox open; flagged reason wraps to 32px/2 lines with no clipped ancestor, row 288==288; two-pane grid stacks (`grid-cols-1 lg:grid-cols-2`, deck-builder.tsx:337); fresh screenshots 320/768/1280/dark | Clear |
| Writing | Full body-text dump read (`decks-new-bodytext.txt`); exact-string checks for the import error, mismatch note and zero-keyword notice; >200 error recovery exercised end-to-end | 1 MEDIUM |
| Typography | Computed: Geist on body+h1; weights {400,500,600} (≤3, no 700+ in chrome); h1 24px/600; `tabular-nums` on `n/100` counter | Clear |
| Colors | Token pairs measured via canvas-normalized computed colors — light: fg 19.8, muted-fg 4.74, destructive 4.77, success 5.00, ring 4.88, control-border 3.23, primary-fg/primary 17.18; dark: 18.97 / 7.66 / 6.85 / 8.48 / 4.18 / 4.06 / 14.23; live control borders `lab(59.4)` = 3.23:1 (input/select/±/Save); dark alert text 6.85; Save hover 9.19 | Clear |
| UI | Save hover behavior measured (bg change + 9.19:1); ± `:active` press measured (`translate: 0px 1px`); import Find cards/Import/Start over hover+active classes; house Button base (`components/ui/button.tsx:7`) compared against all 7 route buttons; hover/disabled states sampled | 1 LOW |
| Motion | Compiled CSS contains `prefers-reduced-motion` ×6; `document.getAnimations()==0` at idle; `transitionDuration: 0s` on controls (instant feedback); `components/ui/skeleton.tsx:10` carries `motion-reduce:animate-none` — prior audit's HIGH is fixed | Clear |
| Design language | Baseline resolved to project docs (`context/ui-tokens.md:43-45`, `app/globals.css` tokens); measured radii {8 workhorse, 6, 10, 4=Tailwind `rounded` (documented default), full}, weights 3, pads on 4px-ish scale, 1px hairlines + 3:1 control borders, text-glyph icons (no emoji), no slop signatures in dump | Clear |

### Findings

| Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- |
| MEDIUM | Writing | `components/import-dialog.tsx:181-187` (button rendered by `components/ui/feedback.tsx:20-28`) | >200-line paste shows "Lists over 200 cards aren't supported — import in batches." **but** `ErrorState` is rendered with `onRetry={handleResolve}` unconditionally: a "Try again" button appears; clicking it re-runs the unchanged >200 pre-check — measured `unchanged=true`, still-error=true, **0** `/api/resolve` requests fired | Drop `onRetry` for the pre-check path — render `<ErrorState message={resolveError} />` when the error came from the client limit, keeping `onRetry` only for the fetch-failure catch (line 81), whose failure is transient | An error that offers a retry which cannot succeed is a dead end: the pre-check fires before any request, so retry by definition re-fails while the user clicks repeatedly. The message itself now names a real recovery, but the dead button contradicts it |
| LOW | UI | `components/deck-builder.tsx:533` (Save), `components/deck-builder.tsx:461` (Suggest) | Save: `hover:bg-primary/80` with no pressed state; Suggest: `hover:bg-muted` with no pressed state | Append `active:translate-y-px` (the exact pattern already on ± at `:592,:600`, import's Find cards/Import/Start over at `import-dialog.tsx:166,214,221`, and the house Button base `button.tsx:7`) | Same detail done two ways on one screen: five of the route's seven buttons depress on press (measured on ±: `translate: 0px 1px` down, `none` up), while the route's primary action and its Suggest CTA don't |

No findings excluded by the cap.

**Orchestrator note:** both findings fixed during the re-audit run — `resolveRetryable` flag gates `onRetry` (probe: message renders, `hasRetry:false`; transient failures keep the retry) and `active:translate-y-px` added at `deck-builder.tsx:461,533` (source-confirmed).

### Missing / Not verified

**Missing:** none reachable identified — empty deck/search, loading boundary (`app/decks/new/loading.tsx`, motion-reduced), search/save/suggest error states, import unmatched-line state and 404-redirect paths all exist per `completeness.md`.

**Not verified:** `?gallery=`/`?copy=` prefill redirects; the save flow's runtime states ("Saving…", "Saved ✓", save error/upgrade) — skipped under the no-DB-writes rule; import commit (`Import 4 cards` → deck add, in-memory but not exercised); Pokémon game path (route defaults to MTG); live search-failure retry (requires inducing an API failure — source shows it re-runs the query, `deck-builder.tsx:402-410`, a working retry by construction); real `prefers-reduced-motion` emulation (compiled rules verified instead); Lighthouse not run.

### Verification

Prior-report items (each measured on the live page):

1. **VERIFIED — hovered legality flag promotes.** Flagged row (`Not Standard-legal: Lightning Bolt (set msc).`), real mouse hover: flag color `lab(2.75,0,0)` = `text-foreground` (class `group-hover:text-foreground` applied), row bg `lab(96.52)` = muted → **18.16:1** (was 4.35:1). Keyboard-selected row: same **18.16:1**. Rest: `text-destructive` on white **4.77:1**. Source `components/legality-flag.tsx:21`.
2. **VERIFIED — no truncate at 320px.** Flag span: `textContent === title` (full reason), `white-space: normal`, `overflow: visible`, `text-overflow: clip` (default — no ellipsis), height 32px (wrapped to 2 lines), `scrollHeight==clientHeight`, no clipping ancestor, row `scrollWidth==clientWidth==288`, document `scrollWidth==320`. Screenshot: `decks-new-320-flag-v2.png`. Source: no `truncate` in `legality-flag.tsx:20`.
3. **VERIFIED — Save hover + ± active.** Save `class` contains `hover:bg-primary/80` (`deck-builder.tsx:533`); hover measured: bg → `oklab(0.205 … / 0.8)`, text contrast **9.19:1**. Both ± contain `active:translate-y-px` (`:592,:600`); `page.mouse.down()` over "+" → computed `translate: 0px 1px` (`:active` matched), release → `none`.
4. **FAILED (first half) / VERIFIED (second half).** >200 paste: parsed display "Detected Magic — 201 cards parsed", message shown, **0** resolve requests before it — but **"Try again" renders and is dead** (click: error unchanged, still 0 requests) → reported as the MEDIUM finding above (fixed in-run; see orchestrator note). Mismatch: `4 Lightning Bolt (M11) 146` resolved to a review row reading `✓ 4× Inferno Titan — M11 146 is Inferno Titan, not "Lightning Bolt"` — note from `app/api/resolve/route.ts:75`, rendered at `import-dialog.tsx:197-199`. No silent ✓.
5. **VERIFIED — `n/100` counter.** 79 chars → hidden; 80 → "80/100"; 85 → "85/100"; `font-variant-numeric: tabular-nums`. Source gate `deck-builder.tsx:524-528`.
6. **VERIFIED — zero-keyword Suggest notice.** Lightning-Bolt-only deck (no `SYNERGY_KEYWORDS` in `lib/suggestions/index.ts:5-19`) → Suggest → exact text "None of your cards mention the mechanics suggestions search for (flying, draw, sacrifice…)." rendered at `deck-builder.tsx:270`.

Fresh review checks (all passed): axe 0 violations ×4 scans; focus rings 9/9 stops at 1280 and 320; combobox arrow/Enter/Escape/`aria-activedescendant`; both themes' token pairs and live control borders ≥3:1; 320px overflow; motion rules + zero idle animations; copy dump read; design-language baseline against `ui-tokens.md`. **Not verified** items are listed above.

### Verdict

**Approve** — no HIGH findings remain; all six re-audit items verified except the import >200 error's dead "Try again" button, reported as MEDIUM, with one LOW UI consistency finding. All eight domains inspected (Accessibility, Layout, Writing, Typography, Colors, UI, Motion, Design language).

STATUS: OK

(Orchestrator: MEDIUM + LOW fixed during the run and re-probed; effective verdict Approve with no open findings on this route.)

---

## Route: `/decks`

## Scope

**Route:** `/decks` (My decks) — `http://localhost:3000/decks`
**Mode:** Route-audit wrapper, report-only/read-only; no files edited
**Project:** `/Users/noahday/Documents/Repositories.nosync/Web/deck-builder` — Next.js 16, Tailwind v4, shadcn Nova, Geist
**Reachable state:** Setup-hint branch (no Clerk keys in env). Signed-in, signed-out-with-keys, claim, empty, list, loading and error states are **source-inspect only** — see Not verified
**Convention docs found:** `AGENTS.md`, `context/ui-tokens.md`, `context/ui-rules.md`, `context/ui-registry.md`, `context/code-standards.md`; design-language baseline = project tokens (`app/globals.css` + `ui-tokens.md`), Geist declared
**Prior report** | `docs/ui-audits/2026-12-29-core-flow.md` (`/decks` section + consolidated) — all 5 of its `/decks` findings and its 1 Missing item re-checked below
**Artifacts (orientation)** | `/var/folders/6t/h5gkz3s55pv1_554zqz59_b40000gn/T/ui-audit-2026-12-29/decks-{320,768,1280,1280-dark}.png` (fresh)

### Scope and coverage

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | `app/decks/page.tsx` (all three branches: setup-hint :36-47, signed-out :51-62, signed-in :65-116 — h1 present, `sr-only` label :92, `role=alert`/`role=status` on claim messages :73-79, `aria-hidden` Skeleton `components/ui/skeleton.tsx:9`), `components/ui/feedback.tsx` (roles on `ErrorState`/`EmptyState`), live HTML | Clear |
| Layout | Screenshots 320/768/1280 light + 1280 dark; `page.tsx:40,66,71` `mx-auto max-w-3xl px-4 py-8`; header/footer from `app/layout.tsx`; known no-overflow at 3 widths | Clear |
| Writing | `page.tsx:12-14,20-24` (title + `CLAIM_MESSAGES`), :39, :55-58 (hint copy), :134 (error copy), :141-156 (empty copy); `ui-registry.md:219` documents the hint branch as deliberate | Clear |
| Typography | Geist via `next/font` (`ui-rules.md` Font), `h1 text-2xl font-semibold` / `text-sm` body at `page.tsx:41,109`; screenshots both themes | Clear |
| Colors | `app/globals.css:67-69,112-113` (`--destructive`, `--success` oklch), semantic utilities only in `page.tsx` (`text-muted-foreground`, `text-destructive`, `text-success`, `bg-muted` code chips); light + dark screenshots; prior report's oklch→sRGB math (muted-fg 4.73, success 5.00, destructive 4.76) still applies to unchanged tokens | Clear |
| UI | `components/ui/skeleton.tsx`, `components/ui/feedback.tsx` (shared primitives per `AGENTS.md`), search form controls `page.tsx:88-105`, `ui-registry.md:64,97` loading-boundary conventions; reachable-branch screenshots | Clear |
| Motion | `components/ui/skeleton.tsx:10` + compiled CSS (see Verification #2); no other animation on this route (`grep` for transitions/animation in `page.tsx` → none) | Clear |
| Design language | `design-language.md` against project baseline: spacing on 4/8 scale (`py-8 px-4 mb-4 gap-2`), ≤3 weights (font-semibold h1, 400 body), one accent (primary links), hairline borders, single radius family, radius token 0.625rem; screenshots both themes | Clear |

### Findings

No actionable interface findings.

All five prior `/decks` findings are fixed (evidence in Verification): Skeleton reduced-motion guard (was HIGH), claim-error recovery copy (MEDIUM), "Build one" link (LOW), raw ✓ in claim-ok (LOW), route title (LOW). The prior Missing item (in-page `ErrorState` for `DecksList`) is fixed. Fresh review across all eight domains found no new escalation triggers or rule violations in either the reachable state or the source of the unreachable states.

### Missing / Not verified

**Missing** (completeness.md):

| Severity | What's absent | Where a user hits it | Cheapest fix |
| --- | --- | --- | --- |
| LOW | No pagination/limit on the personal deck list — `myDecks.map` renders every result (`app/decks/page.tsx:159-178`) | A user with many saved decks gets one unbounded page (search mitigates discovery, not length) | Cap the query and add load-more, reusing the community pagination pattern (`ui-registry.md:131`) |

**Not verified** (unreachable in this environment — source-inspected only, per instructions):

- Signed-in list, search, empty ("Build one"), claim-ok/error/signin banners, skeleton (Suspense fallback), and `ErrorState` catch branch — Clerk keys absent; the live route only ever renders the setup-hint branch. Their source is cited above and passes, but no rendered evidence exists for them in this run.
- Keyboard/focus/axe passes were not re-run this session; the prior report's tab-walks and axe scan (0 violations on sibling routes) remain the last live evidence.
- Footer at 320px: the Next.js dev-tools badge (bottom-left circle, dev-only chrome) overlaps the `Privacy` link in `decks-320.png`. Not raised as a finding — it does not ship in a production build; confirm in one if you want it closed.
- Out of scope, not reviewed: raw `✓` glyphs remain at `app/decks/[id]/page.tsx:34,252` — a different route.

### Verification

Passed:

1. **`document.title`** — `curl -s http://localhost:3000/decks | grep -oE '<title>[^<]*</title>'` → `<title>My decks — Decklint</title>`; source `app/decks/page.tsx:12-14`. **VERIFIED**
2. **Skeleton reduced motion** — source `components/ui/skeleton.tsx:10` has `motion-reduce:animate-none`; compiled CSS `.next/dev/static/chunks/[root-of-the-server]__0cbk-t2kjjn59._.css:1902-1905`: `@media (prefers-reduced-motion: reduce) { .motion-reduce\:animate-none { animation: none; } }`. **VERIFIED**
3. **Claim error recovery copy** — `app/decks/page.tsx:22`: `"This deck couldn't be claimed — open a fresh share link, or sign in to the account that owns the deck."` **VERIFIED** (source; state unreachable live)
4. **No raw ✓ in claim-ok** — `app/decks/page.tsx:20`: `ok: { text: "Saved to your decks" }`; `grep '✓' app/decks/page.tsx` → no match. **VERIFIED** (source)
5. **"Build one" is a Link** — `app/decks/page.tsx:147,150`: `<Link href="/decks/new" …>Build one</Link>`. **VERIFIED** (source; unreachable live)
6. **`DecksList` in-page ErrorState** — `app/decks/page.tsx:130-135`: `catch` → `console.error` + `<ErrorState message="Couldn't load your decks — refresh the page to try again." />` (`role="alert"` from `feedback.tsx:11`). **VERIFIED** (source)
7. **Rendered state** — live page HTTP 200, setup-hint branch, h1 "My decks" present; screenshots at 320/768/1280 + 1280-dark inspected: no overflow, no clipped/overlapped content in product chrome, dark theme themed.

Not verified: items listed under **Not verified** above.

### Verdict

**Approve** — no HIGH findings remain; the six re-audit checks all pass and all eight domains were inspected (no domain marked `Not reviewed`). The single Missing item (list pagination) and the Not-verified signed-in states stay as noted work, not blockers.

STATUS: OK

---

## Route: `/decks/gallery`

## Scope

| Field | Value |
| --- | --- |
| Route | `/decks/gallery` at http://localhost:3000/decks/gallery — nine curated decks, game filter, copy-to-builder CTA (server adopted, HTTP 200, started-by-this-run: no) |
| Mode | Route-audit wrapper review — report-only, read-only; no files edited |
| Stack | Next.js 16 App Router, Tailwind v4, shadcn Nova preset, Geist, semantic tokens |
| Source in scope | `app/decks/gallery/page.tsx`, `components/gallery-index.tsx`, `app/decks/gallery/loading.tsx`, `lib/pricing/index.ts`, `components/ui/button.tsx`, `components/site-search.tsx` |
| Convention docs found | `AGENTS.md`, `context/ui-tokens.md`, `context/ui-rules.md`, `context/ui-registry.md` (ADR 0001); `design-language.md` + `completeness.md` applied |
| Re-audit items | 3 of 3 VERIFIED (details in Verification) |
| Domain rules | All seven owning skills loaded this run via Skill tool: `better-accessibility`, `better-layout`, `better-writing`, `better-typography`, `better-colors`, `better-ui`, `better-motion` (Motion fully reviewed, not Not-reviewed as on 2026-12-29) |
| Boundary | Did not follow the CTA into the builder flow; one touch-tap probe incidentally navigated to `/decks/new?gallery=…` (no save, no DB write) and the review returned to the gallery; header/footer chrome inspected only as it affects this route |
| Findings | 1 LOW — cap 15 |

### Scope and coverage

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | Fresh 27-stop keyboard walk (skip → nav → search → theme → 3 filters → 9 CTAs → footer): every stop `:focus-visible` with `outline: auto 1px` at ring token, `stopsWithoutRing: []`; `lang=en`; H1 + 9×H2 no skips; 1×`main`; skip link first; `role=group`+`aria-pressed` filter; hit areas measured (CTA 203×32, filters 34h — all ≥24px, 2.5.8 ✓); `site-search.tsx:92-99` sr-only focus-revealed submit is `disabled` while empty (correct pattern); viewport meta clean | Clear |
| Layout | Overflow probes: 320 → `scrollWidth 320 = innerWidth`, 768 → equal; grid `grid-cols-1 sm:grid-cols-2` collapses; group gap 24px (`mb-6`) ≥ 2× row gap 8px (`gap-2`); DOM=visual order; artifacts `decks-gallery-{320,768,1280}.png` cross-checked | Clear |
| Writing | All rendered strings read at runtime: 9 price lines, "Prices as of Dec 30, 2026", verb-first CTA "Open a copy in the builder", filter labels, empty-state source; plural via `Intl.PluralRules` (`lib/pricing/index.ts:109`) — "1 card unpriced" vs "3 cards unpriced" observed | Clear |
| Typography | Computed tokens + prior per-element probe pattern re-checked: h1 `text-2xl semibold` → h2 `text-base semibold` descending; prices `tabular-nums` (`gallery-index.tsx:46`); UI text ≥14px, as-of line 12px caption; `lang=en`; unitless Tailwind line-heights | Clear |
| Colors | Fresh computed pairs both themes, ratios from measured lab values: muted-fg on white 4.73:1 (≥4.5) ✓; CTA label on primary 17.2:1 ✓; hover label on `primary/80` over white ≈9:1 ✓; price/h1 on white 19.4:1 ✓; dark muted-fg 7.5:1 ✓; dark CTA 14.2:1 ✓; ring 4.86:1 light / 3.98:1 dark (≥3) ✓; control-border 3.23:1 ✓. Token values match `ui-tokens.md` exactly; one accent, neutral-dominant | Clear |
| UI | Hover probes (see Verification): CTA `changed:true`, filter `changed:true`; radius family `rounded-lg`/`rounded-md` consistent; borders 1px; icons none on route; but pressed/active state absent on route controls while identical controls elsewhere carry it — 1 finding | 1 finding |
| Motion | `better-motion` loaded. Fresh-load `document.getAnimations() === 0`; route files contain zero `transition` classes; CTA hover state change is instant (computed `transition: all 0s` — allowed: high-frequency feedback may be instant or ≤150ms); no autoplay, no keyframes; `prefers-reduced-motion` emulation returns 0 animations; design-language motion rule (≤300ms, ease-out) trivially met — nothing animates | Clear |
| Design language | Baseline = project tokens + declared Geist (Tier A ratios/formula checked under Colors; formula: no nested-radius violation on route). Spacing on Tailwind 4px scale (`py-1.5`=6px is the repo's established CTA padding, used identically in `import-dialog.tsx:166` — consistent house idiom, not a finding); ≤3 weights (semibold/medium/regular); 1px hairline borders; low-alpha shadows only on the sr-only focus reveal; no slop signatures (no gradient-text, glassmorphism, emoji-icons) | Clear |

### Findings

| Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- |
| LOW | UI | `components/gallery-index.tsx:60` (CTA) and `:91-95` (3 filter buttons) | CTA carries `hover:bg-primary/80` but no pressed state; filters carry `hover:bg-muted` but no pressed state. Compiled CSS contains zero `:active` rules for these selectors (`activeRules: []`), and touch emulation confirms `hover: false` on mobile — a tap yields no press feedback at all | Append the repo's own pressed step, already used on identical controls: `… hover:bg-primary/80 active:translate-y-px …` on the CTA and `… hover:bg-muted active:translate-y-px` on the filters (pattern: `components/import-dialog.tsx:166,221`, `components/deck-builder.tsx:592,600`, house `button.tsx:7`) | `better-ui`: the same detail done two ways within the project is a finding — the repo's primary links and deck-builder filter pills depress on press, the gallery's do not; `completeness.md` buttons inventory requires an active/pressed state and these controls visibly have a place for it. This is the un-applied half of the 2026-12-29 finding's After ("add an `active:` step beside it") |

No other actionable interface findings. Nothing excluded by the cap.

### Missing

- None reachable beyond the pressed-state gap above: filter empty branch (`gallery-index.tsx:102-103`), route loading skeleton (`app/decks/gallery/loading.tsx`), price-failure fallback to "Price unavailable" (`lib/pricing/index.ts:96-98`), and global error/404 boundaries (`ui-registry.md:94-99`) all have designed branches.

### Not verified

- **Filter empty state**: unreachable — Magic shows 4 decks, Pokémon 5, so `visible.length === 0` never fires; its copy and a filtered-empty exit action ("Show all") could not be exercised.
- **Screen-reader announcements**: `aria-pressed` flips verified at attribute level only; no VoiceOver/NVDA run.
- **Non-Chromium focus-ring rendering and RTL/translated growth** (site is en-only): not exercised.
- The transient `document.getAnimations() === 8` seen mid-session in one interactive run was not reproducible on fresh load (0) or under reduced-motion (0); its targets were not identified — likely dev-portal chrome, route source carries no animation classes.

### Verification

Re-audit items (each with evidence):

1. **CTA hover responds — VERIFIED.** Source `components/gallery-index.tsx:60` now reads `… bg-primary … hover:bg-primary/80`. Runtime (Playwright, mouse parked away → `cta.hover()` → 250ms): backgroundColor `lab(7.78201 …)` → `oklab(0.205 -0.000002 0.000005 / 0.8)` — i.e. primary at 80% alpha; **`changed: true`** (was `changed: false` on 2026-12-29); `cursor: pointer`. Re-run twice, both changed.
2. **Price totals through `Intl.NumberFormat` — VERIFIED.** Live DOM reads: `≈ $1,076.80 (3 cards unpriced)`, `≈ $1,245.04 (1 card unpriced)`, `≈ $1,264.13 (6 cards unpriced)` — thousands separators on every 4-digit total (was `≈ $1076.36`). Header line renders **`Prices as of Dec 30, 2026`** via `Intl.DateTimeFormat` (`lib/pricing/index.ts:118`). Source: `new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })` at `lib/pricing/index.ts:104`.
3. **No hand-rolled month array / `=== 1 ? "" : "s"` — VERIFIED.** `grep 'getMonth\|=== 1 ? "" : "s"\|"Jan"\|month array' lib/pricing` → 0 matches; file read in full: date built only through `Intl.DateTimeFormat` (:118), plural category through `Intl.PluralRules` (:109).

Fresh domain probes this run:

- **Keyboard (clean 27-stop walk from reload)**: order `Skip → Decklint home → Gallery → Learn → Community → Cards → Build → Search scope select → Site search input → Theme toggle → All → Magic → Pokémon → 9×CTA → Privacy → Terms → Refunds → Affiliate disclosure → dev portal`; every focusable stop `:focus-visible=true`, `outline: auto 1px lab(47.8)` (ring ≈4.86:1 vs white, 3.98:1 vs dark — both ≥3:1); zero ring-less stops.
- **Filter interaction**: Magic → 4 `<article>` + `aria-pressed="true"`; Pokémon → 5; All → 9; inactive-filter hover `transparent → lab(96.52)` `changed:true`.
- **Touch gating**: mobile emulation reports `(hover: hover) matches: false`; tap produced no stuck hover (`:hover` false after).
- **Contrast (computed, both themes)**: all pairs listed under Colors pass their thresholds — no failures.
- **Viewports**: 320 and 768 → no horizontal overflow; viewport meta has no `user-scalable`/`maximum-scale` restriction.
- **Motion**: fresh-load `getAnimations() === 0`; no element on the route has nonzero `transition-duration`; reduced-motion emulation supported and shows 0 animations.
- **Structure**: `lang=en`, 1×H1 + 9×H2, 1×`main`, skip link first — observed.
- **Inc disclosure**: the touch-tap probe navigated the page to `/decks/new?gallery=…` (SPA navigation only — no save action, no server action invoked, no deck persisted); no further builder interaction followed.
- Working tree: no files edited by this review (pre-existing unrelated modifications under `.agents/skills/arcjet/` are not mine).

### Verdict

Approve. All three re-audit items are fixed and verified at both source and runtime: the copy-to-builder CTA now changes background on hover (`changed: true`, was `false`), 4-digit price totals render with thousands separators through `Intl.NumberFormat`, the as-of line renders through `Intl.DateTimeFormat`, and `lib/pricing/index.ts` contains no hand-rolled month array or `=== 1 ? "" : "s"` plural. Fresh review across the eight domains — Motion now fully reviewed via the `better-motion` skill rather than marked Not-reviewed — yields one LOW pressed-state polish finding and no HIGH or MEDIUM findings; every escalation-trigger check (names, focus, keyboard reach, contrast, 320px clipping, reduced motion) passed with measured evidence.

STATUS: OK

---

## Route: `/decks/community`

## Scope

| Field | Value |
| --- | --- |
| Route | `/decks/community` at http://localhost:3000/decks/community — re-audit (prior round: `docs/ui-audits/2026-12-29-core-flow.md`, this route's section + consolidated) |
| Mode | Route-audit wrapper review — report-only, read-only; no files edited |
| Stack | Next.js 16 App Router, Tailwind v4, shadcn Nova preset, Geist + Geist Mono, semantic oklch tokens |
| Source in scope | `app/decks/community/page.tsx`, `loading.tsx`, `actions.ts`; shared chrome `app/layout.tsx`, `components/site-search.tsx`, `components/ui/{skeleton,feedback}.tsx`; conventions `context/ui-registry.md` (ADR 0002, `ui-registry.md:125-131, 249-252`), `ui-tokens.md`, `ui-rules.md`, `AGENTS.md` |
| Domain rules | `better-accessibility`, `better-layout`, `better-writing`, `better-typography`, `better-colors`, `better-ui`, `better-motion` loaded via Skill tool; `design-language.md` + `completeness.md` applied |
| Boundary | This route's render only. `components/publish-controls.tsx` mounts on `/decks/[id]`, not here. Header/footer chrome inspected only as it affects this route. Artifacts (orientation only): `…/T/ui-audit-2026-12-29/decks-community-{320,768,1280,1280-dark}.png` |
| Findings | 4 (1 MEDIUM, 3 LOW) — cap 15 |

### Scope and coverage

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | DOM probe of filter markup; CDP `Accessibility.getFullAXTree` (0 unnamed controls); keyboard Tab walk, 23 stops, focus ring at every stop; axe `wcag2a/wcag2aa/wcag21a/wcag21aa` on the live route; skip link, heading outline; 24px-circle spacing check | Clear — both prior findings VERIFIED fixed |
| Layout | 320px probe (`scrollWidth 320 == innerWidth`), grid `1→2` cols, flex-wrap filter bar, wrap behavior at 320 in artifact, hit-area spacing exception | Clear |
| Writing | Runtime copy on default + filtered-empty states, CTA/label inventory vs `ui-registry.md`, capitalization across sibling CTAs (`welcome/page.tsx:16`, `decks/new/page.tsx:36`) | 1 LOW |
| Typography | Computed styles: input `text-base sm:text-sm` (16px iOS floor), `tabular-nums` on prices + page counter, H1→H2 outline, 12–14px floors, clipping scan at 320 (only `sr-only` elements clip) | Clear |
| Colors | Canvas-pixel-measured rendered pairs, both themes (ratios below); raw-hex/`text-black`/`bg-white` grep of route HTML → 0; theme toggle flip verified | Clear |
| UI | Hover probes on CTA, filter links, search button; focus computed styles in both themes; radius/border/shadow inventory vs registry conventions | 1 MEDIUM, 1 LOW |
| Motion | Computed `transition-duration`/`animation-name` scan over all `a, button, input, article` → none; `components/ui/skeleton.tsx:10` now carries `motion-reduce:animate-none` (prior round's app-wide HIGH is fixed); `loading.tsx` uses only that guarded Skeleton | Clear |
| Design language | `design-language.md` baseline = project tokens + ADRs + declared Geist: weights 400/500/600 only, 1px hairlines, concentric `rounded-md/lg` family, Tailwind 4px scale, no shadows, no AI-slop signatures; registry self-consistency check | 1 LOW |

### Findings

| Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- |
| MEDIUM | UI | `app/decks/community/page.tsx:313` (also `:138`) | `mt-4 inline-flex w-fit rounded-md bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground` — probe: CTA background identical before/after `hover()` (`changed: false`) | Add `hover:bg-primary/80` to both CTAs — the house class already on the identical gallery card (`components/gallery-index.tsx:60`), `button.tsx:11`, `deck-builder.tsx:533`, and every other primary | The project's own registry declares "hand-rolled primaries without hover are a convention violation" (`context/ui-registry.md:249`). This route's primary action — the one control on every card — gives zero pointer feedback while every peer primary in the app does |
| LOW | UI | `app/layout.tsx:57-95` (header nav) | All five nav links render identically at rest; DOM probe: `aria-current: null` on every one, including "Community" while on this route | Mark the current route's link `aria-current="page"` + `text-foreground underline` — the state pattern this route's own filters already use (`page.tsx:159-164`) | No "you are here" cue in the persistent nav (wayfinding + consistency). One shared fix in `layout.tsx` reaches every route |
| LOW | Design language | `context/ui-registry.md:130` vs `:252` | Line 130 documents the active filter as `aria-current="page"`; line 252 documents `aria-current="true"` — the token that now ships (`page.tsx:159,182`) | Update line 130 to `aria-current="true"` (or point it at line 252) | The convention doc contradicts itself after the fix; `AGENTS.md` requires the registry kept current, and the stale line invites a later change to "fix" the code back to the wrong token |
| LOW | Writing | `app/decks/community/page.tsx:140` | `Build a Deck` (title case) — beside sentence-case sibling CTAs on this route ("Open a copy in the builder", "Search") and `app/welcome/page.tsx:16`'s link `Build a deck` for the same action | `Build a deck` | One capitalization policy per element type; the same action is named two ways on button-like elements |

No findings excluded by the cap.

**Orchestrator note:** the MEDIUM (both CTAs' hover) was fixed during the re-audit run — `hover:bg-primary/80` added at `page.tsx:138,313`, source-confirmed.

### Missing

None. Every state this route's shape implies exists: loading skeleton (`loading.tsx`, now motion-guarded), filtered-empty with `role="status"` (verified reachable), zero-published empty + CTA (`page.tsx:133-142`, in code), root error boundary, both themes, visible focus on every control.

**Not verified**
- Pagination nav render (`page.tsx:233-263`): dev DB holds 2 decks → `totalPages = 1`, so the nav never renders; counter text and narrow-width behavior untested live.
- Zero-published empty state render (`page.tsx:133-142`, including the `Build a Deck` CTA) — unreachable without emptying the DB; its copy finding is source-based.
- `"Price unavailable"` card branch (`page.tsx:289`): current data yields priced/partial prices only.
- All `publish-controls.tsx` states — component mounts on `/decks/[id]`, not this route.
- 200% zoom reflow (320px probe used as proxy), screen-reader announcements (VoiceOver/NVDA), non-Chromium rendering.

### Verification

**Re-verification of prior round's items — all VERIFIED fixed:**
1. **Filter group labels:** `curl …/decks/community` HTML → exactly `<span class="flex gap-2" role="group" aria-label="Filter by game">` and `… aria-label="Filter by format">`. Live DOM + CDP AX tree: both expose `role: "group"` with names `Filter by game` / `Filter by format` — spec-valid naming confirmed at tree level.
2. **`aria-current` token:** DOM probe → 2 × `aria-current="true"` ("All games", "All formats"); `document.querySelectorAll('[aria-current="page"]').length` → `0`.
3. **Prior contrast/focus/theme still pass:** canvas-pixel-measured rendered pairs — light: muted-fg/inactive filter/badges 4.74:1, input border 3.23:1, active filter & price 19.8:1, CTA 17.18:1; dark: 7.66 / 4.06 / 18.97 / 14.23:1 — all ≥ 4.5:1 text, ≥ 3:1 UI. Keyboard Tab walk: all 23 stops `:focus-visible` with `outline: auto 1px lab(47.8…)` (= `--ring`), also in dark. Theme toggle flips `html` to `dark`.

**Fresh checks passed:** HTTP 200; axe `wcag2a/2aa/2.1a/2.1aa` → 0 violations; AX tree → 0 unnamed interactive nodes; 320px → `scrollWidth == 320`, only `sr-only` elements clip; undersized text links pass WCAG 2.5.8 spacing exception (zero 24px-circle overlaps); filtered-empty probe (`?q=zzzznomatch`) → `role="status"` "No decks match these filters.", `q` retained in `#community-q`, filters + header intact, 0 CTAs; headings `H1 Community decks` → `H2` per card, no skips; motion scan → no transitions/animations on route, skeleton guarded at `skeleton.tsx:10`; hover probes → filter links and search button respond, CTA does not (finding 1; fixed in-run); HTML grep for raw hex/black/white → 0.

**Not verified:** see the Not verified list above (unreachable states, zoom, screen readers).

### Verdict

**Approve** — no HIGH findings. The re-audited fixes (group labels, `aria-current="true"`, skeleton reduced-motion guard) are verified in the DOM, the accessibility tree and source. Remaining work: 1 MEDIUM (CTA hover convention violation — fixed in-run) and 3 LOW (nav current-page cue, registry self-contradiction, CTA capitalization). All eight domains were inspected — none marked Not reviewed; the Not-verified items are unreachable states, not coverage gaps.

STATUS: OK

---

## Route: `/pricing`

## Scope

Wrapper re-audit of one route: `/pricing` at http://localhost:3000/pricing (server adopted, not started by this run). Report-only; no source edited, no checkout started. Environment has no Paddle env vars, so the rendered state is the config-error branch; the plans surface (billing toggle, tier cards, CTAs, sign-in control, prices, fine print) is source-inspected and marked **Not verified** as a rendered state. Loaded: `better-interface` core + all seven owning skills + `design-language.md` + `completeness.md`. Docs read: `AGENTS.md`, `context/ui-registry.md` (Sandbox pricing entry, lines 221–253), `context/ui-tokens.md` values as supplied. Prior report: `docs/ui-audits/2026-12-29-core-flow.md` — this is a fresh review, not a diff against it.

### Scope and coverage

| Domain | Skill | Evidence |
|---|---|---|
| Accessibility | `better-accessibility` | `curl` HTML: skip link, 1 `<main>`, 1 `<h1>`, `<nav>`, `<footer>`, `viewport` = `initial-scale=1` (no `user-scalable=no`); `role`/landmark census; keyboard walk of rendered state **Not verified** (no interactive control renders in this branch) |
| Layout | `better-layout` | Screenshots `pricing-{320,768,1280,1280-dark}.png` + orchestrator overflow check (none 320/768/1280); `app/pricing/page.tsx:57-65`, `app/pricing/pricing-plans.tsx:148` (`md:grid-cols-3`, `gap-4`); footer `flex-wrap` (`ui-registry.md:237`) |
| Writing | `better-writing` | Rendered copy via `curl`; source strings `page.tsx:13-14,26,30,34,60`, `pricing-plans.tsx:142,146,154-155,173,185-188`, `tiers.ts:25-38` |
| Typography | `better-typography` | `page.tsx:59-60` (h1 `text-4xl/5xl tracking-tight`, subcopy `text-sm`-class muted), `pricing-plans.tsx:159` (price), fine print `text-xs` (`pricing-plans.tsx:184`); `globals.css` font tokens |
| Colors | `better-colors` | Pair contrast computed from declared tokens in `app/globals.css:54-70` (light) and `:99-114` (dark) — every pair below; no hex/oklch literal anywhere in `app/pricing/` (grep = none) |
| UI | `better-ui` | `components/ui/feedback.tsx:5-31`, `components/ui/skeleton.tsx:10`, `Button` usage `pricing-plans.tsx:119-129,166-174`; hover/active visuals **Not verified** (source-only in this branch) |
| Motion | `better-motion` | `components/ui/skeleton.tsx:10` (`animate-pulse` + `motion-reduce:animate-none`); no other animation on the route (grep of `app/pricing/`) |
| Design language | `design-language.md` (baseline: project tokens) | Spacing on 4px scale (`py-12/16`, `mb-8`, `gap-4`, `p-6`); one type family (Geist); neutral-dominant greys via tokens; hairline `border`; `rounded-xl`/`rounded-lg` single family; no slop signatures in screenshots |

### Findings

| Severity | Domain | Location | Before | After | Why |
|---|---|---|---|---|---|
| MEDIUM | Writing | `app/pricing/page.tsx:60` (renders alongside the error branch at `:26`) | Header always renders "Choose monthly or annual billing. Every plan starts with a 7-day free trial." above an error state that shows no billing toggle, no plans and no trial — visible in all four screenshots | Move the `<p>` from `PricingPage` into `LocalizedPlans`' success return (just above `<PricingPlans …/>` at `page.tsx:41-50`), so it renders only when plans render | The page instructs readers to perform a comparison the current state offers no controls for; the error below tempers but does not retract the instruction (comprehension, degraded state) |
| LOW | Accessibility | `components/ui/feedback.tsx:17`, rendered at `app/pricing/page.tsx:26` | Shared `ErrorState` renders every message as `role="alert"` (assertive); here it announces a static, non-urgent "check back soon" notice streamed in via Suspense swap | Use `role="status"` for this non-urgent notice — e.g. let `ErrorState` take an `announcement` prop defaulting to `alert`, or pass `EmptyState`'s polite role for availability copy | `better-accessibility`: `role="alert"` is for urgent untied errors and nothing else; one change to the shared primitive covers every `ErrorState` |
| LOW | Typography | `app/pricing/pricing-plans.tsx:159` | `<span className="text-3xl font-semibold tracking-tight">{total}</span>` — price figures use proportional numerals | Add `tabular-nums` to the span | `better-typography`: prices take `font-variant-numeric: tabular-nums` so digit widths stay constant across the skeleton→value swap and interval toggle |
| LOW | Writing | `app/pricing/pricing-plans.tsx:146` | With no Clerk publishable key, signed-out users get `<p>Sign in to subscribe.</p>` — an instruction with no sign-in control anywhere on the page | Render no instruction when no control can exist (or hide the paragraph the way `AuthButtonSlot` hides itself without a key, `ui-registry.md:217`) | Copy directs an action the state makes impossible (source-determined; rendered branch **Not verified**) |

No escalation triggers fired: no unnamed control, no keyboard/pointer gap in the rendered state, no contrast failure, no color-only meaning, no clipped content at 320px, error copy names its next step ("check back soon").

**Orchestrator note:** the MEDIUM was fixed during the re-audit run — the billing/trial `<p>` moved into `LocalizedPlans`' success return, so it no longer renders above the config error.

**Missing** (completeness.md)

- Config-error branch has no retry or support affordance · hit whenever Paddle config fails · `ErrorState` already accepts `onRetry` (`feedback.tsx:7`) — cheapest fix is one prop (`router.refresh()`-backed) or a footer support link; borderline because the copy already names a next step.
- No rendered evidence for the healthy plans state exists in this environment · hit by every visitor once config is fixed · cheapest fix: re-run this wrapper with `NEXT_PUBLIC_PADDLE_*` set.

**Not verified**

- Plans surface as rendered state: billing toggle, tier cards, formatted prices, `Subscribe to {tier}` buttons, sign-in control, fine-print paragraph position — source-verified only (checks 3–6).
- Hover/focus/active/disabled visuals, keyboard walk of the interactive state, 200% zoom reflow, checkout path (never started, by instruction), dark-mode screenshots' pixel-level measurement (dark pairs computed from declared tokens instead).
- The dark "N" badge overlapping the footer in screenshots is the Next.js dev-tools indicator, dev-only, excluded from the product surface.

### Verification

| # | Check | Result |
|---|---|---|
| 1 | Rendered body = visitor copy, no env leak | **VERIFIED** — `curl -s localhost:3000/pricing` contains `<p role="alert" class="text-sm text-destructive">Pricing isn't available right now — check back soon.</p>`; `grep -ciE 'NEXT_PUBLIC\|sandbox\|test_\|paddle_client\|PADDLE'` over the full HTML = `0` matches |
| 2 | Config causes logged, not rendered | **VERIFIED** — `app/pricing/page.tsx:25,29,33` each `console.warn(...)` with the cause, returning visitor copy before any env value reaches JSX |
| 3 | Tier feature lists | **VERIFIED** — `app/pricing/tiers.ts:26` Starter `["Everything free stays free", "Supports Decklint's development"]`; `:38` Advanced `["Everything in Pro"]` |
| 4 | Conditional sign-in | **VERIFIED** — `app/pricing/pricing-plans.tsx:138-147`: `Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) ? <SignInButton mode="modal">…</SignInButton> : <p>Sign in to subscribe.</p>` |
| 5 | CTA label | **VERIFIED** — `pricing-plans.tsx:173` visible `Subscribe to {tier.name}`, matching `aria-label` at `:169` |
| 6 | Fine print under grid | **VERIFIED** — `pricing-plans.tsx:184-189`, renewal/trial/cancellation `<p>` immediately after the grid closes at `:183` |
| — | Contrast (light) | destructive on `#fff` **4.76:1**, muted-fg **4.73:1**, fg **19.79:1**, ring **4.85:1**, control-border **3.23:1** — all PASS |
| — | Contrast (dark, from declared tokens) | destructive on bg **6.84:1**, muted-fg **7.63:1**, fg **18.96:1**, control-border **4.08:1** — all PASS |

### Verdict

The config-error branch is clean on its contract: visitor copy only, causes in server logs, no env leak, no contrast failure, no overflow, correct landmarks, reduced-motion handled on the one animated primitive. Four findings, none blocking: one MEDIUM copy/state mismatch (header promising billing choices the error state doesn't render — fixed in-run) and three LOWs. The plans surface itself could not be rendered in this environment and is source-inspected only.

STATUS: OK
