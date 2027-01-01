# Research: Accounts and Pro Billing Activation

**Date**: 2026-12-31 | **Plan**: [plan.md](./plan.md)

## Questions

1. What remains unbuilt vs. merely unactivated (NDA-284 sub-issues: 7 Done, NDA-318 In Progress, NDA-321 Backlog)?
2. Which webhook events are already handled; which does refund/dunning need?
3. Auth provider status — NDA-317 decided; are keys wired (NDA-332 backlog)?

## Findings

1. Built: entitlement foundation, matrix enforcement, Paddle checkout + webhooks + portal, history, deep analysis, collection tracking, version diff. Remaining: finish sign-in/profile scoping (NDA-318) and revenue ops (NDA-321: refunds, cancellation edge cases, dunning).
2. Per ADR 0004 and NDA-320, subscription created/updated/canceled are handled; refund events and dunning state transitions are the gap — confirm against `app/api/paddle/webhook` during implementation and add missing cases as contract tests first.
3. Clerk decided (NDA-317); publishing keys still pending (NDA-332). Sandbox development can proceed with dev keys; production activation is gated on NDA-332.

## Decision

Treat this as an activation + remainder feature: complete NDA-318, extend webhook handling for refunds/dunning, verify matrix enforcement end-to-end with tests. No new billing infrastructure.
