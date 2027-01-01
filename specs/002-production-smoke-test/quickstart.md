# Quickstart: Production Smoke Test

```bash
# 0. confirm production URL is up; if deploys are blocked (NDA-299), file bug and stop
# 1. run scripted paths (Playwright against LIVE_URL)
npx playwright test specs/002-production-smoke-test/e2e/ --config=specs/002-production-smoke-test/
# 2. walk manual rows 6-8 in a real browser (dark mode, mobile, disclosure)
# 3. file Linear bugs for every fail (Deck Builder project, label Bug)
# 4. write report.md with per-path verdicts + evidence links
```
