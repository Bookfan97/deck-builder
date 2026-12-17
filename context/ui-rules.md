# UI Rules

Concise rules for building **deck-builder** UI. Follow these to keep the UI consistent.

---

## Font

Use the project's `<next/font>` import (Geist + Geist Mono, variables on `<html>`); no raw `<link>` fonts.

---

## Layout

- Max content width ~1200px, centered, with responsive padding.
- Deck builder is the core screen: two-pane on desktop (card search left, deck list right), stacked on mobile.
- Mobile-first responsive breakpoints; the site must work well on phones, not just desktop.

---

## Components

Tailwind + shadcn/ui primitives. Check `ui-registry.md` before building anything new — match existing patterns instead of inventing new ones.

---

## Do / Don't

| Do | Don't |
|---|---|
| Support dark mode from day one | Ship light-only UI |
| Give instant feedback when a deck becomes illegal | Only validate on save |
| Keep card search fast (debounce, optimistic UI) | Block interaction on API calls |
| Use semantic tokens (`bg-background`, `text-foreground`) | Hardcode hex values or raw color classes |
| Test layouts at phone widths | Assume desktop-only |
