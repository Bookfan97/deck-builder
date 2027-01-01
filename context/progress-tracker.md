# Progress Tracker

Update this file after every completed feature. Any AI agent reading this should immediately know what is done, what is in progress, and what is next.

---

## Current Status

**Phase:** Phase 2 — Core Features
**Last completed:** Card-detail id shapes (NDA-434): tcgdexIdCandidates = [raw (numeric localId), ADR 0003 conversion] deduped, tried raw-first through one shared fetchCard seam used by BOTH getCard (24h revalidate) and getUsdPrices (spec-review-driven: pre-SWSH cards price from raw form too — bug class closed at the module seam, not just getCard); encodeURIComponent every candidate; toTcgdexId/SET_OVERRIDES untouched (ADR 0003); verify PASS ×6 ship-ready (base2-1/swsh4-1/base2-5/dp1-1 driven live to full cards, sv6-130+sv03-125 dual-shape intact, fallback order unit-asserted, unmappable soft-404s); both axes: spec 1 low partial RESOLVED (price path fixed in-diff) + 1 trivial accepted, standards hard = tracker (this sync; ui-registry waived — no UI), 3 judgements shipped as-is; 369 unit / 86 E2E / lint / tsc / prettier green (2026-12-26). (Earlier: AFK autonomous run 2026-12-26 (proxy deck 404 guard, JSON-LD escape, metadataBase og:image, print view, save-rejection recovery, search pending fix, portal Paddle-origin check, axe to 9 routes plus reflow guard, opening-hand odds, soft-404 and premature-announcement contracts);  Legality flags NDA-398; Filter persistence NDA-397; Pokemon facets NDA-396; Legality core NDA-395; Card detail badges NDA-394; MTG facets NDA-393; Builder search NDA-392; Small kept fixes NDA-391; A11y floor NDA-390; Feedback primitives NDA-389; Pro deep analysis NDA-308; Pro history ADR 0005; Pro collection NDA-319; TCGdex migration ADR 0003.)
**Planned:** Pro deck history (ADR 0005, NDA-344): `deck_versions` table (migration 0006, NOT yet applied to Neon), snapshot + prune inside the update transaction for Pro owners, `/decks/[id]/history` list + restore, dormant without billing; 220 unit + build + pro.spec 5/5 green (2026-12-23), migration 0006 applied and the 30-version cap, cascade and record guards proven on local Postgres 16; live Neon check pending. Pro subscriptions billing core (ADR 0004; Linear epic NDA-338 → slices NDA-340…343 — NDA-339 entitlement foundation + NDA-340 webhook endpoint + NDA-341 `/pro` checkout + NDA-342 cap/portal/ad-free + NDA-343 docs/dormant E2E — billing core code-complete; dormant-state E2E (5/5), lint, build and 219 unit tests green 2026-12-23; live paths still unverified until keys + deploy); slices 3/4 HITL (need Paddle sandbox + Clerk keys + deploy)
**Next:** clear an external gate (Paddle sandbox + Clerk keys NDA-332, Vercel unblock, GitHub Actions billing, Clerk keys, Impact application)

---

## Progress

### Phase 1 — Foundation — COMPLETE

- [x] Scaffold Next.js (App Router) + TypeScript + Tailwind + shadcn/ui
- [x] Neon Postgres + Drizzle setup, decks table (project `withered-scene-66491511`, migrated; `DATABASE_URL` in `.env`)
- [x] Vitest setup + unit tests (10 passing)
- [x] Playwright E2E (2 smoke tests passing)
- [x] CI (GitHub Actions: lint, build, unit, e2e)
- [x] Conventional commits (repo initialized)
- [x] Scryfall + pokemontcg.io API clients (with unit tests + Next fetch caching)
- [x] Dark mode theming foundation (next-themes + toggle)

### Phase 2 — Core Features

- [x] Card catalog search + detail (both games) — `/cards`, `/cards/[game]/[id]`
- [x] Deck builder UI (two-pane / stacked mobile) — `/decks/new`, `/api/cards`
- [x] Standard-format deck validation (MTG + Pokémon) — `lib/validation/`, live feedback in deck pane
- [x] Deck analysis (type balance, mana/energy curve) — `lib/analysis/`, bars in deck pane; plus opening-hand odds (MTG, `lib/analysis/odds.ts`, hypergeometric per copy-count tier, free forever per strategy §4)
- [x] Deck persistence + shareable URLs — `/decks/[id]`, `saveDeckAction`, `lib/decks.ts`

### Phase 3 — Polish

- [x] Combo suggestions — `lib/suggestions/` keyword extraction + `/api/cards?mode=suggest` (MTG only)
- [x] Error/loading/empty states — `loading.tsx`, `not-found.tsx`, inline API error states
- [x] Mobile pass — 375px viewport E2E (stacked panes, no horizontal overflow), touch-size controls, iOS input zoom fix
- [x] Accessibility pass — axe (wcag2a/2aa) E2E on 9 routes (home, catalog, builder, card detail, gallery, community, pro, disclosure, 404), reflow guard at 640px and 320px, aria-live on issues, ≥24px targets, AA contrast on `success`

### Phase 4 — Launch

- [x] GitHub repo created (`Bookfan97/deck-builder`, private) and pushed; CI green on first run
- [ ] Vercel deploy — **blocked**: account-level "fair use limits" block on the Vercel team; owner must resolve in the Vercel dashboard, then `vercel link` + `vercel env add DATABASE_URL production` + `vercel --prod`
- [x] Monitoring + error tracking — Sentry env-gated (ADR 0006): `instrumentation.ts` (`register` + `onRequestError`), `instrumentation-client.ts`, `error.tsx` capture, all dormant until `NEXT_PUBLIC_SENTRY_DSN`; forced-failure test proves a real envelope reaches a local sink (219 unit green, build green). Owner steps: create Sentry project + set DSN, source maps (`SENTRY_AUTH_TOKEN`) — ADR 0006 follow-ups
- [x] Final E2E QA — 39 unit + 10 E2E green locally and in CI
- [x] Arcjet API protection — `@arcjet/next` on `/api/cards`, `/api/resolve`, and community actions (replaces in-memory limiter); Shield LIVE + sliding 30/10s per IP; DRY_RUN remote rule staged; 429s verified live + in console
- [x] Gallery Pokémon decks — 3 entries (`dragapult-dusknoir`, `raging-bolt-ancients`, `mega-gardevoir`) authored from live pokemontcg.io data, engine + existence tests green; gallery now shows all 6 decks (ADR 0001 task 1 complete — only task 8/TCGdex Pokémon pricing remains)
- [x] TCGdex Pokémon pricing (ADR 0001 task 8) — `lib/api/tcgdex.ts` (id mapping verified live, max 5 in flight) wired into `getDeckPrices`; all 6 gallery decks render real totals (Pokémon ≈ $20-39, energies honest-null); gallery feature now fully done — 114 unit / 37 E2E green

## Card image allowlist (2026-12-31)
- Saved decks accepted any string as a card image URL, and `images.unoptimized` means `remotePatterns` is never enforced, so a published deck could make viewers load any image. `lib/card-image-url.ts` now holds the one host list (used by `next.config.ts` too) and `safeCardImage`: https, listed host, no port or credentials.
- A disallowed image is **dropped, not rejected** (the card keeps its placeholder), so older rows can still be re-saved and restored. Applied on write in `validateDeckInput` and on read in `getDeck`, which every stored-card renderer goes through. Read stored cards through `getDeck`, not a raw `decks` select.
- `lib/import` and `lib/collection` store no image URLs. No schema or data migration; stored rows are cleaned on read.

## Clerk production preparation

Replaced the removed Clerk Core 3 visibility components in account navigation. The production build passed with Deck Lint credentials from Doppler (`deck-builder-site/prd`). Dedicated Neon project `decklint-production` has migrations 0000–0006 applied. Its DATABASE_URL is in the same production config. Clerk’s hosted portal passed real email sign-up and a separate password sign-in with new-device email verification. Both test sessions were revoked. Vercel blocked project creation on fair-use grounds. Deployment, apex DNS and verification of the app session after redirect remain pending.

Hosting is on hold. Local browser verification with Clerk development credentials passed sign-up, test email code, password sign-in, My decks, reload, and sign-out. Regression check: open /decks signed out, sign in from home, then click My decks. A full navigation now avoids reusing the signed-out redirect. Run Next with localhost as both the bind host and browser host for this check.

## Brand mark and favicon

Added Decklint logo SVGs in `public/brand/` and set the mark as the app icon (`app/icon.svg`, `app/favicon.ico`, replacing the Create Next App default). Not yet checked in a running app.
- [x] Pro collection tracking (NDA-319, strategy §4 born inside Pro) — `collection_items` table (migration 0007, generate-only, NOT applied), `lib/collection/` dialect-tolerant CSV parser (Moxfield/Archidekt/MTGGoldfish/Deckbox) + trust-boundary validation, fail-closed `collectionEnabledFor` gate (lib/billing/collection.ts), `/collection` page (404 without billing env, Pro prompt for free/signed-out, paginated list) + paste-preview-import client, nav link env-gated; 247 unit / pro.spec 6/6 / lint / tsc / build green (2026-12-23). Deck-vs-collection build check = future work
- [x] Pro deck version diff view (NDA-361, ADR 0005 follow-up) — pure `lib/diff.ts` `diffVersions` (field-level add/remove/quantity + name/format over two stored snapshots; computed at read time, no migration), `/decks/[id]/history/diff` sub-route with two native selects (GET form, defaults to newest pair), same gates as history (404 without billing, 404 non-owner, fail-closed `historyEnabledFor` Pro prompt before any data), "Compare versions" link on history page (≥2 versions); 290 unit / pro.spec 7/7 / lint / tsc green (2026-12-24). Named checkpoints explicitly out (ADR 0005:77)

- [x] Sandbox catalog UI (`/pricing`): Starter, Pro, and Advanced, monthly and annual billing, localized Paddle price previews, one-page overlay checkout, and `/welcome` return. Sandbox checkout completion requires a client-side token and a default payment link.
- [x] Paddle fulfillment code: signed customer, subscription, and transaction events, tier access, and account billing portal. Migration 0008 is applied to Neon. Production (decklint.com) is deployed with the sandbox client token, webhook secret, and default payment link configured; signature verification is verified live (signed → 200, unsigned/tampered/stale → 400). Pending: end-to-end test purchase and subscription lifecycle verification.

- [x] Crawl signals on the public domain (DEF-6777): `lib/site-url.ts` is the single origin (NEXT_PUBLIC_SITE_URL, else https://decklint.com in production, never VERCEL_URL) used by robots, sitemap and `metadataBase`; root layout adds `alternates.canonical: "./"` so each page self-canonicalizes; sitemap drops render-time `lastModified`. All six sitemap URLs return 200 on decklint.com. Unit tests, tsc, eslint green (2026-12-28). Live robots/sitemap output verifies only after deploy.
- DEF-6777 verification (2026-12-28) — production build and 406 unit tests pass. Dynamic card and deck metadata inherit the root canonical. Generated robots, sitemap and sampled page canonicals match the public origin. All six public URLs returned 200 without sign-in, and live robots, sitemap and page canonicals match. PR #22's merge appeared in the local history during verification. This verification performed no merge or deployment.

## TCGdex card images (2026-12-31)
- Pokémon card images were broken: TCGdex asset URLs are `{base}/{quality}.{extension}` (tcgdex.dev/assets) and the app built `{base}.png`, which mostly 404s. `lib/tcgdex-image.ts` now builds `/low.webp` (lists, decks) and `/high.webp` (card detail); gallery files were rewritten, and `getDeck` rewrites the old form in saved decks on read (no data migration).
- All 95 gallery URLs returned 200 in both qualities on 2026-12-31. Not checked in a browser.

## Learn to play area (2026-12-29)
- Added free `/learn` hub, `/learn/[game]`, `/learn/[game]/[lesson]` (MTG and Pokémon, 6 lessons each) from typed content in `content/learn/`; nav link and sitemap entries added.
- Starter decks come from the gallery (`starterSlugs`): added Mono-Green Landfall, Festival Lead and Basic Box (3 new gallery decks, lists from Dec 2026 tournament results; Mono-Green swaps Fabled Passage for Forest to survive Jan 2027 rotation). Legality proven live by gallery.test.ts. Added `/learn/[game]/glossary`, a printable glossary and cheat sheet per game. Added one self-check quiz question per lesson (`components/lesson-quiz.tsx`, local state only). Added Article and BreadcrumbList JSON-LD on lesson pages and BreadcrumbList on game pages (`lib/learn-json-ld.ts`; no HowTo/FAQ markup). `next build` and a browser check are still not run. Research: `reports/Learn to play and starter decks.md`.
- Unverified: Pokémon rulebook currency (Mega Evolution era), Wizards Fan Content Policy fit with the Pro tier (keep all learn content free). Not run: `next build`, browser check.

## Sandbox billing hidden on the live site (2026-12-29)

- `billingHidden()` (`lib/billing/checkout.ts`): a Vercel production deployment without `NEXT_PUBLIC_PADDLE_ENV=production` hides billing. `/pricing` 404s, `/pro` says Pro is not available yet, and `billingConfig()` is null, so Collection, deck history, deep analysis and the free deck cap go dormant too. Previews and local runs keep the sandbox. Webhook and `/account` are unchanged.
- Before going live: `/pricing`, `/account` and `paddle-server.ts` are still sandbox-only; privacy, terms and refund pages are missing.

## Policy pages (2026-12-29)

- `/privacy`, `/terms`, `/refund` added, linked in the footer and sitemap. Operator shown as "Decklint"; refunds 14 days.
- **Stopgap (merged with placeholders, then replaced):** contact is the public GitHub issues page and the terms name no governing law. Still open in NDA-452: a private contact form (NDA-450), governing law and the owner's review. No legal review.

## Site name and link previews (2026-12-29)

- Page titles, header and copy say "Decklint". Default Open Graph and Twitter tags plus a generated preview image (`app/opengraph-image.tsx`).
- The policy pages use the new name in their titles.

## UI layout cleanup (2026-12-29)
- Tidied header, card filters, builder search controls and gallery card headings. Type-check, lint and 416 tests pass; 2 live card-API tests could not reach the network. Playwright e2e and `next build` not run.
- `.claude/launch.json` starts the dev server with `--webpack`, which renders without Tailwind styles (only the Turbopack Tailwind loader is installed).

## UI audit fixes (2026-12-30)
- Route audit (`docs/ui-audits/2026-12-29-core-flow.md`, verdict Block) fixed at the three HIGH root causes: `Skeleton` now carries `motion-reduce:animate-none` (`components/ui/skeleton.tsx`); legality flag and catalog tile subtitle promote to `text-foreground` on hover via `group-hover` (`components/legality-flag.tsx`, `app/cards/page.tsx` — group class added to the tile link); `/pricing` config errors now show "Pricing isn't available right now — check back soon." with causes in server logs (`app/pricing/page.tsx`).
- Verified: 418 unit tests pass; live probes confirm hovered subtitle/flag compute to `text-foreground` on cards + builder, pricing renders the friendly copy with no env-var leak, compiled CSS includes the `animation: none` reduced-motion rule. 12 MEDIUM / 9 LOW audit findings remain open (see report).
- MEDIUM pass (2026-12-30): `<a>` added to the `--control-border` element rule (`app/globals.css` — link-styled buttons and tile borders now 3.23:1); hover/active added to home CTAs, catalog Search, gallery copy-CTA, builder Save/± (house `hover:bg-primary/80` idiom); card-detail Buy CTA now `Button asChild` (hover, focus ring, radius family); tile image `alt=""` + subtitle `title`; legality flag wraps instead of truncating at 320px; import gains a 200-line client pre-check (dead retry gone) and resolve now notes set/collector name mismatches (`4 Lightning Bolt (M11) 146` no longer reads ✓ silently); claim error copy names recovery; pricing sign-in uses `SignInButton` when Clerk is enabled; home inline links underlined at rest; Starter/Advanced feature lists populated with code-grounded copy (Starter: free stays free + supporter; Advanced: "Everything in Pro" — per user decision, no invented entitlements). Verified: tsc, eslint, 418 tests all pass; rendered smoke probes on `/`, card detail, catalog, `/decks`, `/pricing`.
- LOW pass (2026-12-30): claim flash drops the raw ✓ glyph; `/decks` gained a route title; "Build one" in the empty state is now a link (`EmptyState` accepts children, mirroring `ErrorState`); community filter spans are `role="group"` with `aria-current="true"`; header search submit is `disabled` while empty; deck prices/dates/plurals format through `Intl` (gallery totals now `≈ $1,076.80`; e2e regexes updated for thousands separators); synergy zero-keyword notice states the real condition (allowlisted mechanics); pricing CTA reads `Subscribe to {tier}`; ui-registry deck-row/curve entries corrected to the shipped values. Verified live: 418 tests, tsc, eslint, rendered probes (community groups/current, disabled toggle, gallery prices, `/decks` title).
- Still open from the audit: the **Missing** states — card-detail image-failure fallback, billing fine print under the plan grid, in-page `ErrorState` for the deck-list query, deck-name `n/100` counter.
- Missing states closed (2026-12-30): card detail uses `components/card-image.tsx` (`onError` → "Image unavailable" on a `bg-muted` frame; probe-verified with Scryfall aborted and on normal load); `/pricing` gained renewal/trial/cancellation fine print under the grid (grounded in the page's 7-day-trial claim + the `/account` Paddle portal); `DecksList` try/catch renders an in-page `ErrorState` with a refresh instruction instead of the root boundary; deck name shows an `n/100` counter from 80 chars (probe: 85/100); import dialog's Find cards / Import / Start over buttons gained the house hover/active treatment. Gate: 418 tests, tsc, eslint all pass. **The 2026-12-29 core-flow audit is fully worked down (findings + missing); only a formal re-audit remains optional.**

## UI audit re-audit (2026-12-30)
- Formal 8-route re-audit of the 2026-12-29 core-flow audit: **8/8 routes Approve**, report at `docs/ui-audits/2026-12-30-core-flow-reaudit.md` (wrapper reviews verbatim). All 32 claimed fixes VERIFIED with fresh measured evidence (hover pair 18.16:1, control-border 3.23:1, 0/59 clipped flags, `Intl` outputs, live reduced-motion `animationName:"none"`, image-failure aborts, `aria-current`/`role="group"` DOM probes).
- Wrappers caught three flaws in the round-1 fixes themselves, all corrected and re-probed during the run: card-image fallback contrast (4.34:1 → foreground ≈18:1), import >200 dead "Try again" (now `resolveRetryable`-gated; probe `hasRetry:false`), uneven pressed/hover states (builder Save/Suggest + community CTAs completed). One further MEDIUM from the run (pricing header billing/trial copy above the error state) fixed by moving the `<p>` into `LocalizedPlans`' success branch.
- Gates: 418 unit tests, tsc, eslint, **e2e 93/93** all green after the run's edits.
- Open from re-audit: 11 LOW (pressed-step halves on home/gallery, `required` on site-search input, `ErrorState` role prop, price `tabular-nums`, flag `leading-[1.4]`, tile `rounded-xl` concentric, "Build a deck" case, `ui-registry.md:130` self-contradiction, header nav `aria-current`, keyless sign-in instruction, deck-list pagination Missing).
- Named for general code review (not interface): `/cards/<bad-id>` returns HTTP 200 with 404 content (soft-404 via `app/cards/loading.tsx` above `notFound()`, per `AGENTS.md:29`).

## Re-audit LOW pass + soft-404 (2026-12-30)
- Closed all 11 re-audit LOWs: pressed (`active:translate-y-px`) steps on home hero CTAs, gallery CTA/filters; site-search now validates via `required` on the input instead of an invisible `disabled` submit; `ErrorState` gained an `announcement` prop (`status` for the pricing availability notice); pricing figures `tabular-nums`; legality flag `leading-[1.4]`; catalog tile `rounded-xl` (concentric with 4+8+1); community "Build a deck" sentence case; `ui-registry.md:130` now documents `aria-current="true"` (self-contradiction fixed); header nav current-route cue via new `components/nav-links.tsx` (`aria-current="page"` + rest underline, exact match); keyless pricing no longer prints a sign-in instruction with no control; personal deck list capped at `DECK_LIST_LIMIT = 50` with a "50 most recent — use search" note.
- **Soft-404 fixed:** deleted `app/cards/loading.tsx` (its shell streamed HTTP 200 above `cards/[game]/[id]`'s `notFound()`, per the AGENTS.md loading rule). `/cards` keeps its skeleton as an in-page `Suspense` + `connection()` (`CardResults` + `ResultsSkeleton` in `app/cards/page.tsx`, the documented pattern). `tests/loading-routes.test.ts` updated (417 unit tests); new `tests/e2e/notfound.spec.ts` locks both dead-card and bad-game URLs to real 404s. Card detail now matches `/decks/[id]`'s precedent: buffered render, correct status, no route-level skeleton.
- Gates after the pass: tsc clean, eslint clean, **417 unit**, **`next build` exit 0** (first build this session), **e2e 95/95** (incl. the 2 new 404 specs). One Turbopack FSEvent panic on the first e2e attempt was an infra flake; immediate retry passed clean.

## UI look-and-feel, steps 0 and 1 (2026-12-31)
- Done: button consolidation onto `buttonVariants`; warm neutrals, `--radius` 0.5rem, chart tints; mono nav/buttons; Build CTA; phone header rows; breadcrumbs on detail routes.
- Fixed: unstyled local preview (`.claude/launch.json` forced `--webpack`; Tailwind is wired for Turbopack only).
- Next: step 2, builder rebuild (panes, shadcn Charts, auto-animate, number-flow), plus legal-only filter, card preview and phone deck bar.

## UI look-and-feel, step 2: builder (2026-12-31)
- Done: two-pane builder, phone deck sheet, legal-only filter, card preview, shadcn Charts curve, auto-animate, number-flow.
- Not done: Playwright e2e and axe have not run on this (dev server cannot start in the agent sandbox).
- Next: step 3, deck view sectioning.

## UI look-and-feel, step 3: deck view sections (2026-12-31)
- Done: saved deck view split into Analysis / Cards / Actions anchored sections with a sticky section nav; header stacks on phones. Curve already on shadcn Charts from step 2.
- Not done: Playwright e2e, axe and a real print check have not run locally.
- Next: step 4, catalog and card detail.

## UI look-and-feel, step 4: catalog and card detail (2026-12-31)
- Done: catalog inputs use the shared field class (3:1 control border, Button radius) with mono labels; Previous/Next are outline buttons; search box has its own row on phones; card detail image is larger and framed, data is mono, rules text stays sans.
- Not done: Playwright e2e and axe have not run locally.
- Next: step 5, gallery and community deck covers.

## UI look-and-feel, step 5: gallery and community covers (2026-12-31)
- Done: key-card cover strip on gallery and community tiles; community tiles show the publish date. Covers only load images from known card hosts (`lib/card-image-url.ts`, same file as the PR 37 fix).
- Not done: author names (decks store only an owner id); community covers not seen with real images locally (seed decks have none); e2e and axe not run locally.
- Known: many Pokémon `.png` image URLs fail upstream, leaving "Image unavailable" tiles; fix proposed separately.
- Next: step 6, home hero and feature grid.

## UI look-and-feel, step 6: home hero and feature grid (2026-12-31)
- Done: card-art hero that fans out with Motion (reduced motion respected); feature grid is one wide tile and two half tiles, each with a small example. Last step of `docs/specs/ui-look-and-feel.md`.
- Not done: e2e and axe not run locally; reduced motion not checked in a browser.


## Community authors and glob advisory (2027-01-01)
- Done: community tiles show "by <username>" (`lib/author-names.ts`); privacy policy says so. Editing a published, owned deck without being signed in as its owner unpublishes it. npm override moves Sentry's `glob` to 15.0.5 or later.
- Not done: usernames are not enabled in Clerk, so no author shows until they are.
