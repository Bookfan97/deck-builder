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
**Key pattern:** <!-- TODO: fill in — search endpoint usage, caching strategy, rate limits -->
**Constraints:** free, no key; respect rate limits via caching in Postgres

### pokemontcg.io API (Pokémon)

**Purpose:** Pokémon card search and detail data
**Key pattern:** <!-- TODO: fill in — API key handling, card search endpoints -->
**Constraints:** free tier requires API key; cache responses

### Vitest / Playwright

**Purpose:** unit and E2E tests
**Key pattern:** <!-- TODO: fill in after test setup -->
