# Quickstart: Accounts and Pro Billing Activation

```bash
# dev keys: Clerk + Paddle sandbox in .env (see .env.example)
npm run dev
# 1. sign in at /sign-in (NDA-318 flow)
# 2. save 5 decks (cap enforced), attempt 6th -> Pro upsell
# 3. upgrade via Paddle sandbox checkout -> isPro on next request
# 4. cancel in Customer Portal -> entitlement ends at period boundary
npm test            # Vitest: webhook contract + entitlement derivation
npm run test:e2e    # Playwright: sandbox checkout path
```
