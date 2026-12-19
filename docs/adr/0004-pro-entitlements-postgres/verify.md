# 0004 Verify

Run after the billing-core slices land. Maps to AC-1…AC-6 in `index.md`.

## Automated (runnable without any keys — AC-4)

- [x] `npm test` green — webhook signature fixtures, idempotent replay, `isPro`/`isAdFree`, cap counting + gate branching, checkout and portal rules (all fixture-based; the 2 live Scryfall/TCGdex gallery checks need network)
- [ ] `npx playwright test` green — **dormant-state specs**: no `/pro` checkout affordance, no cap enforcement, no portal link while `PADDLE_*` is absent (repo env-gating pattern)
- [ ] `npm run lint && npm run build` green
- [x] **AC-4 grep**: no Paddle env var read outside the billing modules; no card-data handling anywhere (portal-only)
- [x] **Attribution**: NDA-341 creates the transaction server-side with `custom_data.user_id`; the client never supplies customData (webhook trusts it, guarded by `canReplaceByUser`)
- [x] **AC-6**: portal is a Paddle-hosted link only — `portalUrlFor` unit-tested (own row only); no card data or cancel logic in the repo
- [x] **AC-5**: checkout server action unit test asserts signed-in requirement + `custom_data.user_id` present in the created transaction request

## Live (blocked on HITL prerequisites — Paddle sandbox, Clerk keys, deployed URL)

- [ ] Checkout opens from `/pro` for a signed-in sandbox user; paying flips `isPro` **only** after the webhook (success URL alone must NOT flip it — webhook-as-truth proof)
- [ ] Free user hitting the 5-deck cap gets the banner → `/pro`; after webhook, the 6th deck saves
- [ ] Cancel in the Customer Portal → webhook → `isPro` false → cap reapplies
- [ ] Replayed webhook delivery (Paddle redelivery) changes nothing (idempotent, AC-2)

## Out of scope here

- Deck history and deep analysis (later feature tickets; each verifies against `isPro`)
- Ads (traffic-gated; the ad-free flag stores from day one but renders nothing)
