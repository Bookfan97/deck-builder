# Site UI audit · December 27, 2026

The audit covers 15 routes using local renders at 320, 768, and 1280 CSS pixels and source inspection. The original review recorded seven blocks and six approvals across 13 routes. The two remaining reviews below each identify a high-severity issue and document gaps in runtime coverage. An approval applies to the scope described in that route’s review.

## Shared findings

- The global `--font-sans` token refers to itself in `app/globals.css`. The rendered site fell back to Times instead of Geist.
- The visually hidden submit button in `components/site-search.tsx` receives keyboard focus without a visible indicator.
- Placeholder text measured 3.71:1. The muted metadata in hovered deck-builder results measured 4.34:1, below the 4.5:1 threshold for small text.

## Runtime coverage gaps

- Build wizard. Keyboard navigation and the MTG workflow were exercised. Screen-reader announcements still need verification. Pokémon search, keyboard add, deck-list import, save, and the query-free share URL were all verified (save on December 28 against the configured Neon database: redirect to the deck URL, detail render, and HTTP 200 for an anonymous open of the share link; the test row was deleted afterwards).
- 200% browser zoom: verified December 28 on all ten rendered routes (`/`, community, gallery, catalog, build wizard, deck detail, pro, collection, disclosure, syntax guide) by doubling the root font size at a 1280px viewport — no horizontal overflow and no element crossed the viewport on any route.
- Collection: verified live December 28 by starting the dev server with dummy Paddle variables — the route renders the Pro upsell empty state with no overflow at 320px and passes the 200% zoom probe. Populated list, skeleton and pagination states still need a subscribed account and remain source-inspected.
- Deck history and version comparison: cannot render in this environment even with billing variables set — `isDeckOwner` (`lib/history.ts:17`) requires a signed-in user and no Clerk keys are configured, and the `deck_versions` table is absent from the configured database. Both remain source-inspected; verify them in a configured environment.

## Home

### Scope and coverage

**Scope:** Route `/` (home) at http://localhost:3141/ — one route, report-only. Stack: Next.js App Router (`app/page.tsx` + `app/layout.tsx` shared chrome), Tailwind v4 + shadcn Nova preset, oklch tokens in `app/globals.css`, Geist via `next/font/google`. Convention docs read: `AGENTS.md`, `context/ui-tokens.md`, `context/ui-rules.md`, `context/ui-registry.md` (all found). The page is static (no empty/loading/error states of its own); header, skip link and footer chrome render on this route and are in scope. Rendered artifacts (320/768/1280 screenshots, DOM and a11y dumps) used for orientation only; every code finding cites path:line. Design-language baseline resolved from the project's own tokens + declared Geist, so that row is reviewable. Excluded: no other routes, no diff.

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | `home-a11y.yaml`, `app/layout.tsx`, `app/page.tsx`, `app/globals.css:134-153`; Playwright tab-walk (8 stops) | 1 finding |
| Layout | `app/page.tsx:5-68`; Playwright 320px reflow probe; `home-320/1280.png` (orientation) | Clear |
| Writing | `app/page.tsx:7-68` strings vs better-writing checklist (verb-first CTAs, named link destinations, one voice) | Clear |
| Typography | `app/globals.css:7-12,150-152`, `app/layout.tsx:14-21`, `app/page.tsx:7,76`; Playwright computed-style probe of `html`/`body`/`h1` | 1 finding |
| Colors | `app/globals.css:59-70,104-114`; contrast computed from declared oklch tokens for every rendered pair on this route (see Verification) | Clear |
| UI | `app/globals.css:134-146`, `app/page.tsx:18,24,31`; hover/focus/border/radius reading; focus-ring computed color probe | Clear |
| Design language | `context/ui-tokens.md`, `app/globals.css`, `app/page.tsx` against `design-language.md` rules (spacing scale, type ramp, radius family, borders, AI-slop checks) | Clear |

### Findings

| Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- |
| HIGH | Typography | `app/globals.css:10` (also `:12`; applied at `:151`) | `--font-sans: var(--font-sans);` inside `@theme inline` — a self-reference, so `html { @apply font-sans }` resolves to a guaranteed-invalid value and computed `font-family` on `html`, `body` and `h1` is `Times` (Playwright probe, all viewports). `--font-heading: var(--font-sans)` at `:12` is transitively dead; line 11 shows the correct pattern (`var(--font-geist-mono)`) and `layout.tsx:15` does define `--font-geist-sans` on `<html>`. | `--font-sans: var(--font-geist-sans);` (`--font-heading: var(--font-sans)` then resolves) | Repeated systemic failure: the project's declared typeface (`context/ui-rules.md:9`, `context/ui-tokens.md:37`) never renders on any surface; every text node falls back to the default serif, and weights 500/600 are synthesized on Times. One-line shared-token fix buys the whole app. |
| MEDIUM | Accessibility | `app/page.tsx:24` (root cause `app/globals.css:141-146`) | Secondary CTA `<Link href="/cards" className="rounded-md border …">` takes its boundary from `* { @apply border-border }` → `--border: oklch(0.922 0 0)` (`globals.css:70`) = **1.26:1** on `--background`; the `--control-border` (≥3:1) element rule covers only `input, select, textarea, button`, never `a`-styled buttons | Add `border-control-border` to the link's classes (or extend the `globals.css:141` selector list to `a[class*="border"]`), per the project's own rule at `context/ui-tokens.md:28` | The 1px boundary is the only thing identifying this text as a button-styled control beside prose; SC 1.4.11 needs 3:1 for control-identifying visual information, and the project already documented that requirement in its tokens. Filled primary CTA and native controls already comply. |

No cap exclusions.

### Verification

**Passed:**
- `node -e` + Playwright computed-style probe at 1280px: `htmlFontFamily/bodyComputed/h1Computed = "Times"`, `--font-sans` unset on `:root`, `--font-geist-sans` present → confirms finding 1 mechanism.
- Tab-walk (9 stops: skip link → logo → 4 nav links → scope select → search input → Search button): every stop shows a visible focus indicator (`outline-style: auto`, `outline-color: lab(47.8…)`) — ring `oklch(0.55 0 0)` = 4.85:1 on white, ≥3:1 (SC 2.4.11/1.4.11).
- Playwright 320px probe: `scrollWidth == innerWidth == 320`, zero elements overflowing right edge → no horizontal scroll or clipping (SC 1.4.10 at this width).
- Accessibility tree (`home-a11y.yaml`): skip link first, `banner`/`navigation "Main"`/`search`/`main`/`contentinfo` landmarks, all controls named (incl. `Toggle theme: Dark` Label-in-Name pattern), h1→h2 outline, empty `alert` region pre-mounted for live updates.
- Contrast, computed from declared oklch tokens (`Y = L³` for achromatic): `--muted-foreground 0.556` on white = **4.73:1** (≥4.5, incl. 18px hero body); `--ring 0.55` = 4.85:1 (≥3); `--control-border 0.65` = 3.23:1 (≥3, matches `tests/contrast.test.ts` claims); `text-primary-foreground` on `bg-primary` ≈ 14:1; the failing pair (border on "Browse Cards", 1.26:1) is finding 2. Both themes' token blocks present in `globals.css`.
- Design-language rules: all spacing literals on the 4px scale (`px-4 py-16 mt-8 gap-8 mt-16`); weights used 500/600 only, none ≥700; one radius family (`rounded-md`/`rounded-lg` from `--radius: 0.625rem`); all borders 1px; no gradient-text/glassmorphism/emoji-icon signatures.
- Writing checklist pass: verb-first CTAs ("Build a Deck", "Browse Cards"), link text names its destination ("How the site earns"), one voice, no "Click here"/"Oops"/"OK".

**Not verified:** 200% zoom reflow; dark mode on this route (screenshots captured light only — token blocks read and pass, rendering not re-probed); screen-reader announcement behavior beyond the static a11y tree; RTL (route has no mirrored layout).

### Verdict

Block: one HIGH finding remains — the `--font-sans` self-reference (`app/globals.css:10`) renders the entire site in Times instead of the declared Geist; fix that one line and re-probe, then this route clears. The MEDIUM control-boundary finding stays as follow-up work. All seven domains were inspected; none marked Not reviewed.

STATUS: OK

## My decks

### Scope and coverage

**Scope:** the single route `/decks` (My decks) at `http://localhost:3141/decks`, audited **as rendered** in this dev environment, where Clerk keys are absent — so the page renders the no-keys setup branch (`app/decks/page.tsx:32-44`) plus shared layout chrome (header search, theme toggle, footer). The signed-out-with-keys branch (`page.tsx:50-62`) and the signed-in list/EmptyState/search-form branch (`page.tsx:64-160`) were inspected **statically only** — they cannot render here.

**Stack & conventions:** Next.js App Router, Tailwind v4 + shadcn Nova preset, oklch tokens in `app/globals.css`, Geist via `next/font`. Convention documents found in recon: `AGENTS.md`, `context/ui-rules.md`, `context/ui-tokens.md`, `context/ui-registry.md` (no CONTRIBUTING/CODING_STANDARDS). Design-language baseline resolved from the project's own tokens/docs (`context/ui-tokens.md`, `app/globals.css`, Geist named) — Tier A/B rules apply.

**Rendered artifacts** (orientation only): `decks-320.png`, `decks-768.png`, `decks-1280.png`, `decks-dom.html`, `decks-a11y.yaml` in `/private/var/folders/6t/h5gkz3s55pv1_554zqz59_b40000gn/T/opencode/ui-audit-2026-12-27/`. No code finding rests on them.

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | `app/decks/page.tsx:32-160`, `app/layout.tsx`, AX/DOM dumps; live Playwright keyboard walk + rendered contrast measurement at 320px, light and dark | 2 findings (1 HIGH, 1 MEDIUM) |
| Layout | `page.tsx:34,53,67` container classes; header `flex-wrap` in `app/layout.tsx`; live 320px scroll-width check | Clear |
| Writing | Setup/signed-out copy `page.tsx:36-41,55-59`, claim messages `page.tsx:15-19`, EmptyState copy `page.tsx:123-132` vs better-writing error/empty-state rules | Clear |
| Typography | `page.tsx:35,93` type classes, `context/ui-tokens.md` type section; computed sizes from live Playwright run (h1 24px, body/chips 14px) | Clear |
| Colors | `app/globals.css` token pairs; live-measured rendered pairs (lab→luminance): body 4.73:1 light / 7.47:1 dark ✓, code chip 4.34:1 light ✗ / 5.83:1 dark ✓; the failing pair's requirement is reported under its owner, Accessibility | Clear |
| UI | `page.tsx` surfaces (`rounded-md border`, no shadows — deliberate project convention per `ui-registry.md`), focus-ring rendering in live run, hairline `--border`/`--control-border` in `globals.css` | Clear |
| Design language | `design-language.md` rules against `context/ui-tokens.md`, `context/ui-rules.md`, `context/ui-registry.md`, `app/globals.css` tokens + the rendered route (spacing on 4px scale, one family, weights ≤600, hairline borders, `--radius` family) | Clear |

### Findings

| Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- |
| HIGH | Accessibility | `app/decks/page.tsx:38` and `app/decks/page.tsx:39` | `<code className="rounded bg-muted px-1">NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code>` — no text color, so it inherits the paragraph's `text-muted-foreground` onto `bg-muted`; measured live: **4.34:1 at 14px** (light theme), dark 5.83:1 ✓ | Add `text-foreground` to both `code` chips (`rounded bg-muted px-1 text-foreground`) — foreground on muted measures ~18:1 | WCAG 1.4.3 AA needs 4.5:1 for body text; this is an escalation trigger (body text contrast failure). The env-var names are the load-bearing content of this recovery message. The project already solved this exact pair elsewhere by promoting to `text-foreground` — `context/ui-registry.md:27` documents "muted pair measures 4.34:1 on `bg-muted`" |
| MEDIUM | Accessibility | `app/decks/page.tsx:21` (no `metadata` export) | Page renders with the layout fallback `title: "Deck Builder"` (`app/layout.tsx:35`), so this tab is indistinguishable from every other route that doesn't set a title | `export const metadata: Metadata = { title: "My decks" };` — the convention sibling pages already follow (`app/collection/page.tsx:14` `title: "My collection"`, `app/decks/community/page.tsx:15`) | WCAG 2.4.2: the document title doesn't describe this page's topic; harms tab/AT page identification. A project-convention violation too, since six sibling routes set per-route titles |

No findings were excluded by the 15-finding cap.

### Verification

**Passed (live Playwright against `http://localhost:3141/decks`, server on :3141 left running):**
- **Keyboard walk at 320px:** Tab from load visits 11 stops in DOM order — skip link first, then all header links, scope `select`, search input, Search button, theme toggle, footer link — every stop shows a visible `auto 1px` focus outline (ring color lab 47.8 → 4.86:1 on white, ≥3:1 per 1.4.11); wraps through body back to the skip link. No pointer-only or unreachable control found.
- **Rendered contrast measurement** (computed colors converted lab→luminance): body paragraph `text-muted-foreground` on page background 4.73:1 light / 7.47:1 dark ✓; `code` chip 4.34:1 light (fails) / 5.83:1 dark ✓ — the HIGH above.
- **320px reflow:** `documentElement.scrollWidth === clientWidth === 320`, no horizontal scroll; header uses `flex-wrap` and wraps cleanly.
- **AX tree (artifact) + DOM dump cross-check:** one `h1`, `main#main` landmark, skip link targets an existing `id="main"`, all controls named; the trailing unnamed `alert` in the AX dump is **absent from the live DOM** (`querySelectorAll("[role=alert]")` → `[]`) — an empty Next route-announcer region, non-interactive, not a finding.
- **Static:** title-convention check across sibling route metadata exports (grep above).

**Not verified:**
- Signed-in branch (search form, deck list rows, EmptyState, claim message) — not renderable without Clerk keys; reviewed by source reading only.
- 200% zoom / text resize reflow.
- Screen-reader announcement behavior of `role="status"`/`role="alert"` claim messages (code-inspected only).
- Dark-theme keyboard walk (dark checked for contrast only).

### Verdict

Block: one HIGH finding remains — the setup-message `code` chips render at 4.34:1 in light theme (WCAG 1.4.3 AA, escalation trigger) — `app/decks/page.tsx:38-39`. The MEDIUM page-title finding stays in the table as work to do. All seven domains were inspected (Accessibility, Layout, Writing, Typography, Colors, UI, Design language); none are `Not reviewed`.

STATUS: OK

## Build wizard

### Scope and coverage

The review covered the rendered MTG build wizard at `/decks/new`. Keyboard checks covered 16 focus stops with visible focus indicators and arrow-key, Enter, and Escape behavior in the search combobox. The 320px layout fit before and after the tested interactions. The theme toggle and recovery from junk import input were exercised. In a follow-up at 320px, Pokémon mode returned 30 Pikachu matches. Arrow Down and Enter added one card, and the deck showed the expected 59-card shortfall and a Pokémon balance count of one. The document width stayed at 320px. A second 320px run imported `1 Pikachu SVI 138` from a Pokémon deck list, resolved the card, added it to the deck, showed the expected 59-card shortfall, and enabled Save. All 25 import and deck unit tests passed. The import check started in the default Magic builder. The dialog detected Pokémon and added Pikachu, but the Game selection stayed on Magic and the subsequent save submitted a Magic deck. Select Pokémon before importing. With Pokémon selected and Pikachu added through search, Save displayed “Saving failed — try again” against disposable local PostgreSQL using a temporary Neon HTTP adapter. No row was inserted. That local fixture did not verify save; the follow-up below does.

### Findings

| Severity | Location | Finding |
| --- | --- | --- |
| High | `components/deck-builder.tsx:48` | Hovered search-result metadata measured 4.34:1 at 12px. Use the higher-contrast text color already applied to the active result. |
| High | `components/deck-builder.tsx:392` | Importing a Pokémon list in the default Magic builder leaves Game set to Magic and allows a save attempt with the wrong game. Check the detected game before committing the import. |
| Medium | `components/deck-builder.tsx:366`, `:379` | Game and Format selects use 14px text on narrow screens. The project specifies 16px. |
| Medium | `components/legality-flag.tsx:20` | At 320px a truncated legality label relies on a hover tooltip. Allow wrapping or make the full value available to touch and keyboard users. |
| Low | `components/deck-builder.tsx:496`, `:554` | Use tabular numerals for the card counter and input-neutral wording in the empty state. |
| Low | `components/import-dialog.tsx:183` | The status region mounts with its message already present. Screen-reader announcement behavior remains unverified. |

- Pokémon save and share URL (December 28): with Pikachu added via keyboard, Save redirected to `/decks/<id>?edit=<token>`, the detail page rendered h1 "Pokémon save check", and a fresh browser context opening the query-free share path got HTTP 200 with the same heading and a Pokémon badge. The test deck row was deleted from Neon immediately after.

### Verdict

Block on hover contrast and the import game mismatch. Screen-reader behavior and 200% browser zoom remain unverified.

STATUS: PARTIAL RUNTIME COVERAGE

## Community decks

### Scope and coverage

**Route:** `/decks/community` at `http://localhost:3141/decks/community` — report-only, no files edited. **Stack:** Next.js App Router (server component, `searchParams`-driven), Tailwind v4 + shadcn Nova preset, oklch tokens, Geist. **Recon docs:** `context/ui-tokens.md`, `context/ui-rules.md`, `context/ui-registry.md`, `AGENTS.md`. Design-language baseline = project tokens + declared shadcn/Tailwind/Geist (tier 1–2) → reviewed. **Boundary:** this route only. Seeding/publishing prohibited, so zero-published empty state and long-deck-name rendering not exercised live; 768px not interactively re-tested.

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | Live Playwright keyboard walk (21 Tab stops), `decks-community-a11y.yaml`, live search/filter interaction; `app/decks/community/page.tsx`, `loading.tsx` | 2 findings (F1 HIGH, F3 LOW) |
| Layout | `page.tsx` grid/flex, live 320px check (no horizontal scroll, filter form fits), `lib/decks.ts:57` name cap | 1 finding (F2) |
| Writing | All strings in `page.tsx`, `components/ui/feedback.tsx`, empty-state with `q` active; `lib/pricing/index.ts:112` date | 1 finding (F4) |
| Typography | Computed input sizes (`text-base sm:text-sm`), heading outline h1→h2, `tabular-nums`, weights {400,500,600} | Clear |
| Colors | Rendered pairs both themes (theme toggled live): muted 4.73:1, price/link 19.79:1, primary btn 17.16:1, control-border 3.23:1, ring 4.85:1 — pass; placeholder pair fails | 1 (F1 pair, owned by Accessibility) |
| UI | Hover/focus from source, focus-ring walk both themes, `globals.css:134-146` | 1 finding (F5) |
| Design language | `design-language.md` vs tokens/rules: 4px scale, 3 weights, 1px hairlines, single radius family, no shadows/inverse-checks | Clear |

### Findings

| Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- |
| HIGH | Accessibility | `app/decks/community/page.tsx:208` (also `components/site-search.tsx:88`) | `placeholder="Search names…"` with no project rule owning `::placeholder` → renders `--foreground` at 50% alpha → measured **3.71:1** on white input bg | One line in `globals.css` `@layer base`: `::placeholder { color: var(--muted-foreground); }` → 4.73:1; fixes every input at once | SC 1.4.3 AA needs 4.5:1; this placeholder is the field's only visible label (its `<label>` is `sr-only`, `:200`). Dark passes (~5:1); light fails |
| MEDIUM | Layout | `page.tsx:292-293` (cap `lib/decks.ts:57`) | `<div className="flex items-baseline justify-between gap-3"><h2 className="text-base font-semibold">{deck.name}</h2>` — no `min-w-0`/`break-words`; names user-supplied up to 100 chars | Add `min-w-0 break-words` to the h2 (price span already shrink-0) | Unbroken 100-char name gives the flex row a min-content width larger than the card → overflows the card, can push past viewport at 320px. Source finding from declared values |
| LOW | Accessibility | `page.tsx:146,170` | `aria-label` on generic-role `<span>` filter wrappers — tree shows links flat, no group node | Delete both aria-labels (link texts self-describe), or wrap `role="group"` | ARIA naming on generic elements not reliably exposed — dead code; remove ARIA rather than add it |
| LOW | Writing | `page.tsx:221` | `EmptyState message="No decks match these filters."` when `q` yields nothing | Name the query + exit: `No decks match “{q}”.` with link back to unfiltered list; "filters" only when a facet is set | Filtered empty state should name query and offer next step; "filters" misnames a text search |
| LOW | UI | `page.tsx:313` (also `:138`) | Primary CTA no `hover:` variant — no pointer feedback | Add `hover:bg-primary/90` | Every peer control carries hover feedback per `ui-registry.md`; the primary action alone does nothing |

No findings excluded by the cap.

### Verification

Passed:
- Keyboard walk (21 stops): skip link first; every product control shows computed focus indicator. Only ringless stop = NEXTJS-PORTAL dev overlay.
- Search read-only: typed query → `?q=` → EmptyState rendered.
- Filters read-only: "Magic" → `?game=mtg`, `aria-current` correct, `q` threaded through filter hrefs (stale-URL first pass discarded, re-tested with `waitForURL`).
- Contrast light: muted 4.73, price/link 19.79, primary 17.16, border 3.23, ring 4.85 — pass. **Placeholder 3.71 — fails** (F1). Header search input identical pair.
- Dark mode toggled live: all pairs re-measured — pass (placeholder ~5:1).
- 320px: no horizontal scroll; filter row + form fit.
- A11y tree: one h1, h2 per card, all controls named, skip link, role=status empty state.

Not verified: zero-published empty state (source-only, seeding prohibited); long deck-name overflow (needs 100-char seed); 768px interactive pass; SR announcements; iOS input zoom.

### Verdict

Five findings: one HIGH (placeholder contrast fails SC 1.4.3 as field's only visible label), one MEDIUM (unbreakable names can overflow at 320px), three LOW. Fixing F1 with a single `::placeholder` base rule clears the blocker.

Block:

STATUS: OK

## Deck gallery

### Scope and coverage

**Scope:** the single route `/decks/gallery` at http://localhost:3141/decks/gallery (server: adopted read-only). Surfaces reviewed: `app/decks/gallery/page.tsx`, `app/decks/gallery/loading.tsx`, `components/gallery-index.tsx` (filter group + deck cards), plus shared header/footer chrome. Out of scope: `/decks/new?gallery=…` targets, other routes.

**Stack:** Next.js App Router, Tailwind v4, shadcn/ui Nova preset, oklch tokens, Geist, `--radius: 0.625rem`.

**Convention docs found:** `AGENTS.md`, `context/ui-tokens.md`, `context/ui-rules.md`. `context/ui-registry.md` located but not read (28 KB, over one-read limit).

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | `decks-gallery-a11y.yaml`, `decks-gallery-dom.html`, `components/site-search.tsx:92`, `components/gallery-index.tsx:80-99`, Playwright tab walk (9 stops) | 1 finding (HIGH) |
| Layout | `gallery-index.tsx:41-64,105`, `gallery/page.tsx:53`, Playwright 320px probe (`scrollWidth == innerWidth == 320`, every `article` fits) | Clear |
| Writing | `gallery/page.tsx:12-14,56-61`, `gallery-index.tsx:62,103`, a11y-tree link list | 2 findings (1 MEDIUM, 1 LOW) |
| Typography | `gallery-index.tsx:43,46,57`, `gallery/page.tsx:55-62`, `loading.tsx` | Clear |
| Colors | Declared token pairs: muted-fg/bg 4.73:1, primary-fg/primary 17.16:1, control-border 3.23:1, ring 4.85:1; live computed styles on CTA + filter buttons | Clear (light; dark Not verified) |
| UI | `globals.css:136-145` base rules, live focus probe (browser `outline: auto`), hover classes, `loading.tsx` skeletons | Clear |
| Design language | `design-language.md` vs baseline 1 (tokens, ui-rules, globals.css) + rendered DOM: 4px scale, one radius family, weights 400/500/600, 1px hairlines, no AI-slop | Clear |

### Findings

| Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- |
| HIGH | Accessibility | `components/site-search.tsx:92` | `<button type="submit" className="sr-only">Search</button>` | Give it the skip link's pattern: `sr-only focus:not-sr-only focus:absolute focus:left-4 …`, or drop the button for the visible affordance | Escalation trigger: keyboard-reachable control with no visible focus indicator. Tab walk: stop 9 focused this button at 1×1px clipped box — focus visibly disappears (WCAG 2.4.7). Shared chrome, repeats on every route |
| MEDIUM | Writing | `components/gallery-index.tsx:62` | `Open a copy in the builder` — rendered six times, one per card | `Open {deck.name} in the builder` | Six identical link texts on one page; SR/keyboard users navigating by links get six indistinguishable entries — generic link label breaks as soon as it appears twice |
| LOW | Writing | `gallery-index.tsx:103` | `<EmptyState message="No decks match this filter." />` | Add a "Show all" action calling `setFilter("all")` | Empty state names the problem but offers no way out; the filter that caused it is the exit. Currently unreachable → LOW |

3 of 3 findings reported; none excluded.

### Verification

Passed:
- A11y tree: one h1, per-card h2s, landmarks, skip link first, filter `role="group"` with `aria-pressed`, all card CTAs real `<a href>`, all names present.
- Tab walk (9 stops, 320px): stop 7 search input, stop 8 scope select... stop = `sr-only` Search button at 1×1px (the HIGH).
- 320px: `scrollWidth == 320 == innerWidth`; all six articles fit; price row (shrink-0, 169px) fits beside h2 without clipping.
- Contrast declared oklch (light): body 19.79, muted-fg 4.73, on-primary 17.16, control-border 3.23, ring 4.85 — thresholds met.
- Live styles: unselected filter border → `--control-border` ~3.23:1; focused filter shows `outline: auto 1px`; CTA `bg #171717 / text #fafafa`.

Not verified: SR announcements (tree read only); dark-mode rendered contrast (token block present, render not probed); touch hover states.

Out-of-domain note: card prices render "≈ $1077.68" for Standard decks (`page.tsx:40-43`) — possible pricing-data correctness issue for a general code review, not an interface finding.

### Verdict

Block: one HIGH — `sr-only` search submit takes keyboard focus invisibly (`components/site-search.tsx:92`); the skip link's `focus:not-sr-only` pattern already exists in the project. Two Writing findings stay as work. All seven domains inspected.

STATUS: OK

## Deck detail

### Scope and coverage

**Scope:** exactly one route — `/decks/00000000-0000-4000-8000-000000000003` (deck detail, read-only view) at `http://localhost:3141/decks/00000000-0000-4000-8000-000000000003`. Surfaces reviewed: root layout chrome (`app/layout.tsx`), `app/decks/[id]/page.tsx`, rendered children `DeckStats`, `LegalityChip`, `ShareButtons`, `ExportButtons`; `PublishControlsSlot` renders null (no Clerk keys), `DeepAnalysis`/upsell render null (billing off) — inspected in code but not rendered. Report-only; no files edited, dev server untouched.

**Convention documents found:** `context/ui-tokens.md`, `context/ui-rules.md`, `context/ui-registry.md`, `AGENTS.md`. Token map from `app/globals.css:52-90`.

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | a11y tree dump (55 lines), DOM dump, Playwright tab walk (14 stops) + focus computed styles, `app/layout.tsx:44-49,100`, `components/share-buttons.tsx:54`, `components/legality-chip.tsx:24` | 1 finding |
| Layout | `app/decks/[id]/page.tsx:151-216`, Playwright overflow probe at 320px (`scrollWidth === 320`), screenshots 320/768/1280 | 1 finding |
| Writing | `page.tsx:33-47,101-103,246-276`, `components/deck-stats.tsx:58-60`, `lib/validation/index.ts:41,112`, `components/deck-builder.tsx:381` | 2 findings |
| Typography | type scale/weights, `tabular-nums` on prices/counts/odds, `ui-tokens.md:35-40`, headings h1→h2×3 (no skips) | Clear |
| Colors | rendered pairs measured in both themes via computed `lab()`; `tests/contrast.test.ts` run (5 passed); `globals.css:52-131` | Clear |
| UI | button/surface consistency across `share-buttons.tsx:45-46`, `export-buttons.tsx:36,43,50`, `page.tsx:284`, `globals.css:134-146`; hover gating; computed focus styles | Clear |
| Design language | `design-language.md` vs project tokens + declared Geist/shadcn Nova; screenshots | Clear |

### Findings

| Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- |
| HIGH | Writing | `components/deck-stats.tsx:59` | `<p className="border-b px-4 py-3 text-sm text-success">✓ Standard-legal</p>` | Build from the `format` prop: `✓ {format…}-legal` — the pattern `lib/validation/index.ts:112` already uses | Success state asserts *Standard* legality for any format; `MTG_FORMATS = ["standard","pioneer","modern"]` and the builder offers all three — a legal Pioneer/Modern deck shows a false "✓ Standard-legal" verdict, misleading users about the product's core claim |
| HIGH | Layout | `app/decks/[id]/page.tsx:153`, `:204-210` | h1 `truncate` + `title={deck.name}`; card rows `block truncate` with no `title` at all | Let names wrap (or clamp 2 lines); add keyboard-reachable reveal | Escalation trigger: truncated content, no way to reach full value. Verified at 320px: h1 box 125px renders "Seed Pub…"; `title` is pointer-only; arbitrary-length Scryfall card names clip with no reveal |
| LOW | Accessibility | `page.tsx:252,274`, `components/deck-stats.tsx:59` | Glyph embedded raw in strings (`✓` mid-sentence) | `<span aria-hidden="true">✓</span>` + word, as `legality-chip.tsx:24` does | Project's own documented glyph convention (`ui-registry.md`); SR may announce punctuation mid-sentence |
| LOW | Writing | `page.tsx:46` (via `:102`) | `"Something went wrong. Try again."` | Name the failed action, e.g. "Couldn't complete that publish action. Try again." | Flagged oops-style error; unknown `pub` codes fall through to it, can describe a failure the user never attempted |

No findings excluded by the cap.

### Verification

**Passed:**
- Tab walk at 320px (14 stops): every stop native control with non-empty accessible name; computed outline auto in `--ring` color on every stop.
- Reflow 320px: `scrollWidth === 320`, no horizontal scroll.
- Contrast from rendered `lab()` values, light/dark: destructive 4.74/7.05, muted xs 4.73/7.63, primary links 17.9/15.7, h1 19.8/18.8 — all pass.
- `npx vitest run tests/contrast.test.ts` → 5 tests passed.
- DOM: 0 imgs without alt; thumbnails decorative `alt=""` with name adjacent; headings h1→h2×3 no skips; landmarks + skip link first.
- A11y tree: all buttons/links named incl. "Show QR" aria-expanded, theme toggle Label-in-Name, TCGplayer sr-only "(opens in new tab)".

**Not verified:** 200% text-only zoom; real SR run; `--success` token at runtime (this deck has 1 issue, no success element rendered); `PublishControls`/`DeepAnalysis` rendered states (null in this env). A11y dump empty `- alert` not reproducible in DOM/curl — dismissed as capture artifact.

### Verdict

Block: two HIGH findings — hardcoded "✓ Standard-legal" misstates format legality (`components/deck-stats.tsx:59`), and deck/card names truncate at 320px with no keyboard-reachable way to full value (`page.tsx:153,204-210`). All seven domains inspected; Typography, Colors, UI, Design language Clear.

STATUS: OK

## Deck editor

### Scope and coverage

**Scope:** single route — `/decks/00000000-0000-4000-8000-000000000003/edit?edit=<redacted>` (Deck edit → `app/decks/[id]/edit/page.tsx` + `components/deck-builder.tsx` and children `deck-stats.tsx`, `legality-chip.tsx`, `legality-flag.tsx`, `import-dialog.tsx`, `ui/feedback.tsx`, rooted by `app/layout.tsx`), at http://localhost:3141. Report-only: no files edited; card adds/removes UI-state only, save/publish never clicked. Rendered artifacts orientation; every finding cites source, re-confirmed live.

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | `deck-builder.tsx` (combobox/listbox/labels/live regions), `app/layout.tsx:44-96`, `feedback.tsx`; Playwright keyboard walk (14 stops), skip-link first-Tab, Escape/Enter/arrow combobox model | 1 finding (MEDIUM) |
| Layout | `deck-builder.tsx:336-592`, `edit/page.tsx:25`, `ui-rules.md:15-17`; Playwright 320px reflow + truncation measurement | 1 finding (HIGH) |
| Writing | Copy in `deck-builder.tsx`, `import-dialog.tsx`, `feedback.tsx`, `deck-stats.tsx` | Clear |
| Typography | `ui-tokens.md:39` input rule, input/select classes, computed font sizes at runtime | 1 finding (MEDIUM) |
| Colors | `globals.css` token pairs, `tests/contrast.test.ts` 5/5, Playwright-measured rendered pairs light + dark | Clear |
| UI | states (hover/focus/disabled/loading/empty), radius family, compiled `@media (hover: hover)` check | Clear |
| Design language | `design-language.md` vs baseline 1 (project tokens/docs) and baseline 2 (declared Geist + Tailwind/shadcn norms) | Clear |

### Findings

| Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- |
| HIGH | Layout | `components/deck-builder.tsx:565-566` (same at `:73-74` ResultRow) | `<span className="block truncate text-sm">{entry.name}</span>` / subtitle same — clipped at 320px, no `title`, link or expand | Wrap name in `Link` to the card's detail page (pattern card tiles already use per `ui-registry.md`) + `title={entry.subtitle}` | Escalation trigger: truncated content, no way to full value. Measured at 320px: "Chandra, Torch of Defiance" clipped 143/155px, subtitle 143/177px, `title: null` both; detail view exists but row never reaches it. Sighted users cannot read the card's own identity |
| MEDIUM | Accessibility | `components/deck-stats.tsx:50` (and `:58`), `feedback.tsx:42` | `<ul aria-live="polite">` mounts only when `issues.length > 0`, already carrying text; `EmptyState` `role="status"` also mounts with text | One persistent empty live region per pane, update text (pattern `deck-builder.tsx:407` search status already follows) | Region mounted with its text is unreliable; SR users may miss the deck flipping legal↔illegal — the instant-feedback contract `ui-rules.md:32` promises |
| MEDIUM | Typography | `deck-builder.tsx:366`, `:379` | Game/Format selects `text-sm` — computed 14px every viewport | `text-base sm:text-sm`, matching search input `:353` and `ui-tokens.md:39` | Inputs never below 16px on mobile (iOS focus-zoom); same screen does it right for text inputs — the two selects are the exception |

No findings excluded by the cap.

### Verification

**Passed:**
- goto → 200, h1 "Edit Deck"; seeded deck 8 cards/6 rows, chip "✗ 1 issue" with title.
- Combobox model: type → ArrowDown → Enter → Escape: listbox 67 options, aria-expanded, aria-activedescendant, status "67 cards found.", Enter 8→9, Escape empties list.
- Fresh-load Tab: skip link first, visible outline; 14-stop walk every control shows UA outline in `--ring` ≥3:1; all controls reachable with full-name aria-labels.
- Import disclosure aria-expanded toggle works; textarea labelled.
- Rendered contrast pixel-read light/dark: muted 4.74, destructive 4.77, primary 17.18, borders 3.23; dark 6.38/7.13 — all pass; vitest contrast 5/5.
- 320px reflow scrollWidth == 320; truncation probe confirms HIGH (deck rows) + title-free truncation in ResultRow.
- Empty deck: save row hides per `lib/decks.ts:73`, empty state points forward — not reported.
- Compiled CSS: every `:hover` under `(hover: hover)`; no animate-*; no weight >600 in route chrome.
- Design language: Tailwind/`--radius` family (concentric outer rounded-lg + p-2 = inner rounded), 1px hairlines, weights 500/600, glyph set documented in ui-registry.

**Not verified:** SR announcement timing (no SR run — live-region finding source-confirmed); iOS Safari input zoom (Playwright can't trigger — select finding is stated-convention violation with computed 14px); 200% text zoom; server states below `notFound()` (wrong token) — untested by design.

### Verdict

Block: one HIGH — deck-row name/subtitle clipped at 320px with no way to reach the full value (`deck-builder.tsx:565-566`). Two MEDIUM stay as work. All seven domains inspected; none Not reviewed.

STATUS: OK

## Deck history

### Scope and coverage

**Scope:** single route audit (report-only, no files edited) of `/decks/00000000-0000-4000-8000-000000000003/history` — the rendered env-gated 404 state (`app/decks/[id]/history/page.tsx:47` `if (!billingConfig()) notFound()`; confirmed `404` over HTTP) plus the gated UI code paths read statically: Pro upsell (`page.tsx:64-77`), versions list (`versions-list.tsx`), empty state (`page.tsx:111` → `components/ui/feedback.tsx:34`), restore messages (`page.tsx:19-23,102-107`), ownership-denied 404 (`page.tsx:55`), and the shared 404 it renders (`app/not-found.tsx`).

**Stack/conventions:** Next.js App Router, Tailwind v4 + shadcn Nova preset (oklch, `--radius: 0.625rem`), Geist via `next/font`. Convention docs found: `context/ui-tokens.md`, `context/ui-rules.md`, `context/ui-registry.md`, `AGENTS.md`; design-language baseline = project tokens + declared Geist (resolution 1–2 → found).

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | `deck-history-a11y.yaml` artifact; `app/not-found.tsx`; `page.tsx:102-107` roles; `feedback.tsx:17,42` roles; `layout.tsx` skip-link/landmarks | Clear (focus/keyboard live: Not verified) |
| Layout | `page.tsx:84-92` header row; `not-found.tsx:5-10`; DOM artifact at 320/768/1280 capture | 1 finding |
| Writing | `page.tsx:19-23,69-71,99-100`; `not-found.tsx:8`; "See Pro" convention per `ui-registry.md` | Clear |
| Typography | `app/globals.css:10,12,151`; `app/layout.tsx:14-21`; served CSS chunk fetched from :3141 | 1 finding |
| Colors | `globals.css:52-131` tokens; `ui-tokens.md:17-29` declared ratios; message rows carry text + `alert`/`status`, not color alone | Clear (in-browser contrast: Not verified) |
| UI | `versions-list.tsx:34` Restore control + `globals.css:141-146` control-border/ring; `feedback.tsx`; `not-found.tsx` primary button; registry patterns | Clear |
| Design language | `design-language.md` rules vs `globals.css`, page markup, capture at 3 widths (spacing 4px scale, ≤3 weights, hairline borders, radius family, neutral+one accent) | 1 finding (shared root cause with Typography; MEDIUM cap) |

### Findings

| Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- |
| MEDIUM | Typography | `app/globals.css:10` (with `:12`, `:151`) | `--font-sans: var(--font-sans);` — circular self-reference in `@theme inline`, so `html { @apply font-sans }` compiles to `font-family: var(--font-sans)` with no fallback; `--font-geist-sans` (defined on `<html>` by `layout.tsx:15`) is never consumed — while the mono line at `:11` correctly maps `var(--font-geist-mono)` | `--font-sans: var(--font-geist-sans);` | The var is guaranteed-invalid at computed-value time, so the root element falls to the UA default font and the whole site renders in default serif instead of the declared Geist — violating the project's own convention (`ui-tokens.md:37`, `ui-rules.md:9`) on every route; one line fixes all of them. Design-language secondary: the declared design language never applies, and the render shows the default-UA-look inverse check. |
| MEDIUM | Layout | `app/decks/[id]/history/page.tsx:84` (with `:85`, `:88`) | `<div className="mb-4 flex items-baseline justify-between gap-4">` — no wrap; h1 `truncate` + `title={deck.name}`, link group `shrink-0` | Add `flex-wrap` to the row (the `shrink-0` links wrap to their own line, the h1 gets full width), consistent with the wrap-don't-truncate decision already made for version names at `versions-list.tsx:19-21` | From declared values: at 320px the content box is 288px and the two `shrink-0` links need ~230px, leaving the deck-name heading an ellipsis stub; the full value then hangs only on a hover-only `title`, which keyboard users cannot reach. Content the heading exists to show is effectively hidden at the narrowest supported width. |

No HIGH escalation triggers confirmed. No findings excluded by the cap.

### Verification

**Passed:**
- `curl` → `404`; gate at `page.tsx:47` confirmed as cause.
- Rendered not-found state inspected via `deck-history-dom.html` (`<main>` matches `app/not-found.tsx` markup) and `deck-history-a11y.yaml`: skip link, `h1 "Page not found"`, four named links, banner/nav/contentinfo landmarks all present and named.
- Fonts traced end-to-end: served CSS chunk fetched from :3141 contains `:root, :host { --font-sans: var(--font-sans) }` (single occurrence, circular) and `html { font-family: var(--font-sans) }` (no fallback), while `--font-geist-sans: "Geist", "Geist Fallback"` is defined but has zero consumers. Screenshots at 320/1280 corroborate serif rendering (corroboration only — the finding cites `globals.css:10`).
- Static reads: `page.tsx` (all states), `versions-list.tsx`, `actions.ts` (restore saves current contents first — no destructive-without-undo trigger), `feedback.tsx`, `not-found.tsx`, `globals.css`, `layout.tsx`, `ui-tokens.md`, `ui-rules.md`, `ui-registry.md`, `design-language.md`.
- The trailing empty `alert` in the a11y tree and the red "1 Issue" pill in the captures are the Next.js dev overlay, not app code — excluded.

**Not verified (env-gated — route renders 404 here):** live rendering of the Pro upsell, versions list, EmptyState, restore message flow; focus rings/keyboard behavior on the Restore and link controls; the 320px header squeeze (source-derived from declared values only); dark-mode rendering; contrast re-measured in-browser (declared token values reviewed instead).

### Verdict

Approve: no HIGH findings remain. Two MEDIUM findings to do — the systemic `--font-sans` self-reference (whole-app typography) and the 320px history-header squeeze. All seven domains inspected; live gated states, keyboard/focus interaction, dark mode and in-browser contrast are **Not verified** as stated above.

STATUS: OK

## Compare deck versions

### Scope and coverage

| Field | Value |
| --- | --- |
| Route | `/decks/00000000-0000-4000-8000-000000000003/history/diff` (Compare versions) |
| Boundary | env-gated by billingConfig() (page.tsx:104), renders 404 in this environment. Real UI audited statically. Runtime Not verified. Report-only: no files edited. |

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | deck-history-diff-a11y.yaml + 404 DOM; static page.tsx review; globals.css:136-149; layout skip link/main | Clear — focus-visible on real UI Not verified |
| Layout | page.tsx form/header/diff branches; 320/768/1280 screenshots (404 only) | 3 findings |
| Writing | page.tsx:31-219 strings + app/not-found.tsx | 1 finding |
| Typography | page.tsx sizes/weights vs ui-tokens.md:37-40 | 1 finding |
| Colors | light-theme oklch pairs: muted-fg 4.73:1, success 4.99:1, destructive 4.76:1, control-border 3.23:1, ring 4.85:1, primary-fg/primary 17.16:1 — all pass | Clear — dark theme Not verified |
| UI | page.tsx surfaces; 768px 404 screenshot | Clear — hover/focus states Not verified |
| Design language | design-language.md vs baseline (ui-tokens, ui-rules, globals.css): 4px scale, ≤3 weights, 1px borders, one radius family, no hardcoded colors, no AI-slop | Clear |

### Findings

| Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- |
| HIGH | Writing | `app/decks/[id]/history/diff/page.tsx:213` | `<p role="status">That version no longer exists.</p>` | Add recovery: "Choose another version above, or go back to history." | Error names no way to recover (better-writing escalation trigger); fires on stale ?from/?to links |
| MEDIUM | Layout | `page.tsx:69` | `<span className="min-w-0 truncate">{c.name}</span>` | Let names wrap or provide a keyboard- and touch-accessible way to read them | Truncated core content has no way back |
| MEDIUM | Layout | `page.tsx:177-199` | select with 40+ char option labels, no width cap | max-w-full + shorter option labels | Native select sizes to widest option; risks overflow at 320px |
| MEDIUM | Typography | `page.tsx:181,195` | text-sm (14px) inputs at all viewports | text-base sm:text-sm | 16px input rule (ui-tokens.md:39); iOS focus zoom |
| LOW | Layout | `page.tsx:158` | h1 truncate + hover-only title | Keyboard-reachable full name | title tooltips exclude keyboard/touch |

### Verification passed
- Route renders 404 as designed (env gate confirmed source + render)
- 404 a11y: skip link first, landmarks, 5 named recovery links, no unnamed controls
- Source inspection shows the ownership-denied branch returns 404
- All static state branches walk clean (empty <2 versions, identical selection/content, Pro upsell)
- Light-theme contrast pairs all pass; no outline-none; selects labelled

### Not verified
- All interactive states of real UI (env-gated); 320px select overflow runtime-dependent; dark-theme pairs

### Verdict
Block: page.tsx:213 before shipping. Coverage caveats: interactive/real-UI axes Not verified (env-gated), dark theme Not verified.

STATUS: STATIC REVIEW ONLY

## Card catalog

### Scope and coverage

**Scope:** single route `/cards` (Card Catalog) at `http://localhost:3141/cards` — the MTG and Pokémon variants of `app/cards/page.tsx` (dense GET filter form: query, game, type/exclude, color identity, set, rarity, USD range, plus HP for Pokémon; results grid, count line, empty/error states, pagination). **Excluded:** child routes `/cards/syntax` and `/cards/[game]/[id]` (separate screens), header/footer chrome (shared, reviewed elsewhere). **Stack:** Next.js App Router, Tailwind v4, shadcn Nova preset, oklch tokens, Geist. **Convention docs:** `context/ui-tokens.md`, `context/ui-rules.md`, `context/ui-registry.md`, `AGENTS.md` (loading-state rules), plus existing `research/ux-debt-self-audit/findings.md`. **Mode:** route audit — report-only, no files edited. Rendered artifacts orientation-only; every finding cites source, confirmed by live Playwright probes.

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | `app/cards/page.tsx:234-444,485-519`; a11y tree (`cards-a11y.yaml`); Playwright tab-walk (10 stops) + focus probes on `#f-type` and result tiles; empty/error state in `feedback.tsx:17,42` | 2 findings (LOW) |
| Layout | `page.tsx:220-285,485`; Playwright at 320px (bare + filtered): `scrollWidth 320 = innerWidth`, no form control offscreen; responsive grid `grid-cols-2→3→4` | Clear |
| Writing | `page.tsx:213-217,446-479`; EmptyState/ErrorState copy; live empty state "No cards found for “xyzzyqqqnope”." | 1 finding (LOW) |
| Typography | `page.tsx:240-441`; computed sizes at 375px: `q` 16px, `#f-type` 16px, `usdMin` 16px, **game select 14px**; weights 400/500/600; `ui-tokens.md:39` | 1 finding (MEDIUM) |
| Colors | `globals.css:60-131`; `tests/contrast.test.ts` 5/5 pass; rendered control border ≈ `--control-border`; one filled primary; LegalityFlag carries words not just color | Clear |
| UI | Tile/filter-box radius + padding measured live (outer 10px, inner 4px, p-2, 1px border); hover gated under `(hover: hover)`; focus ring `--ring` | 1 finding (LOW) |
| Design language | Baseline: project tokens → design-language tiers; 4px scale, ≤3 weights, hairline borders, one accent, no inverse-check fingerprints; radius formula reported under UI | Clear |

### Findings

| Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- |
| MEDIUM | Typography | `app/cards/page.tsx:246` | `<select name="game" className="... text-sm">` — computed **14px** at 375px | `text-base sm:text-sm` — matching sibling filters in the same form (`:271,298,329` all already do) | iOS Safari zooms for sub-16px controls; project's own token doc mandates `text-base sm:text-sm` (`ui-tokens.md:39`). Verified 14px here vs 16px on siblings — inconsistent inside one form |
| LOW | UI | `app/cards/page.tsx:490,493` (registry'd shared tile) | Tile `rounded-lg` = 10px outer, image box `rounded` = 4px inner, `p-2` = 8px, border 1px → outer ≠ 4+8+1 (needs 13px) | Give tile concentric outer step (`rounded-xl`, 14px) or drop inner radius | Apple concentric-radius formula is Tier A (design-language.md:42, better-ui surfaces); nested corners read misaligned; this tile is the pattern every card grid reuses |
| LOW | Accessibility | `page.tsx:259-262` (Pokémon twin `:375-379`) | Filter cluster introduced by plain `<span>Filters</span>` — a11y tree flat, no group boundary | `<fieldset><legend>Filters</legend>…` (or `role="group"` + `aria-labelledby`) | APG group semantics (recommendation — no WCAG A/AA broken, every control individually labeled); SR users navigating by controls lose the "set belongs together" boundary |
| LOW | Accessibility | `page.tsx:496` | `<Image alt={card.name}>` while card name renders as visible text at `:509-514` | `alt=""` — adjacent name/type text already carries the info | Each result announces its name twice inside one link; artwork decorative in this layout |
| LOW | Writing | `page.tsx:476` | `` {total} card{total === 1 ? "" : "s"} `` | One message with `Intl.PluralRules` | Hand-rolled plural fails in languages with 2+ plural forms |

No HIGH findings; none excluded by the cap.

### Verification

**Passed:**
- Bare `/cards`: title "Card Catalog — Deck Builder"; tab-walk 10 stops all show outline auto in ring color; computed sizes at 375px → game select 14px (finding 1); 320px no horizontal scroll bare or filtered; filter submit → full GET query, "6303 cards · Page 1 of 37", Clear-filters present; query composition works; empty state `role="status"` names the query (first Clear-filters probe was a race — re-run with `waitForURL` passed).
- `?q=lightning` → 67 tiles, 0 broken / 31 pending (lazy below fold — observed); tile + `#f-type` keyboard focus show ring outline; Pokémon variant → "246 cards · Page 1 of 6", no price filter (matches `:374-376`); at 320px with facets, no control crosses viewport.
- Radius measurements — tile 10px / p-2 8px / image 4px (finding 2); filter inputs 8px on `--control-border`; Search button filled `--primary`.
- `npx vitest run tests/contrast.test.ts` → **5/5 pass**.
- A11y tree: every filter control role + name (searchbox, comboboxes, textboxes, spinbuttons, checkbox); skip link + landmarks present.

**Not verified:** SR announcement behavior (tree read, not heard); 200% zoom (320px checked instead); pagination click-through (source + count line inspected); dark-mode rendered spot-check (token tests only); error-state render path (source inspected, failure not induced).

### Verdict

Approve: no HIGH findings. One MEDIUM (game select below 16px on mobile) and four LOW stay as work; every domain inspected — none `Not reviewed`.

STATUS: OK

## Search syntax

### Scope and coverage

| Field | Value |
| --- | --- |
| Route | `/cards/syntax` (query syntax guide) — http://localhost:3141/cards/syntax |
| Scope | Single documentation route: full page at 320/768/1280 px, light + dark token pairs, keyboard entry, heading/landmark structure, both tables, all copy |
| Stack | Next.js App Router, Tailwind v4, shadcn Nova preset, oklch tokens, Geist + Geist Mono |
| Convention docs | `context/ui-tokens.md`, `context/ui-rules.md`, `context/ui-registry.md`, `context/code-standards.md`, `AGENTS.md`; design-language baseline = project tokens → found |
| Boundary | Read-only audit; no files edited. Artifacts orientation only; every code finding cites source |

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | `app/cards/syntax/page.tsx`, `app/layout.tsx` (via a11y tree), Playwright keyboard check at 3 widths, `cards-syntax-a11y.yaml` | 1 finding (LOW) |
| Layout | `page.tsx:28`, Playwright overflow probe at 320/768/1280, group spacing | Clear |
| Writing | All copy `page.tsx:4-123`, destination title `app/cards/page.tsx:28` | 1 finding (LOW) |
| Typography | Computed font/measure via Playwright (7 paragraphs, headings, code), `page.tsx:18,28,30,36,75` | 2 findings (1 MEDIUM, 1 LOW) |
| Colors | Contrast from declared tokens light + dark for every pair this route renders | Clear |
| UI | `page.tsx:40,79,120`, focus-ring check on first Tab, radius/border/shadow inventory | Clear |
| Design language | `design-language.md` vs `app/globals.css`, `context/ui-tokens.md`, route source | Clear (measure rule reported under Typography) |

### Findings

| Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- |
| MEDIUM | Typography | `app/cards/syntax/page.tsx:28` | `max-w-3xl px-4 py-8` — paragraphs render 736px wide, measured 127–137 chars/line at 1280px | `max-w-prose` (65ch); tables/headings keep filling the column | Long-form text capped at 60–75ch; at ~130ch the eye loses its line on a route that exists to be read |
| LOW | Typography | `app/cards/syntax/page.tsx:30` (also `:37,:70,:76,:105,:112`) | `text-sm text-muted-foreground` — all six body paragraphs at 14px | Drop `text-sm` for 16px default body; keep it only for inputs per `ui-tokens.md:39` | Long-form body starts at 16px; prose is reading content, not UI chrome |
| LOW | Accessibility | `app/cards/syntax/page.tsx:45,84` | `<table>` with bare `<td>` cells (`Row` `:15-24`); a11y tree: no `columnheader` | First cell as `<th scope="row">` in `Row` | WCAG 1.3.1: column navigation can't announce "token" vs "means" |
| LOW | Writing | `app/cards/syntax/page.tsx:31,113,120` | Destination called "Card search" twice and "the catalog" once, actual title "Card Catalog" | One term — "card catalog" — for all three | One vocabulary: two names for one destination confuse readers |

No HIGH triggers; none capped.

### Verification

Passed:
- Overflow probe at 320/768/1280: no horizontal scroll; both tables render 288px at 320 (fit).
- First Tab → skip link with visible outline; landmarks banner/navigation/main/contentinfo; one h1, three h2.
- Contrast light: fg/bg 19.80:1, muted-fg/bg 4.74:1, fg/muted 18.16:1; ring 4.88:1, control-border 3.23:1. Dark: muted-fg 7.66:1, fg/muted 14.5:1. All pass.
- Type metrics: h1 24/600, h2 20/600, body 14/20 lh 1.43, code 12 Geist Mono; weights 400/600/700 = 3; measure 127–137ch (the MEDIUM).
- Token/rule sources read; code-chip pattern matches existing usage elsewhere (consistent).

Not verified: live SR announcement of tables; rendered dark screenshot (computed from tokens); link hover (no rule defined).

### Verdict

Approve: no HIGH findings. Four findings (1 MEDIUM, 3 LOW) stay as work — reading-measure cap first. All seven domains inspected; none Not reviewed.

STATUS: OK

## Card detail

### Scope and coverage

- **Scope:** single route — card detail `/cards/mtg/3c2d8b09-8694-45ab-be01-f8dc17378cf0` at `http://localhost:3141/...` (source: `app/cards/[game]/[id]/page.tsx`), including its loading and error states and the shared chrome it renders inside (`app/layout.tsx`).
- **Stack:** Next.js App Router (React Server Components), Tailwind v4, shadcn Nova preset, oklch tokens in `app/globals.css`, Geist/Geist Mono via `next/font`, radius `--radius: 0.625rem`.
- **Convention docs found:** `AGENTS.md`, `context/ui-tokens.md`, `context/ui-rules.md`, `context/ui-registry.md`, `context/code-standards.md`. No `CONTRIBUTING.md`/Storybook/interface ADRs found in recon.
- **Boundary:** one route only; other audited routes are out of scope. API-supplied card copy (Scryfall names, oracle text) reviewed only as rendered. The error and loading states were reviewed from source, not observed live (the Scryfall fetch succeeded on every probe) — marked Not verified below.

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | `app/cards/[game]/[id]/page.tsx:97-149,261-269`, `app/layout.tsx:34-42,73-76`; live a11y tree (`card-detail-a11y.yaml`); Playwright tab-order probe (11 stops, computed outline) | Clear |
| Layout | `page.tsx:98-111,254-255`; Playwright 320px probe (`scrollW 320`, `innerW 320`, zero clipped elements); `app/cards/loading.tsx` | Clear |
| Writing | `page.tsx:68-80,259,267,272`; `lib/commerce/tcgplayer.ts:20`; `lib/validation/index.ts:155-176`; no i18n catalogue exists (English hardcoded) | Clear |
| Typography | `page.tsx:113,256-258`; `app/globals.css:41` (`--font-sans`); weight audit of the route (400/500/600 only); `tabular-nums` usage at `page.tsx:217` | 1 finding (LOW) |
| Colors | `app/globals.css:41-134`; contrast computed from declared oklch tokens for every text pair on this route, light and dark (measured: success/white 5.00, destructive/white 4.77, muted-fg/white 4.74, primary-fg/primary 17.18, dark success/bg 8.48, dark destructive/bg 6.85, dark muted-fg/bg 7.66, ring/white 4.88) | Clear |
| UI | `page.tsx:261-269` vs `components/ui/button.tsx:11-14` (project Button: `hover:bg-primary/80`, `focus-visible:ring-3`, `rounded-lg`); hover/active states read from source; live focus computed style | 1 finding (LOW) |
| Design language | Baseline resolved: shadcn Nova tokens documented in `context/ui-tokens.md:7-45` + `app/globals.css`, Geist declared — criteria from `design-language.md` applied (scale spacing, ≤3 weights, one radius family from `--radius`, hairline 1px borders, Tier-A contrast measured, no shadows, no AI-slop signatures) | Clear |

### Findings

| Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- |
| LOW | UI | `app/cards/[game]/[id]/page.tsx:265` | `<a ... className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">` — the route's only primary CTA is hand-rolled: no hover/active feedback and a radius (`rounded-md`) that diverges from the project's own Button (`rounded-lg`, `hover:bg-primary/80`) | Render it with the house primitive: `<Button asChild variant="default"><a ...>…</a></Button>` | The project ships one Button for this look; the same detail done two ways is a polish defect, and pointer users get zero state feedback on the primary action |
| LOW | Typography | `app/cards/[game]/[id]/page.tsx:256-258` | `Market price: $${prices.usd}...` — price text with no `tabular-nums`, while sibling numeric value (attack damage, `page.tsx:217`) already has it | Add `tabular-nums` to the price figures | Prices without tabular figures flagged by better-typography; the project applies the rule one component away, so treatments read inconsistent |

No `HIGH` or `MEDIUM` findings; no escalation triggers fired.

### Verification

Passed:
- Live route probe: card image loaded (488×680); zero failed requests; zero console errors; one `<h1>` in `main`; no leftover role=alert/status.
- Keyboard walk (Tab ×11): every stop shows visible focus outline (`--ring`, 4.88:1), including Buy CTA.
- 320px reflow: scrollWidth == innerWidth == 320; no clipped elements; Buy target 139×36px (≥24px).
- Contrast both themes from declared oklch: all pairs pass (light success 5.00, destructive 4.77, muted-fg 4.74, button 17.18; dark 8.48/6.85/7.66/14.23; ring 4.88).
- Source: landmarks/skip link, error state names recovery, CTA names new-tab, affiliate disclosure present, loading skeletons aria-hidden.

Not verified: error state at runtime (Scryfall succeeded every probe); loading skeleton as rendered; dark-mode sampled pixels (computed from tokens instead); screenshots orientation-only.

### Verdict

Approve: no HIGH findings remain. Two LOW findings stay as work to do. All seven domains inspected — none Not reviewed.

STATUS: OK

## Pro

### Scope and coverage

**Scope:** exactly one route — `/pro` (Pricing/Pro) at `http://localhost:3141/pro`. Reviewed: `app/pro/page.tsx`, `app/pro/loading.tsx`, `app/pro/actions.ts`, `components/checkout-panel.tsx`, `components/manage-subscription-button.tsx`, shared chrome as rendered on this route (`app/layout.tsx`, `components/site-search.tsx`), shared primitives (`components/ui/button.tsx`, `components/ui/feedback.tsx`), tokens (`app/globals.css`).

**Stack/conventions:** Next.js App Router, Tailwind v4 + shadcn Nova preset, oklch tokens (`--radius: 0.625rem`), Geist/Geist Mono. Convention docs read: `context/ui-tokens.md`, `context/ui-rules.md`, `context/ui-registry.md`. All copy inline English. Rendered artifacts (`pro-*.png`, `pro-dom.html`, `pro-a11y.yaml`) orientation only. **Boundary:** other routes not reviewed; header/footer reviewed only as they render on `/pro`. Paddle/Clerk keys absent — checkout/portal controls never render (`billingConfig()` null → "Pro isn't available yet") — those states are code-path analysis only.

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | `app/pro/page.tsx`, `components/checkout-panel.tsx:95`, `components/manage-subscription-button.tsx:30`, `components/ui/feedback.tsx`, `components/site-search.tsx:92`, `app/layout.tsx:46,100`; a11y tree artifact; live tab-order + client-nav focus probes | 3 findings (1 HIGH) |
| Layout | `app/pro/page.tsx:42`, `app/pro/loading.tsx:5-11`; Playwright 320px probe (`scrollWidth === 320`, h1 fits) | 1 finding (LOW) |
| Writing | All route copy in `app/pro/page.tsx`, `components/checkout-panel.tsx:24-30,79-84` | 1 finding (LOW) |
| Typography | `app/pro/page.tsx:43`, `app/layout.tsx`, `components/ui/button.tsx:7`; Playwright computed weights (400/600/700) and sizes | Clear |
| Colors | `app/globals.css:53-117`, `context/ui-tokens.md`; contrast computed from tokens and measured on rendered pairs (light + dark via theme toggle) | Clear |
| UI | `components/ui/button.tsx` states, `app/globals.css:134-146`, hover/focus/disabled via source + Playwright focus stops | Clear |
| Design language | `design-language.md` criteria against baseline 1: project tokens (`context/ui-tokens.md`, `app/globals.css`) + declared shadcn Nova/Geist | 1 finding (LOW) |

### Findings

| Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- |
| HIGH | Accessibility | `components/site-search.tsx:92` | `<button type="submit" className="sr-only">` | Reveal on focus, the pattern `app/layout.tsx:46` already uses: `className="sr-only focus:not-sr-only focus:absolute ..."` | Escalation trigger: keyboard-reachable control with no visible focus indicator. Playwright probe: Tab stop 9 clipped to 1×1px, `visible: false` — sighted keyboard user tabs onto an invisible control |
| MEDIUM | Accessibility | `components/ui/feedback.tsx:17` (callers `checkout-panel.tsx:95`, `manage-subscription-button.tsx:30`); `app/pro/page.tsx:66,78` | `{error && <ErrorState message={error} />}` mounts a `role="alert"` region together with its text; same for `role="status"` confirmations | Always mount the empty live region, toggle only its text — as `components/import-dialog.tsx:165` and `ui-registry.md` already document | Dynamically inserted live regions vary in support, so checkout errors/confirmations may never announce |
| MEDIUM | Accessibility | `app/layout.tsx:100` (no focus-on-navigation code anywhere) | `<main id="main" tabIndex={-1}>` prepared but never focused; after client-side route change focus stays put | On pathname change, focus `#main` (small client component calling `.focus()`) | Verified live: clicking "Build" navigates with `document.activeElement` still the header link — no announcement/orientation for the new view |
| MEDIUM | Accessibility | `components/checkout-panel.tsx:46-48,79,82` | `init()` returns silently when `window.Paddle` missing; both plan buttons `disabled={!ready \|\| pending}` — if CDN never loads, buttons stay disabled forever with no message | Surface load failure via Script `onError`/timeout: `setError("Checkout couldn't load — check your connection and try again.")`, show "Starting checkout…" while pending | A permanently unavailable control with no cue names no recovery (declared-values analysis; panel doesn't render in this env) |
| LOW | Writing | `components/checkout-panel.tsx:80,83` | Labels `"$2.99 / month"` / `"$24.99 / year"` — price only, no verb | `"Start monthly — $2.99"` / `"Start yearly — $24.99"` | SR announces "dollar 2.99 slash month, button" with no action; clashes with verb-first sibling "Sign in to upgrade" |
| LOW | Layout | `app/pro/loading.tsx:8-11` | Skeleton is a grid of two `h-56` cards | Mirror the real page: heading bar, paragraph bar, four list rows, one button row | Placeholder shape doesn't resemble resolved content — swap reads as a jump |
| LOW | Design language | `app/pro/page.tsx:51,54` | `<strong>` renders weight 700 (computed) while h1/header use 600 — three weights in one view, a 700+ weight | `strong { font-weight: 600 }` once in globals.css preflight | design-language inverse check: "3+ weights in one view", "never 700+ in chrome" |

No findings excluded by the cap.

### Verification

Passed:
- Playwright tab-order probe at `/pro`: 11 stops; skip link reveals; all visible controls show focus outline except stop 9 (`sr-only` Search submit, 1×1px) — confirms HIGH.
- Client-nav probe: "Build" click → URL changes, `document.activeElement` stays on header link — confirms route-focus finding.
- Contrast from tokens + rendered re-measure: muted-fg 4.73:1 light / 7.47:1 dark; success 4.99/8.44; primary-fg/primary 17.16/14.22; control-border 3.23/4.08; ring 4.85/4.18 — all pass.
- 320px: scrollWidth == clientWidth == 320, h1 fits — no clipping.
- Theme toggle probe: `.dark` applies, muted pair re-measures 7.47:1.
- A11y tree: skip link, banner, named navigation, main with one h1, contentinfo; all controls named.
- Source: Button focus-visible ring-3 full-strength; input/select/textarea/button get control-border; Tailwind v4 gates hover under `(hover: hover)`; no hardcoded colors.

Not verified: checkout/manage flows (never render without Paddle keys) — code-path analysis; `?checkout=complete` success states as rendered; SR announcement behavior (no screen reader); loading.tsx as rendered (route resolves instantly); automated axe audit not run.

### Verdict

Block: one HIGH — invisible `sr-only` Search submit (`components/site-search.tsx:92`) is keyboard-reachable with no visible focus indicator; fix before ship. Three MEDIUM, three LOW stay as work to do. All seven domains inspected; none Not reviewed.

STATUS: OK

## Collection

### Scope and coverage

| Field | Value |
| --- | --- |
| Route | `/collection` (env-gated; HTTP 404 in this environment per `app/collection/page.tsx:34` `if (!billingConfig()) notFound()` — ADR 0004 dormant-route pattern) |
| Stack | Next.js App Router (server component, `connection()`), Tailwind v4 + shadcn Nova preset, oklch tokens, Geist |
| Token map | `context/ui-tokens.md` → CSS variables in `app/globals.css` (`--radius: 0.625rem`, semantic roles, `--control-border`/`--ring` ≥3:1) |
| Convention docs found | `AGENTS.md`, `context/ui-tokens.md`, `context/ui-rules.md`, `context/ui-registry.md` (exists; full text over read limit — not read) |
| Audit boundary | (a) rendered 404/not-found state from the captured artifacts; (b) static review of the page's real UI code paths in `app/collection/page.tsx` (upsell state, loading skeleton, owned-cards list, empty states, error state, pagination). **Excluded:** `components/collection-import.tsx` (over read limit, not inspected) and `context/ui-registry.md` full read. |

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | `app/collection/page.tsx:42-53,97-106,149-166` static; `collection-a11y.yaml` + `collection-dom.html` (rendered 404 only) | 1 finding |
| Layout | `app/collection/page.tsx:59-79,111-168` static (container, list, truncate, nav) | 1 finding |
| Writing | Copy strings `page.tsx:44-51,62,98,123-125`; `metadata` :14 | Clear |
| Typography | Type/weight usage `page.tsx:44,60,114-116,135` vs `ui-tokens.md` scale | Clear |
| Colors | Semantic-token usage only (`text-muted-foreground`, `border`) vs `ui-tokens.md` contrast rows | Clear (static; contrast not runtime-measured) |
| UI | List/border/radius/underline patterns `page.tsx:128-147,150-166`; shared `EmptyState`/`ErrorState`/`Skeleton` :7,8,71,98,120 — `collection-import.tsx` excluded | Clear (within boundary) |
| Design language | `design-language.md` criteria vs `app/collection/page.tsx` + `context/ui-tokens.md` | Clear |

### Findings

| Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- |
| MEDIUM | Accessibility | `app/collection/page.tsx:150-166` (also :49) | `<Link href={...} className="underline underline-offset-4">Previous</Link>` / `Next` — no padding or min-size class, `text-sm` → 20px line box, so each standalone nav control's target is ~20px tall | Add `px-1 py-1.5` (or any ≥24px min block-size) to the links at :152 and :160; same one-liner for `See Pro` :49 | Standalone (non-inline) controls fall below WCAG 2.2 AA SC 2.5.8 (24×24 minimum); Previous/Next are the primary page controls and are hard to hit on touch. |
| MEDIUM | Layout | `app/collection/page.tsx:135` (subtitle :139) | `<div className="truncate font-medium" title={r.name}>` | At narrow widths let the name wrap (`break-words` instead of `truncate`), or wrap row content in a `<details>`/expansion so the full value is tappable | Long card names truncate in a `min-w-0` flex row; the only path to the full value is a `title` hover tooltip, which touch users cannot trigger — truncated content with no touch-reachable path to the full value. |

No HIGH findings. Nothing excluded by the cap.

### Verification

**Passed / observed**
- Static read of `app/collection/page.tsx` (all 171 lines): gates :34-41, upsell :42-54, Suspense/skeleton :67-77, error recovery "Try again" :97-107 (names a recovery ✓), empty states :119-126, pagination `nav aria-label="Collection pages"` :150.
- Rendered 404 artifacts inspected (`collection-320/768/1280.png`, `collection-dom.html`, `collection-a11y.yaml`): route renders the app's not-found state as expected for the env gate; screenshots used as orientation only — no finding cites them.
- Token/convention cross-check: page uses only semantic utilities (`text-muted-foreground`, `border`, `text-2xl`/`text-sm`/`text-xs`, `font-medium`/`font-semibold` ≤600, Tailwind 4px spacing steps) — no hardcoded hex, matching `context/ui-rules.md`.
- Design-language pass: 4px-scale spacing, ≤3 weights, 1px `border`, single `rounded-lg` radius family, no AI-slop signatures → Clear.
- Live render of the enabled route (December 28, dev server started with dummy Paddle variables): h1 "My collection", Pro upsell empty state, zero horizontal overflow at 320px, and a pass on the 200% zoom probe at 1280px.

**Not verified**
- Collection list, skeleton, populated pagination and error states — need a subscribed account and owned cards: **Not verified** at runtime, so the pagination target-size and truncation findings remain source-derived.
- Contrast of rendered pixels (oklch values read from tokens, not measured in-browser): **Not verified**.
- `components/collection-import.tsx` (import control, its labels/focus/error states): **Not inspected** (file over read limit) — outside the stated boundary.
- The six `better-*` sub-skill guides were not individually loaded in this run; domain judgments rest on the `better-interface` core (triggers/severity), `design-language.md`, and the project convention docs.

### Verdict

Approve: no HIGH findings; the two MEDIUM findings (pagination link target size, touch-unreachable truncated names) are work to do, not blockers. Approve covers the seven inspected domains only — `components/collection-import.tsx` and full `context/ui-registry.md` were not inspected and remain outside this verdict.

Skipped: `collection-import.tsx` + `ui-registry.md` (over read limit) and the six sub-skill guides; risk — an accessibility defect inside `CollectionImport` would be missing from this report.

STATUS: OK

## Affiliate disclosure

### Scope and coverage

**Scope:** single route `/affiliate-disclosure` at `http://localhost:3141/affiliate-disclosure` — static legal/prose page (`app/affiliate-disclosure/page.tsx`), rendered with shared root layout. Report-only; no files edited.

**Stack & conventions:** Next.js App Router, Tailwind v4 + shadcn Nova preset, oklch tokens, `--radius: 0.625rem`, Geist via `next/font/google`. Convention docs found: `context/ui-tokens.md`, `context/ui-rules.md`, `context/ui-registry.md`, `AGENTS.md`. Design-language baseline: project tokens + declared Geist → found (row 7 reviewed).

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | `affiliate-disclosure-a11y.yaml`; Playwright tab walk (skip link first stop, visible ring); `app/layout.tsx:46-49`; single h1; landmarks banner/main/contentinfo | Clear |
| Layout | Playwright 320px overflow check (scrollWidth == clientWidth == 320); screenshots 320/768/1280; grouping `page.tsx:5-7` | Clear |
| Writing | `page.tsx:8-37`, `lib/commerce/tcgplayer.ts:20-21`; served `<title>`/`<meta description>` via curl | 2 findings |
| Typography | Playwright computed styles at 1280; `app/globals.css:10-12,151`; `page.tsx:5,7,12` | 4 findings |
| Colors | Rendered color read in-browser both themes → 4.73:1 light, ≈7.5:1 dark; `globals.css:64,109` | Clear |
| UI | `page.tsx:30-35` link (underline + hover:text-foreground; Tailwind 4 hover under `(hover: hover)`); focus uses browser ring | Clear |
| Design language | `design-language.md` vs `ui-tokens.md`, `globals.css`, rendered page: 4px scale ✓, ≤2 families/2 weights ✓, no AI-slop ✓; serif-look + over-measure attributed to Typography as owner | 2 findings (reported under Typography) |

### Findings

| Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- |
| MEDIUM | Typography | `app/globals.css:10` | `--font-sans: var(--font-sans);` (circular → invalid; `html { @apply font-sans }` at `:151` falls through to UA default; computed font-family on html/body/h1/p = "Times") | `--font-sans: var(--font-geist-sans);` — matching working `--font-mono` on line 11; `layout.tsx:118` puts `--font-geist-sans` on `<html>` | Declared typeface never renders anywhere; whole site ships UA serif — systemic consistency failure + design-language "default-UA look" smell |
| MEDIUM | Typography | `app/affiliate-disclosure/page.tsx:5` (with `:7`) | `max-w-3xl px-4 py-8` + `text-sm` → 736px measure at 14px ≈ ~120 chars/line | `max-w-prose` (65ch) | Long-form prose must cap 60–75ch; ~120ch harms scanning on a legal page read for comprehension |
| LOW | Writing | `page.tsx:8-14` | Constant already ends "at no extra cost to you", then bold repeats "at no additional cost to you" | Reword follow-on: "…we may receive a commission from the sale. Card prices you see are the store's prices." | "No cost" and "commission" each stated twice in one paragraph; redundancy weakens a disclosure whose credibility is the point |
| LOW | Typography | `page.tsx:7` | `text-sm leading-relaxed` — whole prose block at 14px | `text-base` (drop text-sm) | Long-form body starts at 16px; no named reason for smaller |
| LOW | Typography | `page.tsx:12` | `store&apos;s` renders straight apostrophe | `store’s` (`&rsquo;`) | Typographic punctuation, not keyboard stand-ins; page already uses em dashes |
| LOW | Writing | `page.tsx:3` | No `metadata` export; served title "Deck Builder" generic (curl-verified) | `metadata = { title: "Affiliate Disclosure", description: "..." }` | Tabs can't distinguish this page; a legal page benefits from self-describing title |

No cap exclusions.

### Verification

Passed:
- Tab walk 1280: skip link first, visible outline; GitHub link visible ring; no missing focus indicator.
- 320px: scrollWidth == clientWidth == 320 (1.4.10).
- A11y tree: landmarks, single h1, named search combobox/searchbox/button, skip target `#main` present tabindex=-1.
- Contrast rendered both themes: muted on white 4.73:1 ✓, dark 7.5:1 ✓, fg 19.8:1 ✓.
- Font root cause: computed font-family "Times" everywhere; `globals.css:10` self-reference confirmed; `--font-geist-sans` only on `<html>`, never consumed.
- Theme toggle works: `.dark` applies, colors change.
- Tailwind 4 hover compiled under `(hover: hover)` — no stuck-touch-hover.

Not verified: 200% zoom reflow; live SR announcement; dark-mode screenshot (computed styles read instead).

### Verdict

Approve: no HIGH findings. Two MEDIUM (site-wide Geist never applied, globals.css:10; ~120ch prose measure) and four LOW stay as work. All seven domains inspected.

STATUS: OK
