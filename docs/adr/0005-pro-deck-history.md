# 0005. Pro deck history: a version table written inside the deck update

**Date**: 2026-12-19
**Status**: Proposed

## Summary

Pro users get a version history for the cloud decks they own. Every saved edit stores the deck's previous contents as a row in a new `deck_versions` table. Each deck keeps its last 30 versions. A Pro owner can list the versions and restore one. Restoring first saves the current contents as a version, so a restore can always be undone. Free users, signed out users and the app with billing switched off see no change at all. History is gated by `isPro` from ADR 0004. If a subscription ends, the stored versions stay in the database but are hidden and no new ones are recorded until the user is Pro again.

## Requirements

**Acceptance criteria**:

- **AC-1**: When the owner of an account owned deck is Pro, updating the deck stores its previous name, format, cards and card count as one `deck_versions` row, in the same database transaction as the update. If either write fails, neither is kept.
- **AC-2**: Each deck keeps at most 30 versions. Recording a new one deletes the oldest extras in the same transaction.
- **AC-3**: A Pro owner can open the history page for their own deck, see versions newest first with a time and card count, and restore one. Restoring goes through the normal update path, so it records the current contents as a new version first and re runs the publish rule from ADR 0002 (a restored deck that fails validation is unpublished).
- **AC-4**: Nobody else can read or restore versions. The page and the restore action check the signed in user against the deck owner and check `isPro`. The edit token alone grants nothing here.
- **AC-5**: When billing is not configured, nothing records, the history link is absent and the page returns not found. Free users, signed out users and unclaimed decks follow the existing code path with no extra queries beyond the one entitlement check for owned decks.
- **AC-6**: When a Pro owner lapses, no new versions are recorded and the page shows a short message that history returns with Pro. Stored versions are kept, not deleted.
- **AC-7**: Deleting a deck removes its versions (foreign key with cascade).

## Decision

**Chosen option**: Option A, a separate `deck_versions` table written in the same transaction as the deck update.

- **A: separate table, written in the update transaction.** Simple to reason about, easy to cap at 30 per deck, and a failed write cannot leave a deck changed without its history. **Chosen.**
- **B: a jsonb array of versions inside the `decks` row.** No new table, but every edit rewrites a growing row, listing loads all versions, and the cap needs array surgery. Rejected.
- **C: store diffs instead of full snapshots.** Smaller rows, but restoring needs replaying diffs and a bug corrupts old versions. A deck is at most a few KB of cards, so full snapshots at 30 per deck are cheap. Rejected.

**Defaults picked with the owner (recorded so they are not re asked):**

- Record on every saved edit (not manual checkpoints, not daily).
- Keep the last 30 versions per deck.
- Actions are list and restore. No diff view in this release.
- On lapse, keep stored versions and hide them until Pro returns.

**Data model.** New table `deck_versions`:

- `id` uuid primary key, default random
- `deck_id` uuid not null, references `decks(id)` on delete cascade
- `owner_id` text not null (the Clerk user id at the time, kept for cheap ownership checks)
- `name` text not null, `format` text not null, `cards` jsonb not null, `card_count` integer not null
- `created_at` timestamp not null, default now
- index on (`deck_id`, `created_at` descending)

`game` is not copied. A deck's game never changes after it is saved.

**Recording rule.** In `updateDeck`, after the existing lookup, if the deck has an owner and a `shouldRecord(ownerId)` callback returns true, run one `db.batch` with: the owner advisory lock from ADR 0004 (`ownerLockSql`), then an `insert ... select` that copies the current row into `deck_versions`, then the existing update, then a prune delete that keeps the newest 30. The callback is supplied by the server action so `lib/decks.ts` stays free of billing code. The callback is `isPro` for the owner and returns false if billing is not configured. Unlike the deck cap (which fails open), a failed entitlement lookup here fails closed: no version is recorded and the edit still saves.

**Read and restore.** New route `/decks/[id]/history` (server component, `instant = false`). It reads the session user, loads the deck, requires `deck.ownerId === userId` and `isPro`, then lists versions. A server action `restoreVersionAction(deckId, versionId)` repeats those checks, loads the version, reads the deck's edit token on the server (never sent to the browser for this) and calls `updateDeck` with the version's contents. That reuses recording and the publish rule.

**UI.** A "History" link on the deck page, shown only to a Pro owner. The history page is a plain list with a Restore button per row and a confirmation line. Style with token classes only (no hex, no raw Tailwind colors).

**Implementation skills**: none beyond the project's own Drizzle and Clerk conventions in `context/library-docs.md`.

## Build plan

Approach: Tracer Bullet, thin end to end first.

1. **Schema and recording (AC-1, AC-2, AC-5, AC-7).** Add `deck_versions` to `db/schema.ts`, generate the migration with `npm run db:generate`, add SQL builders (`recordVersionSql`, `pruneVersionsSql`) and thread the optional `shouldRecord` callback through `updateDeck` and `updateDeckAction`. Unit tests assert the rendered SQL with `PgDialect().sqlToQuery`, as in `lib/decks-cap.test.ts`, and that free and billing off paths run the old single update.
2. **List and restore (AC-3, AC-4, AC-6).** `lib/history.ts` with `listVersions`, `getVersion`, `historyEnabledFor`; the history page; `restoreVersionAction`. Tests render the page with `renderToStaticMarkup` and call the action with mocked auth, covering: signed out, wrong owner, not Pro, lapsed, restore success, restore of a deck that must be unpublished.
3. **Dormant E2E and docs.** Playwright spec that the history route is not found and no History link shows without billing env. Update `progress-tracker.md`, `ui-registry.md`, `architecture.md`, `README.md`, `.env.example` (no new variables).

**Migration rule.** The migration must be applied before billing is switched on in an environment. Recording only runs for Pro owners, so an environment without the table and without Pro users is unaffected, but the order is still required. This sandbox cannot run migrations or reach Neon, so applying and checking it live is a human step.

## Consequences

- Storage grows by at most 30 snapshots per Pro deck. At a few KB each this is small.
- Every Pro edit costs one more statement batch. Free edits are unchanged.
- The edit token model is unchanged. History is the first feature that requires the session owner, not the token, which is deliberate: a leaked edit link must not expose past versions.
- Restore is undoable because it snapshots first. Versions beyond 30 are gone for good.
- The live behaviour (transaction atomicity, prune, `db.batch` result shape) is unverified until run against real Neon.

## Follow-up

- Run the migration and a live check on Neon: edit a Pro owned deck 32 times, expect 30 versions and the newest restoring correctly.
- A diff view between versions, and manual named checkpoints, are possible later tickets.
- Decide whether a lapsed user's old versions should ever expire. Today they never do.

## Rationale

See the decision above. The main trade is full snapshots over diffs: simplicity and safe restore matter more than saving a few KB.

## Verification status

Unit tested (SQL rendering, update path with a mocked database, gate, restore action, page, restore-unpublishes): done. Run 2026-12-23: `npm run build` green, `tests/e2e/pro.spec.ts` 5/5 green (dormant history 404 included), 220 unit green; migration 0006 applied and the 32-edits-to-30 cap, cascade delete and record guards verified against a local Postgres 16. Not run: migration 0006 on Neon, the 32 edits live on Neon (the `db.batch` shape/atomicity on Neon's HTTP driver). Status stays Proposed until those pass; then Accepted.
