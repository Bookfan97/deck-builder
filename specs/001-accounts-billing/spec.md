# Feature Specification: Accounts and Pro Billing Activation

**Feature Branch**: `001-accounts-billing`

**Created**: 2026-12-31

**Status**: Draft

**Input**: User description: "NDA-284 — accounts, Paddle checkout, and Pro entitlements, activated only once users exist. Done when users can sign in, subscribe through Paddle, and Pro entitlements enforce the free-vs-Pro matrix (context/monetization-strategy.md §3–4, §8)."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Sign in and save decks to a profile (P1)

A visitor signs in (auth provider decided in NDA-317; Clerk keys pending via NDA-332) and their cloud-saved decks are scoped to their profile; the 5-deck free cap applies per user.

**Why this priority**: Nothing else in the monetization sequence can start until users exist — this is the coupling the strategy names (§8 step 3).

**Independent Test**: Create an account, save a deck, sign out, sign back in — the deck is there and owned by that profile only.

**Acceptance Scenarios**:

1. Given a signed-out visitor, when they sign in, then their existing profile decks load and no other profile's decks are visible.
2. Given a free user with 5 cloud decks, when they try to save a 6th, then they are told the cap and offered Pro (the cap itself is enforced by NDA-314, already Done).

### User Story 2 - Subscribe to Pro through Paddle (P1)

A signed-in user starts checkout from the pricing surface, completes a Paddle subscription ($2.99/mo or $24.99/yr), and the webhook flips their entitlement.

**Why this priority**: The revenue path itself; every Pro feature is already built and waiting on it.

**Independent Test**: Complete a sandbox checkout; assert the user's `isPro` state flips after the webhook without a manual step.

**Acceptance Scenarios**:

1. Given a signed-in free user, when they complete Paddle checkout, then they become Pro within one webhook round-trip.
2. Given a Pro user, when they cancel in the Paddle Customer Portal, then entitlement ends at the period boundary, not immediately.
3. Given a failed payment, when Paddle reports it, then dunning follows Paddle's retry schedule and the user is not silently downgraded mid-retry.

### User Story 3 - Revenue ops: refunds and cancellations (P2)

The operator can issue refunds and handle cancellation edge cases through Paddle's dashboard/webhooks, with the app staying consistent.

**Why this priority**: Operational safety net; needed before real money flows, not before launch-day traffic.

**Independent Test**: Issue a sandbox refund; assert entitlement drops and the app reflects it on next request.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Users MUST be able to sign in via the auth provider decided in NDA-317, with decks scoped per profile.
- **FR-002**: The free tier MUST enforce the 5-cloud-deck cap per user (already implemented via NDA-314 — this feature verifies it holds post sign-in).
- **FR-003**: Paddle checkout MUST create subscriptions for $2.99/mo and $24.99/yr, with webhook handling for subscription created/updated/canceled (core built in NDA-320 — this feature activates it against real sign-ins).
- **FR-004**: Pro entitlements (unlimited decks + folders, history/versioning, deep analysis, collection tracking, ad-free flag) MUST be derived from the subscription state, never set manually.
- **FR-005**: The Customer Portal MUST be reachable for self-service cancellation and plan changes.
- **FR-006**: Refunds issued in Paddle MUST propagate to entitlement state via webhook (revenue ops — NDA-321).
- **FR-007**: Failed payments MUST follow Paddle dunning; access persists through the retry window (NDA-321).
- **FR-008**: Pricing copy MUST match the matrix in context/monetization-strategy.md §4 exactly; the five guaranteed verbs (build, search, validate, base analysis, share) MUST remain free.

### Key Entities

- **User**: profile owning cloud decks; carries entitlement state derived from Paddle.
- **Subscription**: Paddle-backed plan (monthly/annual), status machine (active, trialing, past-due, canceled).
- **Entitlement**: derived view — `isPro`, deck cap, feature flags per matrix §4.

## Success Criteria *(mandatory)*

- **SC-001**: A new user can sign in, save up to 5 decks, upgrade via sandbox checkout, and immediately use one Pro-only feature (e.g., deck history) with no manual intervention.
- **SC-002**: Cancellation via Customer Portal ends entitlement at period boundary; downgrade is reflected on next request.
- **SC-003**: A refunded subscription loses Pro state on the next request.
- **SC-004**: No code path sets Pro state directly; all entitlement reads derive from subscription state (auditable).
