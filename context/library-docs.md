# Library Docs

Project-specific usage patterns for every major dependency. Read the relevant section before implementing any feature that touches these libraries.

---

## Dependencies

<!-- Auto-detected from package.json — one section per major library -->
<!-- TODO: populate after `npm install` — project is greenfield, package.json not yet created -->

### Next.js (App Router)

**Purpose:** web app framework, routing, rendering on Vercel
**Key pattern:** server components by default; client components only where interactivity is needed (deck builder, card search)
**Constraints:** read `node_modules/next/dist/docs/` before writing code — this version may differ from training data (see AGENTS.md)

### Drizzle + Neon Postgres

**Purpose:** deck persistence, card data cache
**Key pattern:** <!-- TODO: fill in after schema is written -->

### Tailwind CSS + shadcn/ui

**Purpose:** styling and UI primitives
**Key pattern:** semantic tokens only; register new components in `context/ui-registry.md`

### Scryfall API (MTG)

**Purpose:** MTG card search and detail data
**Key pattern:** `searchCards(query)` → `/cards/search?q=`, `getCard(id)` → `/cards/:id`; empty query → `[]`, 404 → `[]`/`null`, errors throw
**Constraints:** **requires a custom `User-Agent`** (rejects default library UAs with 400 `generic_user_agent` — see `HEADERS` in `lib/api/scryfall.ts`); free, no key; responses cached via `next: { revalidate }` (1h search, 24h card)

### pokemontcg.io API (Pokémon)

**Purpose:** Pokémon card search and detail data
**Key pattern:** queries must be field-scoped and quoted: `q=name:"pikachu"` — bare terms and wildcards (`pikachu*`) return 500; user-supplied quotes are stripped before wrapping
**Constraints:** **custom `User-Agent` required** (default/curl UAs get 500s); optional `POKEMONTCG_API_KEY` env var (works unauthenticated at lower limits); free tier; responses cached via `next: { revalidate }` (1h search, 24h card); service has periodic outages — surface the friendly error state, don't retry aggressively

### Vitest / Playwright

**Purpose:** unit and E2E tests
**Key pattern:** <!-- TODO: fill in after test setup -->
