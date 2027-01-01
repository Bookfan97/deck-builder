# Library Docs

Project-specific usage patterns for every major dependency. Read the relevant section before implementing any feature that touches these libraries.

---

## Next.js (App Router, v16.5)

**Purpose:** web app framework, routing, rendering on Vercel.
**Key patterns learned the hard way:**
- `searchParams` and `params` are **Promises** — await them
- **Cache Components is on** (`cacheComponents: true`): request-bound reads (`params`, `searchParams`, DB) at page top fail prerender with `blocking-prerender-dynamic` — either set `export const instant = false` (pages where request data decides the whole render: `/cards`, `/decks/[id]`, edit) or wrap in `<Suspense>`. The bundled docs in `node_modules/next/dist/docs/` are the source of truth — read them before writing code
- **A request-time `notFound()` can never change the HTTP status under cacheComponents**: the prerendered shell has already committed 200, even with `instant = false` and even after `await connection()` (both proven 2026-12-26; docs: `loading.md` "Status codes"). Run the existence check in `proxy.ts` before streaming and rewrite to `/_not-found`, which answers a real 404 with the not-found UI; see the deck guard there (fail open on any error)
- **One dev server per project** — a stray `next dev` (check `.next/dev/logs`) makes Playwright's webServer fail with `EADDRINUSE`-style "Another next dev server is already running"; kill by PID from the error message
- `opengraph-image.tsx` renders via satori: **every div with >1 child needs explicit `display: flex`** (multi-expression JSX text counts as multiple children)
- Special files (`opengraph-image`) are dynamic per-params — safe for CI builds without `DATABASE_URL` (lazy `getDb` only throws when called)
- The AGENTS.md Next.js block is rewritten by `next dev` (`generate-agent-files.js`) — commit its changes, don't fight them

## Drizzle + Neon Postgres

**Purpose:** deck persistence, ownership, card metadata.
**Key patterns:**
- `db/index.ts` exports **`getDb()` (lazy)** — module-level init would throw during builds/CI without `DATABASE_URL`; never import a module that touches the DB at top level
- Migrations: edit `db/schema.ts` → `npm run db:generate` → `npm run db:migrate` (drizzle-kit reads **`.env` only**, not `.env.local` — that's why the env file is named `.env`)
- Deck rows: `cards` jsonb (StoredCard[]), `edit_token` (uuid, edit rights), `owner_id` (Clerk user, nullable = unclaimed)
- Collection rows (`collection_items`, NDA-319): one per owner+card printing, `set_code`/`collector_number` are `''` (not NULL) so the upsert merge key is a plain unique index; import upserts replace quantity (idempotent re-import)
- Neon MCP tools exist for admin work, but app code always goes through `DATABASE_URL`

## Clerk (@clerk/nextjs v7.15)

**Purpose:** sign-in, deck ownership ("my decks", claiming).
**Key patterns:**
- **Everything is env-gated**: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` absent → no `ClerkProvider`, no auth UI in the DOM, plain middleware instead of `clerkMiddleware`, `auth()` guarded by try/catch (it throws without middleware). The app must run fully unauthenticated
- **Auth is resource-based**: `proxy.ts` (renamed from `middleware.ts` — Next 16 deprecated that convention) only provides Clerk *context* when keys exist; `app/decks/page.tsx` does the actual check (`auth()` → `redirect("/")` when signed-out). Path matchers (`createRouteMatcher`) are gone — Clerk deprecated them in favor of this pattern. Only the my-decks index is gated; building/sharing/token-editing stay public (free-tier guarantee). Since 2026-12-26 the proxy also runs the deck guard: `/decks/<id>` existence plus `?edit` token checked before streaming (the only place a real 404 status can be set under cacheComponents), rewriting to `/_not-found`, fail-open on any error. Note `clerkMiddleware(handler)` calls the handler as `(auth, request, event)` with auth first, so wrap your `(req) => …` handler explicitly.
- **Client-side Clerk code must go through `components/clerk-slots.tsx`** (`ClerkGate`, `AuthButtonSlot`, `PublishControlsSlot`): a static or server-side `dynamic()` import of `@clerk/nextjs` put ~208KB of Clerk into every page. The slots read the build-time env, render null without keys, and lazy-load the real component so keys-less builds never fetch Clerk chunks. Server-only `auth()` imports from `@clerk/nextjs/server` are fine.
- Server actions use `auth().userId`; claim flow is a **form action + redirect with `?claim=` status** (no client JS needed)
- E2E asserts the *degraded* state while keys are absent; sign-in flow verification needs real keys (MCP connection was Unauthorized)
- Modal `SignInButton` — no `/sign-in` route files needed

## Arcjet (@arcjet/next v1.17)

**Purpose:** edge rate limiting + attack (Shield) protection for API routes and server actions; replaces the deleted in-memory `lib/api/rate-limit.ts`.
**Key patterns:**
- **One shared client** in `lib/arcjet.ts` (`aj`), base rule `shield({ mode: "LIVE" })`; route rules are added with `aj.withRule(slidingWindow({ mode: "LIVE", interval: 10, max: 30 }))` so clones share the decision cache. In `@arcjet/next` 1.17 the `withRule()` result is an **object**: call `protect.protect(request)` — it is not callable directly (the older skill-doc shorthand `protect(request)` is stale)
- **Env-gated like everything else**: `ARCJET_KEY` in `.env` (gitignored; `.env.example` has a commented stub). Without a key every decision is ERROR → fail-open, so CI and key-less builds run unprotected-but-alive; routes log `decision.reason.message` and continue
- **Denial mapping** in routes: `reason.isRateLimit()` → 429, catch-all `isDenied()` → 403, `isErrored()` → log-and-allow (these routes send no PII)
- **Server actions** (`app/decks/community/actions.ts`) use `protect.protect(await request())` — `request` is imported from `@arcjet/next`
- **Remote rules**: a DRY_RUN remote rate limit (`remote_rule_01ma4znqxqettr9fnsrjm4yjr4`, sliding 30/10s, match `/api/*`) mirrors the in-code policy as a no-redeploy tuning knob — promote via MCP/console only after `get-dry-run-impact` shows traffic worth it; in-code rules already enforce LIVE
- Verified end-to-end: hammering `/api/cards` yields 429s after the window, and `list-requests` shows `CONCLUSION_DENY / REASON_RATE_LIMIT` rows

## Sentry (@sentry/nextjs 11.x) — error tracking (ADR 0006)

**Purpose:** server + client error tracking; chosen over Vercel built-in (Vercel team blocked for fair use, dashboard unverifiable).
**Key patterns:**
- **Env-gated like everything else**: one var `NEXT_PUBLIC_SENTRY_DSN` (public by design) gates everything; absent → no init, no network, no Sentry chunk fetched (the `components/clerk-slots.tsx` lazy-import pattern)
- **Server**: `instrumentation.ts` — `register()` inits only when `NEXT_RUNTIME === "nodejs"` + DSN; `onRequestError` → `Sentry.captureRequestError(error, {path, method, headers}, context)` (self-flushes via `waitUntil`; SDK scrubs sensitive headers/cookies by default). Edge runtime (`proxy.ts`) not inited yet
- **Client**: `instrumentation-client.ts` dynamic-imports init behind the build-time gate; `app/error.tsx` `useEffect` reports caught route failures the same way. No `withSentryConfig` yet — source maps (`SENTRY_AUTH_TOKEN`) are a documented owner follow-up
- **Proof without an account**: `tests/monitoring.test.ts` points the real SDK at a local HTTP sink and asserts a forced error's envelope arrives; `tests/error-boundary.test.ts` covers the `error.tsx` path (mocked) and the no-DSN dormancy

## Tailwind CSS + shadcn/ui

**Purpose:** styling and UI primitives.
**Key patterns:** semantic tokens only (`bg-primary`, `text-destructive`, `text-success` — success added in `globals.css`, AA-contrast green); Nova preset; register new components in `context/ui-registry.md`. Inputs use `text-base sm:text-sm` (iOS focus-zoom); flex rows that can wrap on mobile need `flex-wrap`.

## Motion (motion 15.x)

**Purpose:** animation on showcase surfaces only (home hero; later deck covers). App routes stay restrained.
**Key patterns:** import from `motion/react` inside a `"use client"` component; wrap in `<MotionConfig reducedMotion="user">`. Animate transforms only for above-the-fold content, so it is visible before hydration and reduced-motion visitors get the final layout without hydration mismatch. No scroll effects on app routes.

## Scryfall API (MTG)

**Purpose:** MTG card search, detail, named lookup (import resolution).
**Key pattern:** `searchCards(query)` → `/cards/search?q=`, `getCard(id)`, `getNamed(name, {set, collector})` (set+collector → exact → fuzzy fallback with `approximate`/`setHonored` flags). Empty query → `[]`, 404 → `[]`/`null`, errors throw.
**Constraints:** **custom `User-Agent` required** (default library UAs get 400 `generic_user_agent` — see `HEADERS` in `lib/api/scryfall.ts`); free, no key; responses cached via `next: { revalidate }` (1h search, 24h card). Card objects carry `legalities` (per-format, captured into deck cards), `prices.usd`, `tcgplayer_id`.

## TCGdex (Pokémon card source + prices)

**Purpose:** the single Pokémon upstream — search, card detail, import name-resolution and USD prices (`lib/api/tcgdex.ts`; ADR 0003 card source, ADR 0001 task 8 prices). pokemontcg.io was retired 2026-12-18 (client and key deleted).
**Key patterns:**
- Host is **`https://api.tcgdex.net/v2/en`** — no auth, no key. The `.dev` host answers `404 page not found` for every route; that dead host is what the old "TCGdex is down / self-signed cert" block was probing
- **Search** (`searchCards`): `GET /cards?name=<q>` is a case-insensitive substring filter with `pagination:itemsPerPage` (unknown params silently return `[]` — including `limit`). The endpoint returns **CardBrief only** (`{id, localId, name, image}`), so the client hydrates full cards per id (max 5 in flight, fetch-cached 1h/24h) and attaches PTCGL set codes — card objects and the `/sets` **list** both lack `abbreviation.official`; only `/sets/{id}` has it, so each distinct set is fetched on demand
- **Lookup by id**: `toTcgdexId()` is **dual-shape** (ADR 0003): unpadded pokemontcg set segments map forward (`me1`→`me01`, `sv6pt5`→`sv06.5`), already-TCGdex forms pass through, localId always pads to 3 digits; overrides for `zsv10pt5`→`sv10.5b` and `30c`→`30th`. Unmappable shape → null (unpriced / notFound), never a throw
- **Import resolve** (`findByName`): laxist name search, case-insensitive exact-name filter, requested PTCGL set-code preference with the `setHonored` flag — mirrors the retired pokemontcg semantics
- **Detail** (`getCard`): dual-shape id → `/cards/{id}`; 404/unmappable → null; TCGdex serves **one** extension-less image URL (append `.png`) and **numeric** `hp`
- Price = `pricing.tcgplayer.normal.marketPrice`, `holofoil.marketPrice` fallback (USD). 404 and pricing-less cards (basic energies — which also have **no images**; their rows keep stored pokemontcg URLs) are legitimate nulls; any other failure throws so the 24h `use cache` entry never caches an outage as "everything is free"
- Max **5 requests in flight** (ADR task 8 policy, all paths); the pricing layer's 24h cache is the local caching their FAQ asks for
- Endpoint research + live-verified shapes: `research_notes/Pre-built decks and deck pricing/Pokemon price source.md` (branch `research/pokemon-price-source`)

## Paddle (@paddle/paddle-node-sdk 3.x) — billing (ADR 0004)
- **Webhooks** use `Webhooks.unmarshal(rawBody, signingSecret, signature)` with the SDK's Node runtime. Read the exact request with `request.text()`. Database errors return 500 so Paddle can retry.
- **Ownership** comes from the server-created checkout transaction recorded for the Clerk user. A completed transaction links that user to the Paddle subscription and customer when the purchased price matches. Existing attributed subscriptions retain their owner.
- **Persistence** uses atomic upserts keyed by Paddle ID. Lifecycle and customer updates only apply when the incoming event is newer. Transaction completion never changes subscription status.
- **Existing /pro billing** initializes Paddle through `@paddle/paddle-js` and opens the server-created transaction. Its browser client receives the configured public token and environment.
- **Sandbox catalog**: `/pricing` uses `@paddle/paddle-js` with an explicit sandbox environment and a `test_` client token. Forward a request country to `PricePreview` only when present and render `formattedTotals.total` directly. Edit tier copy and price mappings in `app/pricing/tiers.ts`. Signed-in catalog checkout uses the server-tracked transaction to provision the matching tier.
- **Portal**: `paddle.customerPortalSessions.create(customerId, [subscriptionId])` → `urls.general.overview`; created on click by `openPortalAction` from the session user's own row (never a client-supplied id).
- `/pro` is dormant unless API key + client token + both price ids are set; the success URL (`/pro?checkout=complete`) only shows a message.

## qrcode

**Purpose:** share-link QR codes on the deck view (`components/share-buttons.tsx`).
**Key pattern:** `QRCode.toDataURL(shareUrl, { width: 320, margin: 1 })` client-side; the share URL must be **absolute** (built from `x-forwarded-*` headers server-side).

## Vitest / Playwright

**Purpose:** unit + E2E tests.
**Key patterns:**
- Vitest needs the `@` alias in `vitest.config.ts` (tsconfig paths aren't read automatically)
- Playwright: `reuseExistingServer` + port 3100; DB-dependent tests `test.skip(!!process.env.CI, "DATABASE_URL not configured in CI")`; **lingering-DOM pattern** — after client navigations the previous route can stay mounted hidden, so use `.filter({ visible: true })` on assertions that could match twice
- Unit tests mock `fetch`; API quirks (headers, query formats) are asserted in tests so they can't regress
