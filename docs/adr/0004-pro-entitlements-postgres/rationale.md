# 0004 Rationale

## Context

The monetization strategy (decided 2026-12-16, NDA-272) fixes *what* Pro is — $2.99/mo or $24.99/yr, single tier, no trial, Paddle as merchant of record, webhook as sole source of truth (NDA-278) — but not *where the entitlement lives*. That choice is hard to reverse (a money-adjacent schema), surprising without context (two different "is the user Pro?" answers would be a security bug), and involves a real trade-off (own data vs. vendor convenience), so it gets an ADR.

## Why A over B and C

**B (Clerk privateMetadata)** looks attractive because Clerk already holds the user, but it inverts the dependency: the *processor's* webhook would write through the *identity vendor's* Backend API, so a processor swap (Stripe is explicitly a recorded later option, strategy §3) or an identity swap both become data migrations anyway — with none of the query ergonomics. It also makes entitlement debugging depend on two vendor dashboards instead of one `SELECT`.

**C (query Paddle per request)** has no state to drift, but every feature gate would become a network call whose latency and availability belong to a third party, and "how many Pro users do we have" would be an API exercise. For a solo-maintained app the failure mode that matters is *simple and inspectable*.

**A (Postgres)** keeps the webhook's write and the deck data's read in one place, makes the Stripe migration a matter of swapping the webhook writer rather than the whole feature, and matches how every other fact in this app is stored. The cost — owning a money-adjacent table — is real but bounded: the webhook is the only writer (AC-1), so drift comes from exactly one code path.

## Why env-gated

Every external system in this repo is dormant without its keys (Clerk, Arcjet, and now Paddle). Billing is the system where that pattern matters most: a misconfigured deploy must never show a checkout that cannot complete, enforce a cap on users who were told "free forever", or render a portal link to nowhere. AC-4 makes the existing suite the regression net for that property.

## Why billing core first

The strategy's build sequence lists every Pro entitlement at once, but deep analysis is a whole analysis feature and folders are marked post-launch in the same document. The cap is the documented converter and *unlimited* is Pro's most basic promise — a platform slice where "pay → gate flips" is end-to-end verifiable delivers the revenue line first; history and deep analysis then arrive as ordinary feature tickets against a working `isPro`.
