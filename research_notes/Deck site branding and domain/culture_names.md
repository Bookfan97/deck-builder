# TCG culture / wordplay brand names with verified domain availability (as of 2026-12-19)

## Which candidates are strongest, and do any collide with existing brands?

### Takeaway
Best culture-native shortlist: **DeckRig** (PCPartPicker "rig" analogy, 7 chars, game-agnostic), **BrewPile**, **DeckPile**, **SleeveKit**, **PileCraft**. Every plain dictionary-style candidate (topdeck, sideboard, deckhand, decksmith, deckwise, cardsmith, brewlab, shufl, tutored) is fully or nearly fully registered. No .com was available for any name checked, so the realistic strategy is a .app/.io/.gg/.co primary. The competitor set (Moxfield, Archidekt, Limitless, EDHREC, Deckbox, TappedOut, Untapped) is a mix of invented words and "deck/stack" compounds. None of the five top picks resembles them.

### Cited Findings
- Roughly 30 candidates were brainstormed: topdeck, brewdeck, drawpile, decksmith, sideboard, deckhand, sleevd, brewlab, deckwise, shufl, cardsmith, tutored, deckrig, brewpile, deckpile, drawsmith, decklore, sleevekit, pilecraft, deckloom, brewstack, plus others dropped on sight (mulligan, tuneup, archetype, decklab) as too generic or too well known. The 21 names above were domain-tested. This is my own generation, not a sourced finding.
- A web search for "deckrig OR brewpile OR deckpile OR drawpile deck builder trading card" returned only generic deck-builder tools and retail builders: Card Kingdom, Cardsrealm (incl. Riftbound), TCG Stacked, TappedOut, Face to Face Games, Cool Stuff Inc. No TCG product named deckrig, brewpile or deckpile appeared. This is a weak signal, not a trademark clearance. — [Search results incl. Card Kingdom](https://blog.cardkingdom.com/deck-builder-craft-your-next-deck/), [Cardsrealm](https://mtg.cardsrealm.com/nl-nl/decks/deckbuilder), [TappedOut](https://tappedout.net/users/Pumpkinpiiekat/)
- Existing site names: Cardsrealm, TCG Stacked, TappedOut, Card Kingdom. Competitors named in the brief: Moxfield, Archidekt, Limitless, EDHREC, Deckbox, Untapped. Naming conventions: invented/portmanteau words, "deck" compounds, and mechanic-slang (EDHREC). I did not verify competitor details beyond the search results above.

### Inferences
- "Rig" strongly echoes PCPartPicker's "build a rig". "DeckRig" is short, pronounceable, game-agnostic and unclaimed on .app/.io/.gg/.co.
- "Brew" is deck-builder slang, mainly MTG, and reads as "build your own". "BrewPile" is slightly MTG-skewed but pairs well with Pokémon "deck brewing" too. "Pile" is casual-player slang for an unrefined stack. Both read as casual and friendly.
- "SleeveKit" implies accessories or merch, which is a weaker fit for a builder. "PileCraft" is craft-flavored but evokes Minecraft ("-craft").
- "DrawPile" and "Drawsmith" are the most evocative of card games but are likely to collide. I recall Drawpile as an open-source collaborative drawing app, from memory. I did not verify it, so check before any use.
- Exact-match trademark clearance (USPTO/EUIPO) was NOT performed for any name. Do it before committing.

### Gaps
- No trademark database search was done.
- No App Store, GitHub or YouTube collision checks were done for the shortlist.
- "Decklore", "deckloom" and "decksmith" probably have existing businesses, since most of their TLDs are registered. I did not look.

## Domain availability for the shortlist

### Takeaway
Free to register now: **DeckRig** (.app, .io, .gg, .co), **BrewPile** (.app, .io, .gg, .co), **DeckPile** (.app, .io, .gg, .co), **SleeveKit** (.app, .io, .gg, .co), **PileCraft** (.app, .io, .gg). The .com is registered for all of them. A hold-out for DeckRig .com, if you want it, means an acquisition.

### Cited Findings
Method: Vercel domain MCP `get_bulk_availability` (a registry lookup). It does not tell registered-and-in-use apart from registered-and-parked. For .com, I cross-checked Verisign RDAP (`rdap.verisign.com/com/v1/domain/<name>`). An HTTP 200 there means the domain is registered. Both the 9 .com names I RDAP-checked came back 200, consistent with Vercel's "unavailable".

Available means unregistered, per Vercel's availability API. Prices are Vercel's first-year purchase and renewal (USD), from `get_bulk_price`. Nothing was bought.

| Name | .com | .app | .gg | .io | .co |
|---|---|---|---|---|---|
| deckrig | taken (RDAP 200) | AVAILABLE $9.99 / renews $15 | AVAILABLE $129.99 / renews $129.99 | AVAILABLE $14.99 / renews $66.70 | AVAILABLE $29.99 / renews $24.80 |
| brewpile | taken (RDAP 200) | AVAILABLE $9.99 / $15 | AVAILABLE $129.99 | AVAILABLE $14.99 / $66.70 | AVAILABLE (price not pulled) |
| deckpile | taken (RDAP 200) | AVAILABLE $9.99 / $15 | AVAILABLE $129.99 | AVAILABLE $14.99 / $66.70 | AVAILABLE (price not pulled) |
| sleevekit | taken (RDAP 200) | AVAILABLE $9.99 / $15 | AVAILABLE $129.99 | AVAILABLE (price not pulled) | AVAILABLE (price not pulled) |
| pilecraft | taken (RDAP 200) | AVAILABLE $9.99 / $15 | AVAILABLE (price not pulled) | AVAILABLE $14.99 / $66.70 | taken |
| drawpile | taken (RDAP 200) | taken | AVAILABLE $129.99 | AVAILABLE $14.99 / $66.70 | AVAILABLE |
| brewdeck | taken (RDAP 200) | taken | AVAILABLE $129.99 | AVAILABLE $14.99 / $66.70 | AVAILABLE |
| drawsmith | taken (RDAP 200) | taken | AVAILABLE | AVAILABLE | AVAILABLE |
| decklore | taken (RDAP 200) | taken | taken | AVAILABLE | AVAILABLE |
| deckloom | taken | taken | AVAILABLE | taken | AVAILABLE |
| brewstack | taken | taken | AVAILABLE | taken | taken |
| sleevd | taken | taken | AVAILABLE | AVAILABLE | taken |
| tutored | taken | taken | AVAILABLE | taken | taken |
| shufl | taken | taken | AVAILABLE | taken | taken |
| topdeck | taken | taken | taken | taken | taken |
| decksmith | taken | taken | taken | taken | taken |
| sideboard | taken | taken | taken | taken | taken |
| deckhand | taken | taken | taken | taken | taken |
| deckwise | taken | taken | taken | taken | taken |
| brewlab | taken | taken | taken | taken | taken |
| cardsmith | taken | taken | taken | taken | taken |

Sources for the table: Vercel domain MCP `get_bulk_availability` and `get_bulk_price` (queried 2026-12-19); Verisign RDAP for .com checks on deckrig, brewpile, deckpile, drawpile, brewdeck, sleevekit, pilecraft, decklore, drawsmith.

Pricing notes from the same Vercel results:
- .io has a low first-year price ($14.99) but renews at $66.70.
- .gg is $129.99 per year at first purchase and at renewal.
- .app is cheap at $9.99 first year and $15 renewal.
- .co is $29.99 first year and $24.80 renewal (DeckRig).

### Inferences
- "Taken" does not say whether a domain is parked, for sale or in use. I did not check this beyond .com RDAP existence, and RDAP does not say it either. Treat every "taken" as unknown-use until a DNS or HTTP check is done.
- Cheapest sensible bundle for DeckRig: .app ($9.99) + .io ($14.99) + .co ($29.99) is about $55 in year one. Adding .gg costs $129.99, which is high and arguably only worth it for gaming-community credibility.
- .app is HTTPS-only by HSTS preload, which suits a web product, and it is cheap to renew.
- .gg being open for several names is mostly a signal that .gg is expensive. Few people buy speculative .gg names.

### Gaps
- Vercel availability is a registry-level answer. I did not verify with a second registrar API for the non-.com TLDs. Treat "available" as strong, not final, until you check at purchase time. Premium pricing would show in the price call. None showed premium tiers for the names priced, but I did not price every available combination (see "price not pulled").
- No WHOIS/DNS parked-vs-active classification was done for the taken names, so I cannot say whether any .com could be acquired.
- Social handles (X, Instagram, Discord, GitHub, YouTube) were not checked for any name.
