# Research: Production Smoke Test

**Date**: 2026-12-31 | **Plan**: [plan.md](./plan.md)

## Questions

1. What is the production URL, and is it currently deployable (env vars, NDA-299 Vercel fair-use block in backlog)?
2. Which paths can be scripted vs. must be manual (dark mode, mobile, disclosure visibility)?
3. Prior evidence — has a sweep already run (context/progress-tracker.md)?

## Findings

1. Resolve the live URL from Vercel/deploy config at execution time; NDA-299 (Vercel fair-use block, Backlog) may block deploys — if the site is down, that itself is a launch-blocking bug to file, and the sweep stops (nothing to drive).
2. Script: catalog search, deck build/save/edit/share, affiliate click-through. Manual/emulated: dark mode, mobile viewport, disclosure proximity (visual judgment per strategy §6).
3. Check context/progress-tracker.md before running; link any prior evidence rather than duplicating.

## Decision

Execute as checklist + partial Playwright scripting; every failure becomes a Linear bug; report committed under this feature dir.
