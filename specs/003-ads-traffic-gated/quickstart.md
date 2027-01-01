# Quickstart: Ads (Traffic-Gated)

```bash
# STAGE 0 — the gate (do this first, no code)
# read analytics: visits >= 10_000? record number in report; if not -> STOP, stay Backlog

# POST-GATE:
npm run dev
# free visitor -> AdSlot renders below fold; Pro -> no slot, no fetch
# EU consent -> no ad request until granted (check network tab)
npm test            # gate logic, isPro gating, consent
npm run test:e2e    # free vs Pro render, core-flow regression
```
