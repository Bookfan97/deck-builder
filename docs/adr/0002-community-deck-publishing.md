# 0002. Community deck publishing

**Date**: 2026-12-17
**Status**: In Progress

## Summary

Signed in users can publish their saved decks to a public directory at `/decks/community`, where anyone can browse, filter by game and format, and open a copy in the builder. Only decks that pass the existing Standard validation engine may be posted, and there is no moderation beyond the owner's own controls (publish, unpublish, delete), because the engineer cannot service moderation right now. The published deck stays the same database row as the saved deck, so edits appear publicly right away and an edit that breaks validation automatically unpublishes. The whole feature builds env gated on Clerk, exactly like the claim flow, so it stays dormant until keys exist.

## Context

The site already lets people create decks and share a link, but a link is not discovery: nobody who did not receive the URL will ever see the deck. The ask is the PCPartPicker model, where part lists are created and posted for everyone to browse and copy. Two forces shape the design more than anything else.

First, moderation capacity is near zero. There is no one to service a report queue, review submissions, or watch for abuse. Whatever ships has to be safe with author controls only, or it should not ship.

Second, the project already owns a validation engine that proves a deck is Standard legal (size, copy limits, format legality). That engine is the quality gate this feature needs instead of human review: a directory where every deck is legal by construction is a stronger pitch than a reviewed one that cannot be enforced.

Existing boundaries also apply. The curated gallery from the gallery map (Linear NDA-322, ADR 0001) is deliberately curated and static; community content must not leak into it. The monetization map (NDA-272) keeps deck building, search, validation, analysis, and sharing free forever, so browsing and copying community decks must never be gated. Publishing needs an identity (someone has to be able to delete what they posted), and identity is Clerk, which is wired but has no keys yet.

If this is not decided now, a build would invent the visibility model, the publish gate, and the moderation story separately, and any of those inventions can quietly break the free tier guarantee or reopen a boundary that was closed on purpose.

## Requirements

**User stories**:
- As a visitor, I want to browse decks other players published so that I can start from a real, legal list without knowing anyone.
- As a deck builder, I want to post my finished deck so that others can find and copy it.
- As the site operator, I want every posted deck to be legal and removable by its author so that the directory needs no moderation from me.

**Acceptance criteria** (the contract, each criterion is IDed and independently checkable):

- **AC-1**: `/decks/community` renders every published deck as a card (name, game and format badges, price estimate under the ADR 0001 partial rules, including the unavailable state when a source has no data, and a card count line) publicly, with page metadata, an `ItemList` JSON LD block, and a sitemap entry.
- **AC-2**: game and format filters are server side query parameters (`?game=`, `?format=`) applied to the directory query and navigated as client side links (no full page reload); an empty result renders an explicit "no decks match" line; decks are ordered newest published first and the query is bounded (`?page=`, 24 per page, out of range pages clamp to 1).
- **AC-3**: signed out visitors can browse and copy freely; deck views show a "Sign in to publish" affordance, which is entirely absent while Clerk keys are not configured.
- **AC-4**: only decks that pass validation can publish; the check runs server side at publish time (the client hint is UX only), and a failing deck keeps the publish button disabled with the exact failing rules shown.
- **AC-5**: publishing requires the deck's edit link and a signed in user; it stamps the publish time (attaching the account as owner if the deck was unclaimed) and unpublishing clears it.
- **AC-6**: edits to a published deck appear on the public view after save; an edit that breaks validation automatically unpublishes the deck with a notice to the owner; unpublishing removes the deck from the directory immediately; deleting removes it (URL 404s, gone from the directory).
- **AC-7**: an empty directory renders "No community decks yet — build one and publish it from its deck page." with a Build call to action.
- **AC-8**: the header shows a Community link alongside home, Gallery, Cards, and Build on every page, usable at 320px width.

## Options considered

### Option 1: Separate community directory with publish controls on the deck view (chosen)

A new public route `/decks/community` with its own header nav item. The owner publishes, unpublishes, or deletes from the deck view they already have open, using the existing edit link plus sign in. Community decks are ordinary deck rows with a publish timestamp.

**Pros**:
- One clear boundary: the curated gallery keeps its brand, the directory gets its own URL and nav entry.
- Reuses everything: the deck row, the validation engine, the edit token capability, the Showcase card pattern, the pricing module.

**Cons**:
- A fourth nav item on a small site; two browse surfaces to keep visually consistent.

### Option 2: Merge community decks into the curated gallery

One browsing surface mixing editorial decks with user posts.

**Pros**:
- One destination for "find a deck", no nav growth.

**Cons**:
- Reopens the curated only boundary the gallery map closed on purpose, mixes unmoderated content with the site's curated brand, and forces the gallery's static repo content model to absorb database rows.

### Option 3: Improve sharing only, no browsing surface

Better share images, titles, and copy to clipboard, but no directory.

**Pros**:
- Smallest possible build; zero public surface to abuse.

**Cons**:
- Does not deliver discovery at all; a link nobody has is still invisible. This is the current state, not a plan.

### Option 4: Publish at save time, or through a manage screen

A checkbox during save, or a multi deck manage screen under My decks, with optional review before going public.

**Pros**:
- Bulk publishing; a review queue would add a real moderation layer.

**Cons**:
- A save checkbox publishes half finished decks by accident; a manage screen is several new screens for a solo user with a handful of decks; a review queue is exactly the service burden the engineer said cannot be taken on now.

## Decision

**Chosen option**: Option 1: Separate community directory with publish controls on the deck view.

Ship `/decks/community` as a public, filtered, newest first directory fed by published deck rows; gate publishing behind edit link plus sign in with server side validation; keep moderation to author controls only; build it env gated on Clerk.

**Ownership rule for mutations** (spec detail the charting rounds left open): the edit link is the capability to change a deck, sign in is the identity required to publish. Publishing therefore needs both, and it may attach the account as owner only when the deck is unclaimed or already theirs (`owner_id IS NULL OR owner_id = current user`); a signed in token holder for a deck claimed by a different account gets a "claim it first" error. Unpublish and delete need the edit link only (the token holder already has full edit rights today); delete is a hard delete, matching the existing row lifecycle.

## Rationale

The engineer's stated forces decide this. Moderation capacity near zero means the only defensible launch posture is author controls plus a quality gate, and the validation engine turns "legal by construction" into something enforceable at publish time rather than promised. Sign in for publish gives every posted deck a deletable author without building any account social features. A separate route keeps the curated gallery exactly what the gallery map decided it should be, while one nav line is a small price for an obvious destination.

Live posting (the published row is the row) was chosen over snapshot copies because a solo operator should never have two copies of a deck to keep in sync; the cost is that a bad edit is instantly public, which is why saves re validate and auto unpublish instead of trusting the earlier gate. The directory query is bounded from day one (page parameter, 24 per page) even though the charting notes said "no pagination until volume": a list endpoint without a bound is the classic production incident, and a page parameter costs nothing.

## Feature design

**Data model sketch**:
- Existing `decks` table gains one column: `published_at: timestamp | null` (null = unpublished). No new tables, no price columns (ADR 0001 invariant carries over).
- Partial index: `CREATE INDEX … ON decks (published_at DESC) WHERE published_at IS NOT NULL` for the directory query.
- `owner_id` (Clerk user id) and `edit_token` already exist and carry ownership and capability.

**State transitions**:

```
unpublished (published_at null) --publish--> published (published_at set)
published --unpublish--> unpublished (published_at cleared)
published --save that fails validation--> unpublished (auto, with notice)
unpublished|published --delete--> gone (hard delete)
```

**API surface** (pages plus server actions; no new HTTP route handlers):

| Endpoint | Method | Key inputs | Key outputs | Auth | Key errors |
|---|---|---|---|---|---|
| `/decks/community` | GET | `game?`, `format?`, `page?` (server side query params, navigated as client links) | directory page, 24 decks per page, newest published first, ItemList JSON LD | public | empty list renders AC-7 state; out of range page clamps to 1 |
| `/decks/new?copy=<id>` | GET | `id` of a published deck | builder prefilled from that deck's stored cards (read only, no write, same hand off as the gallery prefill); unknown or unpublished id redirects to `/decks/community` | public | unknown id → directory redirect |
| `publishDeckAction` | server action (form) | `id`, `editToken` | stamps `published_at` (new timestamp on re publish), attaches owner only when unclaimed or already theirs, revalidates the deck view and the directory | edit link + signed in + `owner_id IS NULL OR owner_id = current user` | validation failure, validation engine error (fail closed), or bad token returns an error param and the deck stays unpublished |
| `unpublishDeckAction` | server action (form) | `id`, `editToken` | clears `published_at`, revalidates the deck view and the directory | edit link | invalid token returns an error param |
| `deleteDeckAction` | server action (form) | `id`, `editToken` | hard deletes the row, revalidates the directory, redirects home | edit link | invalid token returns an error param |
| `updateDeckAction` (existing) | server action | existing inputs | existing save; if the deck is published and the new content fails validation, `published_at` is cleared **in the same transaction as the save**, and the deck view plus directory are revalidated | existing | existing |

**Key invariants**:
- A deck in the directory always has `published_at` set and passed validation at publish time. Saves to published decks re validate, and the clear of `published_at` happens in the **same database transaction as the content save**, with `updateDeckAction` the only path that mutates deck content; a crash mid save therefore cannot leave illegal content published.
- Fail closed: if the validation engine itself errors during publish, the publish is refused (an engine failure never opens the gate).
- Honest scope of the guarantee: legality is checked at publish time and on every save while published. A format rule change (for example a new ban) is not detected until the deck's next save; a revalidation sweep on rule change is a post launch follow up, not a launch claim.
- Every publish, unpublish, and delete revalidates both the deck view and `/decks/community`, so the directory never serves a stale removed deck through the client router cache.
- Published and unpublished state is derived only from `published_at`; no second copy of a deck ever exists. Copying a directory deck into the builder creates a **new, unpublished** row, by design. Re publishing sets a fresh timestamp, moving the deck to the top of newest first (the rate limiter is the brake on self promotion churn).
- `owner_id` grants no extra mutation rights: attribution only. Unpublish and delete ride on the edit link alone, and directory cards link to the prefill copy flow, never to an edit URL, so publishing never broadcasts the edit token.
- Deck names reaching metadata and JSON LD are bounded by the existing save validation (100 characters) and rendered through React escaping and `JSON.stringify`.
- Prices on directory cards come from `lib/pricing` at render time with the ADR 0001 partial rules; nothing is stored, USD only.
- Directory cards carry no affiliate call to action, so the disclosure line is not required on them; the deck view's disclosure placement is unchanged (ADR 0001 AC-11).
- All publish, unpublish, and delete actions run through the existing rate limiter.
- Browsing and copying stay free: no part of this feature touches the free tier guarantee.
- No new environment variables; Clerk keys (tracked in NDA-332) gate activation only.

**Security model**: public read for the directory; mutations require the edit link (capability), and publish additionally requires a signed in user (identity), enforced server side. Owner id is the only personal data stored (already the case). No compliance scope applies (no payments, no special category data). The directory exposes only what the deck view already exposes publicly.

**Critical test scenarios** (each maps to an acceptance criterion in Requirements):
- Happy path: sign in, publish a legal deck from its deck view, find it in the directory newest first, open a copy into the builder, verifies **AC-1**, **AC-2**, **AC-5**
- Failure case: attempt to publish a deck that fails validation (or flip a published deck to an illegal save) → publish blocked with the rules shown, or auto unpublish with notice, verifies **AC-4**, **AC-6**
- Auth/permission: signed out visitor sees "Sign in to publish", and no mutation succeeds without the edit link, verifies **AC-3**, **AC-5**
- Empty state: with zero published decks the directory shows the Build call to action, verifies **AC-7**
- Regression guard: deleting a published deck removes it from the directory and 404s its URL, verifies **AC-6**

## Build plan

Tracer Bullet slices (assumed default: no build approach is recorded in `AGENTS.md` or a scope header; end to end vertical slices chosen and noted here). The migration leads, as usual for a data change.

- [x] Migration: add `decks.published_at` and the partial index; generate, apply, and confirm the column is live; satisfies **AC-5** (column + partial index verified live in Neon; index hand-written as migration 0004 because drizzle-kit cannot introspect the SQL-form index definition)
- [x] Server actions: publish, unpublish, delete (edit link + sign in rules, server side validation re-check, rate limiting, and the auto unpublish hook inside `updateDeckAction`); satisfies **AC-4**, **AC-5**, **AC-6** (atomicity is a single UPDATE deciding publish state before the write)
- [x] Deck view UI: the publish state row (outline "Publish to community" / success "Published ✓" plus "Unpublish" / disabled button with the failing rules hint), the signed out "Sign in to publish" variant, and the delete control; satisfies **AC-3**, **AC-4**, **AC-5**
- [x] `/decks/community`: newest first bounded query with server side game and format query filters (client link navigation, no full reload), Showcase style cards (name, badges, price estimate with ADR 0001 partial rules, card count line) whose CTA prefills the builder through `/decks/new?copy=<id>`, the empty directory state, plus metadata, ItemList JSON LD, and the sitemap entry; satisfies **AC-1**, **AC-2**, **AC-7**
- [x] Header nav: add the Community link (wraps at 320px like the existing links); satisfies **AC-8**
- [x] Tests: unit for the publish rules, the fail closed path, and the transactional auto unpublish; Playwright for signed in publish to directory to copy (skipped without keys, like other DB flows), filters and empty state, the signed out affordance, directory metadata, and the empty state; satisfies **AC-1**, **AC-2**, **AC-3**, **AC-4**, **AC-5**, **AC-6**, **AC-7**, **AC-8**

## Consequences

**Positive**:
- A real discovery loop: published decks become the site's growing content surface with zero content operations, because the validation engine is the editorial bar.
- Almost everything is reused (deck row, edit token, validation, Showcase card, pricing), so the build is mostly wiring.

**Negative / tradeoffs**:
- The directory is unmoderated by decision. The only levers are the author's own unpublish/delete and the operator's direct database access; offensive or spammy decks stay up until one of those fires. This is the explicit trade for zero moderation capacity.
- Live posting means an edit is instantly public, and the auto unpublish rule adds a save path branch that must stay in sync with the validation engine forever.
- Publishing is dormant until Clerk keys exist (NDA-332), so the feature lands dark.
- The header now carries four destinations plus auth; mobile wrapping matters more.

**Neutral**:
- Glossary already defines community deck and published (GLOSSARY.md); no new terms needed.
- The directory adds a second price rendering surface that must keep matching ADR 0001's partial rules (shared `summarizeDeckPrices` keeps this cheap).
- Pokémon decks in the directory inherit the pending TCGdex pricing gap from ADR 0001 until that task lands.

## Follow-up

- [ ] Enroll this feature in `docs/scope/scope.md` (offered after confirmation; /scope owns the row).
- [ ] Clerk keys (Linear NDA-332) gate activation of publishing and the already built claim flow.
- [ ] Revalidation sweep when a format's ban list rotates: published decks are only re checked on their next save (stated in the invariants); a periodic or rule change triggered re check is post launch.
- [ ] Moderation tooling (report flow, admin queue) only if abuse or volume appears; reopening is a destination change on the NDA-330 map, not a quiet addition.
- [ ] Owner display name and an optional deck description were deliberately left out of v1; revisit if users ask (schema addition is small).
- [ ] ADR 0001's open tasks (Pokémon decks, TCGdex pricing) affect directory content for Pokémon and should land with that work.
