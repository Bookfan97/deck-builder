# Research: Ads (Traffic-Gated)

**Date**: 2026-12-31 | **Plan**: [plan.md](./plan.md)

## Questions

1. What is current traffic vs the ~10k gate (and which metric — visits, sessions, pageviews)?
2. Which network fits current volume, and what are the exact thresholds?
3. What consent mechanism fits the conservative posture?

## Findings

1. Gate metric: ~10k visits (issue) with network thresholds in sessions/pageviews (strategy §7) — read analytics (source of truth at execution time) before any code task; record the number in the report.
2. Thresholds (strategy §7): AdSense — no minimum (default at low volume); Journey by Mediavine — 5k sessions; Raptive — 25k pageviews. RPM $1.50 → ~$30–37/mo at 45k pageviews: the gate exists because effort > reward below volume.
3. Consent: conservative posture already adopted for affiliates (strategy §5) extends here — no ad request before consent where required; a small first-party consent state suffices at this scale (no new vendor).

## Decision

Stage 0 = verify gate and record traffic. Post-gate: AdSense first (only network with no minimum), config-isolated so swapping to Journey/Raptive is one file.
