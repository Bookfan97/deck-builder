## Context

The site already lets people create decks and share a link, but a link is not discovery: nobody who did not receive the URL will ever see the deck. The ask is the PCPartPicker model, where part lists are created and posted for everyone to browse and copy. Two forces shape the design more than anything else.

First, moderation capacity is near zero. There is no one to service a report queue, review submissions, or watch for abuse. Whatever ships has to be safe with author controls only, or it should not ship.

Second, the project already owns a validation engine that proves a deck is Standard legal (size, copy limits, format legality). That engine is the quality gate this feature needs instead of human review: a directory where every deck is legal by construction is a stronger pitch than a reviewed one that cannot be enforced.

Existing boundaries also apply. The curated gallery from the gallery map (Linear NDA-322, ADR 0001) is deliberately curated and static; community content must not leak into it. The monetization map (NDA-272) keeps deck building, search, validation, analysis, and sharing free forever, so browsing and copying community decks must never be gated. Publishing needs an identity (someone has to be able to delete what they posted), and identity is Clerk, which is wired but has no keys yet.

If this is not decided now, a build would invent the visibility model, the publish gate, and the moderation story separately, and any of those inventions can quietly break the free tier guarantee or reopen a boundary that was closed on purpose.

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

## Rationale

The engineer's stated forces decide this. Moderation capacity near zero means the only defensible launch posture is author controls plus a quality gate, and the validation engine turns "legal by construction" into something enforceable at publish time rather than promised. Sign in for publish gives every posted deck a deletable author without building any account social features. A separate route keeps the curated gallery exactly what the gallery map decided it should be, while one nav line is a small price for an obvious destination.

Live posting (the published row is the row) was chosen over snapshot copies because a solo operator should never have two copies of a deck to keep in sync; the cost is that a bad edit is instantly public, which is why saves re validate and auto unpublish instead of trusting the earlier gate. The directory query is bounded from day one (page parameter, 24 per page) even though the charting notes said "no pagination until volume": a list endpoint without a bound is the classic production incident, and a page parameter costs nothing.
