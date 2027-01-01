# Contract: Paddle webhook → entitlement

Handled events (extend existing handler):

| Paddle event | Required effect | Test |
|---|---|---|
| `subscription.created` / `subscription.updated` | upsert Subscription, status per payload | Vitest contract |
| `subscription.canceled` | status=canceled (or scheduled at period end) | Vitest contract |
| `transaction.refunded` | status=refunded, entitlement lost next request | Vitest contract (NDA-321) |
| `subscription.past_due` (payment failure) | status=past_due, grace per Paddle dunning | Vitest contract (NDA-321) |

Invariants: signature verified (existing); entitlement always derived (SC-004); webhook is the only writer of Subscription status.

Maps to FR-003..FR-007, SC-002..SC-004 in [spec.md](../spec.md).
