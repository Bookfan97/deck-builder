# Library Docs

Project-specific usage patterns for every major dependency. Read the relevant section before implementing any feature that touches these libraries.

---

## Next.js (App Router, v16.5)

**Purpose:** web app framework, routing, rendering on Vercel.
**Key patterns learned the hard way:**
- `searchParams` and `params` are **Promises** — await them
- **Cache Components is on** (`cacheComponents: true`): request-bound reads (`params`, `searchParams`, DB) at page top fail prerender with `blocking-prerender-dynamic` — either set `export const instant = false` (pages where request data decides the whole render: `/cards`, `/decks/[id]`, edit) or wrap in `<Suspense>`. The bundled docs in `node_modules/next/dist/docs/` are the source of truth — read them before writing code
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
- Neon MCP tools exist for admin work, but app code always goes through `DATABASE_URL`

## Clerk (@clerk/nextjs v7.15)

**Purpose:** sign-in, deck ownership ("my decks", claiming).
**Key patterns:**
- **Everything is env-gated**: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` absent → no `ClerkProvider`, no auth UI in the DOM, plain middleware instead of `clerkMiddleware`, `auth()` guarded by try/catch (it throws without middleware). The app must run fully unauthenticated
- `middleware.ts` protects **only `/decks`** (my-decks index) — building/sharing/token-editing stay public (free-tier guarantee)
- **Client-side Clerk code must go through `components/clerk-slots.tsx`** (`ClerkGate`, `AuthButtonSlot`, `PublishControlsSlot`): a static or server-side `dynamic()` import of `@clerk/nextjs` put ~208KB of Clerk into every page. The slots read the build-time env, render null without keys, and lazy-load the real component so keys-less builds never fetch Clerk chunks. Server-only `auth()` imports from `@clerk/nextjs/server` are fine.
- Server actions use `auth().userId`; claim flow is a **form action + redirect with `?claim=` status** (no client JS needed)
- E2E asserts the *degraded* state while keys are absent; sign-in flow verification needs real keys (MCP connection was Unauthorized)
- Modal `SignInButton` — no `/sign-in` route files needed

## Tailwind CSS + shadcn/ui

**Purpose:** styling and UI primitives.
**Key patterns:** semantic tokens only (`bg-primary`, `text-destructive`, `text-success` — success added in `globals.css`, AA-contrast green); Nova preset; register new components in `context/ui-registry.md`. Inputs use `text-base sm:text-sm` (iOS focus-zoom); flex rows that can wrap on mobile need `flex-wrap`.

## Scryfall API (MTG)

**Purpose:** MTG card search, detail, named lookup (import resolution).
**Key pattern:** `searchCards(query)` → `/cards/search?q=`, `getCard(id)`, `getNamed(name, {set, collector})` (set+collector → exact → fuzzy fallback with `approximate`/`setHonored` flags). Empty query → `[]`, 404 → `[]`/`null`, errors throw.
**Constraints:** **custom `User-Agent` required** (default library UAs get 400 `generic_user_agent` — see `HEADERS` in `lib/api/scryfall.ts`); free, no key; responses cached via `next: { revalidate }` (1h search, 24h card). Card objects carry `legalities` (per-format, captured into deck cards), `prices.usd`, `tcgplayer_id`.

## pokemontcg.io API (Pokémon)

**Purpose:** Pokémon card search/detail — **DEGRADED, migration pending**.
**Key pattern:** queries must be field-scoped and quoted: `q=name:"pikachu"` — bare terms and wildcards 500; custom `User-Agent` required (default/curl UAs 500 too).
**Constraints:** **deprecated — keys die 2027-03-01; service has been returning 500s/timeouts consistently.** Target replacement: TCGdex (free, no key, MIT data) — but its TLS was serving a Traefik self-signed cert (probe first: `curl https://api.tcgdex.dev/v2/en/cards?name=pikachu&limit=1`). Tracked in Linear NDA-285. Until migration: surface the friendly error state, never retry aggressively.

## qrcode

**Purpose:** share-link QR codes on the deck view (`components/share-buttons.tsx`).
**Key pattern:** `QRCode.toDataURL(shareUrl, { width: 320, margin: 1 })` client-side; the share URL must be **absolute** (built from `x-forwarded-*` headers server-side).

## Vitest / Playwright

**Purpose:** unit + E2E tests.
**Key patterns:**
- Vitest needs the `@` alias in `vitest.config.ts` (tsconfig paths aren't read automatically)
- Playwright: `reuseExistingServer` + port 3100; DB-dependent tests `test.skip(!!process.env.CI, "DATABASE_URL not configured in CI")`; **lingering-DOM pattern** — after client navigations the previous route can stay mounted hidden, so use `.filter({ visible: true })` on assertions that could match twice
- Unit tests mock `fetch`; API quirks (headers, query formats) are asserted in tests so they can't regress
