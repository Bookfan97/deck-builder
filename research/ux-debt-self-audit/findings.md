# UX debt self-audit: current site vs WCAG 2.2 + usability heuristics

**Ticket:** NDA-367 · **Branch:** `research/ux-debt-self-audit` (throwaway, never merged)
**Date:** 2026-12-24 · **Method:** static code audit only — no dev server was run.

## Scope & method

Every route in `app/` and every shared component in `components/` was read against:

- **WCAG 2.2** success criteria (A/AA), referenced by number + name per finding.
- **Nielsen's 10 usability heuristics**, referenced by number + name.

Contrast claims were **measured, not eyeballed**: the `oklch` tokens in `app/globals.css`
were converted to sRGB (CSS Color oklch→oklab→linear-sRGB formulas) and contrast ratios
computed with the WCAG relative-luminance formula, in both light and dark themes. Full
measurement table in the appendix.

Severity guide:

- **high** — blocks a core task, or a clear WCAG A/AA failure on a primary flow.
- **med** — WCAG AA failure on a secondary flow, or a major heuristic violation.
- **low** — polish / best-practice.

The nine inventory items already known to the ticket are carried forward in §1 with
evidence, and were **not** re-investigated. §2 holds new findings (UX-01…UX-21).
§3 is the prioritized candidate list for triage. §4 records what was checked and
**passed**, so triage does not re-litigate it.

---

## 1. Known inventory (carried from ticket)

| ID | Severity | Item | Evidence |
|---|---|---|---|
| KN-1 | high | No filters/pagination on card search | `app/cards/page.tsx:8` (only `q`/`game` params), `:99-132` (unpaginated result grid). Contrast: `/collection` has full pagination (`app/collection/page.tsx:113-131`) and community has filters (`app/decks/community/page.tsx:124-164`). |
| KN-2 | high | No keyboard combobox in builder | `components/deck-builder.tsx:217-264` — plain `<input>` + result `<button>` rows; no `role="combobox"`, no `aria-expanded`/`aria-activedescendant`, no arrow-key selection (grep for combobox/listbox/option roles: zero hits repo-wide). User must Tab through every result row. |
| KN-3 | med | Combo suggestions MTG-only with silent no-op | `components/deck-builder.tsx:166` (`toResult(c, "mtg")` hardcoded), `:159` (`if (keywords.length === 0) return;` — click does nothing with zero feedback), `:269` (section only rendered for `game === "mtg"`). |
| KN-4 | med | `loading.tsx` only on `/cards` | Glob `app/**/{loading,error,not-found}.tsx` → exactly 3 files: `app/cards/loading.tsx`, `app/error.tsx`, `app/not-found.tsx`. Data-bound routes (`instant = false`: `/decks`, `/decks/new`, `/decks/[id]`, `/edit`, `/history`, `/collection`, `/pro`, `/decks/community`, `/cards/[game]/[id]`) have no route-level loading UI. |
| KN-5 | high | No skip link | `app/layout.tsx:31-80` — header → nav → `<main>` directly; no skip anchor, no `id`/`tabIndex={-1}` on `<main>`. Every keyboard visit re-tabs the whole header. (WCAG 2.4.1 Bypass Blocks, A) |
| KN-6 | high | Save/search errors lack `role="alert"` | `components/deck-builder.tsx:255` (search error) and `:342-343` (save error) are plain `<p>`; `app/cards/page.tsx:85` plain `<p>`; `components/import-dialog.tsx:165` plain `<p>`. Meanwhile `app/collection/page.tsx:62`, `components/checkout-panel.tsx:95`, `components/manage-subscription-button.tsx:30`, `components/collection-import.tsx:51,86` do use `role="alert"` — the codebase already has the right pattern. (WCAG 4.1.3 Status Messages, AA) |
| KN-7 | med | Delete uses native `confirm()` | `components/publish-controls.tsx:100-106` — `confirm("Delete this deck permanently?…")`; no undo afterward, and version restore can't help (Pro-gated, `app/decks/[id]/history/page.tsx:60-73`). (Nielsen #5 Error Prevention; also unstyled OS dialog inconsistent with app UI) |
| KN-8 | med | Pokémon detail lacks attacks/rules text | `app/cards/[game]/[id]/page.tsx:128-141` — `PokemonDetails` renders only subtitle, types, HP; compare `MtgDetails:111-125` which renders oracle text. TCGdex serves attacks; the page drops them. |
| KN-9 | med | Stale `/pro` copy | `app/pro/page.tsx:54` ("Ad-free — a standing entitlement, for if ads ever appear"), `:56-58` ("**Coming later:** deeper analysis") — while deep analysis has shipped (`components/deep-analysis.tsx`, gated at `app/decks/[id]/page.tsx:110-111`). Pricing-page copy promising a shipped feature as future erodes trust. |

---

## 2. New findings

### HIGH

#### UX-01 — Focus indicator contrast fails 1.4.11 in both themes
- **Evidence:** `app/globals.css:126` (`* { @apply border-border outline-ring/50 }` sets the
  focus outline color for every element without its own focus style — inputs, selects,
  links); `components/ui/button.tsx:7` (`focus-visible:ring-3 focus-visible:ring-ring/50`).
- **Measured:** `--ring` light = **1.54:1** composited at 50% over white (2.59:1 even at full
  strength); dark = **1.87:1** at 50% (4.18:1 full). SC 1.4.11 Non-text Contrast (AA)
  requires 3:1 for focus indicators; SC 2.4.7 Focus Visible is met (indicator exists) but
  is very hard to see, especially in light mode.
- **Impact:** keyboard users on every page get a barely-visible focus indicator —
  the single most pervasive a11y defect found.
- **Fix:** raise `--ring` to ≥3:1 against `--background` (e.g. mid-gray ≈ oklch 0.55 light
  measures 4.7:1+) or use `outline-offset` + a solid 2px `outline` at full ring color;
  drop the `/50` alpha on focus styles.

#### UX-02 — Builder search status and results are not announced
- **Evidence:** `components/deck-builder.tsx:256` ("Searching…"), `:258-264` (results list),
  `:265-267` ("No cards found.") — all plain markup outside any live region. The only live
  region is the card-count at `:307-312` (`aria-live="polite"`), which covers deck edits but
  not search.
- **Ref:** WCAG 4.1.3 Status Messages (AA). Primary flow (card search is a core task).
- **Impact:** screen-reader users get zero feedback that a debounced search ran, finished,
  or found nothing — the results silently appear.
- **Fix:** wrap the "Searching…/results count/no results" block in one
  `aria-live="polite"` region (the deck-count pattern at `:309` already exists in the same file).

### MED

#### UX-03 — Input and control borders fail 1.4.11 (both themes)
- **Evidence:** `app/globals.css:70-71` (light `--border`/`--input` = oklch 0.922),
  `:106-107` (dark = white @10%). **Measured: 1.26:1 light, 1.25:1 dark** vs the 3:1
  required by SC 1.4.11 for boundaries needed to identify UI components. Affects every
  input/select/button with `border` (`app/cards/page.tsx:66,72`, builder `:223,229`, etc.).
- **Impact:** in light mode the search box is identifiable mostly by its placeholder text;
  low-vision users may not see where the field is.
- **Fix:** darken `--border` for interactive controls (a separate `--control-border` token
  at ≥3:1) while leaving decorative dividers light.

#### UX-04 — Import dialog feedback bypasses live regions (inconsistent with collection import)
- **Evidence:** `components/import-dialog.tsx:137-152` (parse summary + per-line problems,
  injected as you type), `:165` (resolve error), `:168-187` (review results) — none carry
  `role="status"`/`role="alert"`. The sibling `components/collection-import.tsx:51,57,81,86`
  does every one of these correctly.
- **Ref:** 4.1.3 Status Messages (AA); Nielsen #1 Visibility of System Status.
- **Impact:** two near-identical paste-import flows, one announced and one silent —
  keyboard/SR users of the builder's import get no feedback at all.
- **Fix:** copy the `collection-import.tsx` status/alert markup into `import-dialog.tsx`.

#### UX-05 — Errors announced as `role="status"` (polite) instead of `role="alert"`
- **Evidence:** deck view claim/publish errors `app/decks/[id]/page.tsx:205-235` — both
  use `role="status"` even when `bad: true` (`PUB_MESSAGES` at `:32-40`); My-decks claim
  errors `app/decks/page.tsx:52-59`; history restore errors
  `app/decks/[id]/history/page.tsx:91-98`.
- **Ref:** 4.1.3 (AA) — errors warrant assertive announcement; Nielsen #1.
- **Impact:** failure messages ("Couldn't publish…", "Restoring failed…") can be queued
  behind other polite updates or missed entirely; also inconsistent with the
  `role="alert"` error pattern used on `/collection` and `/pro` (see KN-6).
- **Fix:** conditional `role={message.bad ? "alert" : "status"}` — the `bad` flag already exists.

#### UX-06 — Empty / error / loading states are inconsistent across routes
- **Evidence:**
  - *Errors — four different patterns:* inline unannounced `<p>` (`app/cards/page.tsx:85`),
    inline `role="alert"` with recovery copy (`app/collection/page.tsx:62-64`),
    dead-end `<p>` (card detail, see UX-07), generic root boundary
    (`app/error.tsx:22-47`) for everything else.
  - *Empty states — three patterns:* plain muted `<p>` (`components/deck-builder.tsx:266,359`,
    `app/cards/page.tsx:93-97`, `app/decks/page.tsx:61-65`, history `:99-100`),
    `role="status"` `<p>` (`components/gallery-index.tsx:101-104`,
    `app/decks/community/page.tsx:166-169`, `app/collection/page.tsx:85-90`),
    bordered card **with CTA** (`app/decks/community/page.tsx:109-121` — the best one,
    used once).
  - *Loading:* see KN-4 — one route of nine.
- **Ref:** Nielsen #4 Consistency and #1 Visibility of System Status.
- **Impact:** the empty/error experience depends on which URL you're on; the community
  zero-state (with a CTA) is the obvious template the others should follow.
- **Fix:** adopt one empty-state component (text + next-step CTA) and one error pattern
  (alert + recovery action) across routes.

#### UX-07 — Card-detail error state is an unannounced dead end
- **Evidence:** `app/cards/[game]/[id]/page.tsx:65-71` — on data-service failure the page
  renders only `<p class="text-destructive">Failed to load this card…</p>`: no `<h1>`,
  no `role="alert"`, no link back to `/cards` or retry.
- **Ref:** 4.1.3 (AA); Nielsen #9 Help Users Recover From Errors.
- **Impact:** a transient upstream failure leaves the user on a heading-less page with
  no way forward except the browser back button.
- **Fix:** mirror `app/error.tsx:22-47` (heading, explanation, Back to search / Try again).

#### UX-08 — Theme toggle violates Label in Name (2.5.3)
- **Evidence:** `components/theme-toggle.tsx:20-24` — visible text is "Dark"/"Light"
  but `aria-label="Toggle theme"` replaces it as the accessible name; the visible labels
  appear nowhere in the name.
- **Ref:** WCAG 2.5.3 Label in Name (A); also hides the control's current state from
  the name (4.1.2 partially).
- **Impact:** voice-control users saying "Dark" or "Light" can't target the control;
  the name also doesn't say which theme is active.
- **Fix:** drop `aria-label`; render `aria-pressed` (or `title`/`aria-label` derived from
  visible text, e.g. label = visible text + "theme").

#### UX-09 — Form errors are never programmatically associated with their inputs
- **Evidence:** repo-wide grep for `aria-invalid`/`aria-describedby` → **only**
  `components/ui/button.tsx:7` class names; no input ever receives them. Affected pairs:
  deck name + save error (`components/deck-builder.tsx:317-325` vs `:342-353`),
  import textarea + line problems (`components/import-dialog.tsx:119-133` vs `:144-152`),
  collection textarea (`components/collection-import.tsx:42-49` vs `:50-54`).
- **Ref:** 3.3.1 Error Identification is satisfied *in visible text*, but the programmatic
  link (best-practice per axe `aria-input-field-name`/error-spec association, and part of
  4.1.2 Name, Role, Value for input states) is missing — `aria-invalid` never gets set.
- **Impact:** screen-reader focus on an input gives no indication that its field has
  associated errors or that the value is invalid.
- **Fix:** add `aria-describedby` + `aria-invalid` wiring when each error state is set.

#### UX-10 — "No image" tile: measured 4.34:1 contrast (fails AA)
- **Evidence:** `app/cards/page.tsx:119-121` — `text-muted-foreground` on `bg-muted`.
  **Measured light theme: 4.34:1** (needs 4.5:1). Dark theme variant measures 5.83:1 (pass).
- **Ref:** 1.4.3 Contrast (Minimum) (AA).
- **Impact:** small fail, but a measurable AA violation in the primary search grid.
- **Fix:** use `text-foreground` on the tile, or darken the placeholder tile background.

#### UX-11 — Signed-out visit to `/decks` silently lands on home
- **Evidence:** `app/decks/page.tsx:42-43` — `if (!userId) redirect("/")` with no message;
  contrast with the claim flow which *does* explain sign-in need (`CLAIM_MESSAGES.signin`,
  `:15`). Header "My decks" link (`components/auth-button.tsx:24-29`) takes signed-out
  users (session expired) to the home page with no explanation.
- **Ref:** Nielsen #1 Visibility of System Status; #2 Match With Real World.
- **Impact:** "I clicked My decks and nothing happened" — no sign-in prompt, no reason.
- **Fix:** redirect to `/?signin=1` (or a sign-in interstitial) with a "Sign in to see
  your decks" status message, reusing `CLAIM_MESSAGES`.

#### UX-12 — Community directory accepts `?page=` but renders no pagination controls
- **Evidence:** `app/decks/community/page.tsx:44-50` reads `page` and even falls back for
  out-of-range pages, and `lib/decks.ts:412` sets `DIRECTORY_PAGE_SIZE = 24` — but the
  render (`:96-189`) has no Previous/Next UI (verified: only `/collection` has a pagination
  nav, `app/collection/page.tsx:113-131`). Also `totalPublished` (`:51`) only ever counts
  page 1, so the header count is wrong once there are >24 decks.
- **Ref:** Nielsen #1; latent reachability gap.
- **Impact:** decks past the first 24 are unreachable except by hand-editing the URL
  (latent until the directory crosses 24 — then silently broken).
- **Fix:** add the `/collection` pagination nav; count with a real `COUNT` query.

### LOW

#### UX-13 — Affiliate disclosure points to "our GitHub repository" with no link
- **Evidence:** `app/affiliate-disclosure/page.tsx:28-30` — "Questions: open an issue on our
  GitHub repository" is plain text, not an anchor. **Ref:** Nielsen #2 Match With Real World.
- **Fix:** link it, or drop the sentence.

#### UX-14 — Post-checkout asks the user to manually refresh
- **Evidence:** `app/pro/page.tsx:61-65` — "…Pro can take a moment to switch on. Refresh in
  a few seconds." **Ref:** Nielsen #1.
- **Fix:** client-side poll/refresh for ~10s, or a "Check now" button.

#### UX-15 — Clipboard failures are silent (documented, accepted)
- **Evidence:** `components/export-buttons.tsx:25-28` and `components/share-buttons.tsx:34-36`
  — `catch {}` with comments naming the deliberate choice. **Ref:** Nielsen #1 —
  button never confirms or denies the copy.
- **Fix (if ever promoted):** show "Copy failed — select the text manually" for 2s.

#### UX-16 — Empty deck name silently becomes "Untitled deck"
- **Evidence:** `components/deck-builder.tsx:179` — `deckName.trim() || "Untitled deck"`
  with no notice. **Ref:** Nielsen #1 (minor). **Fix:** hint under the name field, or inline
  validation on save.

#### UX-17 — 10px chart labels
- **Evidence:** `components/deck-stats.tsx:68,78` — `text-[10px]` for curve counts and axis
  labels (muted, light theme measures 4.73:1 so contrast passes; size is the issue).
  No WCAG minimum font size exists, but this is below comfortable reading size.
- **Fix:** `text-xs` (12px) — the bars have room.

#### UX-18 — Heading-level skip on the deck view (h1 → h3)
- **Evidence:** `app/decks/[id]/page.tsx:131` (`h1`) → `components/deck-stats.tsx:58`
  (`h3` "Mana curve") with no `h2` between; later `DeepAnalysis` introduces `h2`
  (`components/deep-analysis.tsx:36`) *after* the h3s. The builder route orders correctly
  (page h1 → "Deck" h2 → stats h3); only the deck view skips.
- **Ref:** structure best practice (axe `heading-order`), supports 1.3.1 Info and Relationships.
- **Fix:** give DeckStats a heading prop (h2 in deck view, h3 in builder) or wrap the panel
  in an h2.

#### UX-19 — `aria-label` on generic `<span>` does nothing
- **Evidence:** `app/decks/community/page.tsx:125,145` —
  `<span aria-label="Filter by game">` / `"Filter by format"` without a role; per ARIA,
  `aria-label` on a generic span is ignored by assistive tech, so the group labels are
  never announced. The gallery does it correctly: `role="group"` +
  `aria-label` (`components/gallery-index.tsx:80-82`).
- **Ref:** 4.1.2 Name, Role, Value (partial) + consistency.
- **Fix:** `role="group"` on both spans (or `<fieldset>` semantics).

#### UX-20 — Show/Hide QR toggle lacks `aria-expanded`
- **Evidence:** `components/share-buttons.tsx:48-50` — disclosure button with no expanded
  state; contrast `components/import-dialog.tsx:112` which sets it correctly.
  **Ref:** 4.1.2 (partial), disclosure pattern best practice.

#### UX-21 — `target="_blank"` links give no new-tab indication
- **Evidence:** `app/cards/[game]/[id]/page.tsx:165-172` ("Buy on TCGplayer"),
  `app/decks/[id]/page.tsx:278-285` ("Find these cards on TCGplayer"). Visible text doesn't
  say a new tab opens, and no `aria-description`/icon. **Ref:** usability advisory
  (G200/G1-AR territory, not a hard WCAG fail). **Fix:** add "(opens in new tab)" to the
  accessible name.

---

## 3. Prioritized candidate list (for triage)

Ordered by severity, then user impact. Known items included so triage sees one list.

| # | ID | Sev | Area | Summary |
|---|---|---|---|---|
| 1 | KN-5 | high | Focus | No skip link / no bypass on any page (2.4.1) |
| 2 | KN-2 | high | Keyboard | Builder search has no combobox semantics or arrow-key selection |
| 3 | KN-1 | high | Findability | Card search has no filters or pagination |
| 4 | KN-6 | high | Announce | Save/search errors missing `role="alert"` (pattern exists elsewhere) |
| 5 | UX-01 | high | Contrast | Focus indicator 1.54:1 / 1.87:1 vs 3:1 required (1.4.11) |
| 6 | UX-02 | high | Announce | Builder "Searching…/results/none" outside live regions (4.1.3) |
| 7 | UX-03 | med | Contrast | Control borders 1.26:1 / 1.25:1 vs 3:1 (1.4.11) |
| 8 | UX-04 | med | Announce | Import dialog dynamic feedback unannounced (sibling does it right) |
| 9 | UX-05 | med | Announce | Errors use `role="status"` instead of `role="alert"` (3 routes) |
| 10 | UX-06 | med | Consistency | Empty/error patterns differ across every route |
| 11 | UX-07 | med | Error UX | Card-detail error: no heading, no alert, no recovery |
| 12 | UX-08 | med | A11y name | Theme toggle "Label in Name" failure (2.5.3, A) |
| 13 | UX-09 | med | Forms | No `aria-invalid`/`aria-describedby` anywhere |
| 14 | UX-10 | med | Contrast | "No image" tile 4.34:1 vs 4.5:1 (1.4.3) |
| 15 | UX-11 | med | Status | Signed-out `/decks` silently redirects home |
| 16 | UX-12 | med | Reachability | Community `?page=` has no UI; count wrong past 24 |
| 17 | KN-3 | med | Feedback | Suggestions MTG-only; empty-keyword click is a silent no-op |
| 18 | KN-4 | med | Loading | `loading.tsx` on 1 of 9 data-bound routes |
| 19 | KN-7 | med | Destructive | Delete = native `confirm()`, no undo (Nielsen #5) |
| 20 | KN-8 | med | Content | Pokémon detail drops attacks/rules text |
| 21 | KN-9 | med | Copy | `/pro` still says deep analysis is "coming later" |
| 22 | UX-13 | low | Copy | Disclosure page's GitHub reference isn't a link |
| 23 | UX-14 | low | Status | Manual "refresh in a few seconds" after checkout |
| 24 | UX-15 | low | Feedback | Clipboard failures silent (accepted, has comment) |
| 25 | UX-16 | low | Copy | Silent "Untitled deck" default |
| 26 | UX-17 | low | Readability | 10px chart labels |
| 27 | UX-18 | low | Structure | Deck view heading skip h1→h3 |
| 28 | UX-19 | low | A11y name | Community filter `aria-label` on bare `<span>` ignored |
| 29 | UX-20 | low | A11y state | QR toggle missing `aria-expanded` |
| 30 | UX-21 | low | Politeness | `target="_blank"` unlabeled |

## 4. Checked and passed (do not re-litigate)

- **Target sizes (2.5.8):** smallest controls are the theme toggle (28px tall) and
  text buttons (`px-3 py-1.5` ≈ 32px); inline nav/filter links pass via the 2.5.8 spacing
  exception (gaps ≥12px, non-intersecting 24px circles).
- **Tab order hygiene:** no positive `tabindex`, no `autofocus` anywhere (greps clean).
- **Focus visibility exists:** `button.tsx`'s `outline-none` is compensated by
  `focus-visible:ring-3` + the global `outline-ring/50` (visibility OK — *contrast* is UX-01).
- **Main text contrast passes both themes:** muted-foreground/background 4.73:1 light,
  7.63:1 dark; destructive-on-white 4.76:1; success-on-white 4.99:1; CTA buttons 17.2:1 /
  14.2:1. (Only the two measured misses are UX-03/UX-10.)
- **Every input/select/textarea is labeled** (`aria-label` or `label htmlFor`) — the
  association gap is errors only (UX-09).
- **`lang="en"` set; every route has a page `<h1>`** (except the card-detail error state,
  UX-07) **and a title**.
- **Live regions that do exist are good:** deck card-count (`deck-builder.tsx:309`),
  validation issues (`deck-stats.tsx:42`), collection/pro alerts, `aria-pressed` gallery
  filters, `sr-only` price-dash text (`app/decks/[id]/page.tsx:307`) and analysis scores
  (`deep-analysis.tsx:116`).
- **Error copy is mostly actionable** with recovery: cards search, builder search/save,
  checkout error map (`checkout-panel.tsx:23-29`), portal button, collection outage.

---

## Appendix — measured contrast ratios

oklch → sRGB → WCAG relative luminance; `over()` = CSS alpha compositing in gamma space.
Light tokens from `globals.css:52-87`, dark from `:89-122`.

| Ratio | Pair | Verdict |
|---|---|---|
| 4.73:1 | light muted-foreground / background | pass |
| 4.34:1 | light muted-foreground / muted ("No image") | **fail 1.4.3** → UX-10 |
| 4.99:1 | light success / white | pass |
| 4.76:1 | light destructive / white | pass |
| 17.16:1 | light primary-foreground / primary | pass |
| 1.26:1 | light border / background | **fail 1.4.11** → UX-03 |
| 2.59:1 | light ring (full) / background | **fail 1.4.11** → UX-01 |
| 1.54:1 | light ring/50 as used / background | **fail 1.4.11** → UX-01 |
| 7.63:1 | dark muted-foreground / background | pass |
| 6.91:1 | dark muted-foreground / card | pass |
| 5.83:1 | dark muted-foreground / muted | pass |
| 7.64:1 | dark success / card | pass |
| 6.84:1 | dark destructive / background | pass |
| 1.25:1 | dark border / background | **fail 1.4.11** → UX-03 |
| 4.18:1 | dark ring (full) / background | pass |
| 1.87:1 | dark ring/50 as used / background | **fail 1.4.11** → UX-01 |
| 14.22:1 | dark primary-foreground / primary | pass |
