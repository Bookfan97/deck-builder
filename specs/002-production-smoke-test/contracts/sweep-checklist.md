# Contract: Sweep checklist

| # | Path | Method | Evidence |
|---|---|---|---|
| 1 | Home loads, no console errors | script/manual | screenshot + console log |
| 2 | Catalog search — MTG | script | screenshot of results |
| 3 | Catalog search — Pokémon | script | screenshot of results |
| 4 | Deck build → save → edit | script | screenshots per step |
| 5 | Share URL opens for signed-out visitor | script | screenshot + status |
| 6 | Affiliate CTA: click-through works, standing disclosure visible | manual | screenshot of CTA + disclosure |
| 7 | Dark mode toggle persists | manual | screenshots both modes |
| 8 | Mobile viewport (device width) usable | manual/emulation | screenshot at 390px |

Verdict per row: pass / fail(+bug link). Overall = SC-004.

Maps to FR-001..FR-005 in [spec.md](../spec.md).
