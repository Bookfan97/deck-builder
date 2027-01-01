# Data Model: Accounts and Pro Billing Activation

**Date**: 2026-12-31 | **Plan**: [plan.md](./plan.md)

## Entities (existing — extend, don't recreate)

- **User** (Clerk identity ↔ app profile): owns cloud decks; entitlement derived, never stored as a manual flag.
- **Subscription** (Drizzle, slice 1): paddle_customer_id, paddle_subscription_id, plan (monthly/annual), status (`active | trialing | past_due | canceled | refunded`), period ends_at.
- **Entitlement** (derived view): `isPro = status ∈ {active, trialing} (and within period for past_due grace)`, deck cap = isPro ? ∞ : 5, feature flags per matrix §4.

## State transitions (webhook-driven)

```
—(checkout ok)—▶ active —payment failed—▶ past_due —retries exhausted—▶ canceled
                     │                          │
                     │◀——payment recovered——————┘
                     ├—portal cancel at period end—▶ canceled (at ends_at)
                     └—refund—▶ refunded (immediate)
```

No transition originates outside a Paddle webhook (FR-004/SC-004).
