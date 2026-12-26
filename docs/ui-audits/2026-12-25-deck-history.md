# Deck history interface

Verdict: **HIGH source finding. Rendered route audit not verified.**

[Version list](../../app/decks/%5Bid%5D/history/versions-list.tsx#L15) renders each version name in a `truncate` container inside a shrinkable column. The row provides a timestamp, card count, and Restore action. It supplies no visible way to read the full version name if it overflows. Allow wrapping or expose the full name through an accessible disclosure so a user can distinguish restore points before acting.

This review establishes the truncation behavior from source. The rendered history page requires an enabled Pro owner session. The remaining route, viewport, contrast, keyboard, and motion passes are unverified.
