# Utility-angle brand names (build / validate / legal / consistent / optimize) with domain verification

Checked 2026-12-19. No domain was purchased or registered. Method: Vercel domain MCP (get_bulk_availability, get_bulk_price), Verisign RDAP for .com, Google Registry RDAP for .app, Identity Digital RDAP for .io, plain HTTP probes, and web search for collisions. `dig` was blocked by the sandbox (bind: Operation not permitted), and rdap.org returned 429 (rate limited), so neither is used as evidence.

## Which candidate names are strongest, and why?

### Takeaway
Best utility-side picks are **Decklint**, **Deckproof**, **Deckwright**, **Deckfit** and **Deckgauge**. Decklint is the only one with .com, .app, .io, .co and .gg all unregistered. The "Deck-" prefix is game-agnostic, so Lorcana or Yu-Gi-Oh can be added later. The cost is that it is a crowded prefix, with real products already using "Deck" names.

### Cited Findings
Long list (about 30 generated): Deckwright, Deckforge, Deckproof, Decklint, Deckwise, Deckcheck, Deckbench, Decksmith, Deckfit, Deckgauge, Deckvet, Deckable, Deckly, Deckcraft, Deckgrid, Decktune, Deckaudit, Legaldeck, Curvecheck, Metacurve, Pickdeck, Builddeck, Deckstack, Deckverify, Deckready, Deckwell, Tunedeck, Deckdoc, Deckproof, Playtest-style names. These are my own candidate generation, not sourced.

Shortlist of 12 (all checked): deckwright, deckforge, deckproof, decklint, deckwise, deckcheck, deckbench, decksmith, deckfit, deckgauge, deckvet, deckable.

Qualitative ranking (my judgment, no source):
1. **Decklint** - "lint" means automated rule checking, which fits legality and balance validation. Developer-flavored, so it may read as nerdy to casual players. Easy to spell and say.
2. **Deckproof** - "proof" means validated and legal. Clear and trustworthy. Slight risk of reading as "proofing" or waterproof.
3. **Deckwright** - a craftsperson who builds decks. Warm and memorable. "Wright" is spelled less intuitively when heard aloud.
4. **Deckfit** - short, means "fits the format". Reads as fitness-like to some people.
5. **Deckgauge** - measures curve and balance. Fits the analysis side but less obvious for building.
6. **Deckvet** - short and punchy, means "vetted". May suggest veterinary or veteran.
Weaker: Deckforge and Decksmith (crowded, and every .com and TLD is taken), Deckwise, Deckcheck, Deckbench, Deckable (taken or low availability).

### Inferences
- If the brand must be tool-like and trustworthy, Decklint and Deckproof lead. If it needs mass-market warmth, Deckwright leads.
- A single-word compound with "Deck" will always sit next to existing "Deck___" products. This hurts distinctiveness but helps discoverability.

### Gaps
- No user testing or spoken-word spelling tests were done.
- No trademark search (USPTO/EUIPO) was done. Only informal web and app-store searches, so this is not legal clearance.

## For each shortlisted name, which TLDs are unregistered right now?

### Takeaway
CONFIRMED available per the Vercel registry lookup (a read-only lookup): see the table. "Registered" means the lookup said unavailable, and for .com I additionally confirmed with Verisign RDAP (HTTP 200 = registered). Only decklint.com returned 404 (not registered) at Verisign.

### Cited Findings
Availability table (Y = available, N = registered). Source: Vercel `get_bulk_availability` run 2026-12-19.

| Name | .com | .app | .gg | .io | .co | .cards |
|---|---|---|---|---|---|---|
| decklint | **Y** | Y | Y | Y | Y | Y |
| deckproof | N | Y | Y | Y | Y | Y |
| deckwright | N | N | Y | Y | Y | Y |
| deckfit | N | Y | Y | Y | Y | Y |
| deckgauge | N | Y | Y | Y | Y | Y |
| deckvet | N | Y | Y | Y | Y | Y |
| deckbench | N | N | Y | Y | Y | N |
| deckable | N | N | Y | N | Y | Y |
| deckwise | N | N | N | N | N | Y |
| deckcheck | N | N | N | N | N | Y |
| deckforge | N | N | N | N | N | N |
| decksmith | N | N | N | N | N | Y |

Independent registry checks (my own curl runs):
- Verisign RDAP, .com: 200 (registered) for deckwright, deckforge, deckproof, deckwise, deckcheck, deckbench, decksmith, deckfit, deckgauge, deckvet, deckable. **404 (not registered) for decklint.com**.
- Identity Digital RDAP, .io: 404 (not registered) for deckwright.io, deckproof.io, decklint.io, deckfit.io.
- Google Registry RDAP, .app: decklint.app 404 (not registered); deckwright.app 200 (registered).
- These agree with the Vercel results.

Registered .com status (HTTP probe, `curl -L http://name.com`, 2026-12-19; status only, I did not inspect page content beyond the redirect target):
- deckwright.com: 200, redirects to a deck-construction (home decks) site, utm_source=deckwright, so it is parked or redirected to an unrelated business.
- deckproof.com: 200 at its own host. In use or parked, content not inspected.
- deckwise.com: 200 at www.deckwise.com. A live site, content not inspected.
- decklint.com: HTTP 502 from the probe, but Verisign RDAP returned 404. The registry result is authoritative for registration, and the 502 probably came from a proxy or sandbox, not a live site. Treat as available but re-verify at purchase.
- The remaining registered .coms were not probed over HTTP, so parked versus in use is UNVERIFIED.

Pricing (Vercel `get_bulk_price`, 1 year, USD, 2026-12-19):
- .app: purchase $9.99, renewal $15 (decklint, deckproof, deckfit, deckgauge, deckvet).
- .com: decklint.com $11.90 purchase and renewal.
- .io: purchase $14.99, renewal **$66.70**.
- .gg: **$129.99** purchase and renewal (no cheap first year).
- .cards: purchase $3.99, renewal **$35**, transfer $49.99.
- No premium-priced listings appeared among the available names. All quoted at standard TLD prices.

### Inferences
- **decklint** is the only candidate with a clean .com plus every other TLD. It could be bought as decklint.com ($11.90) and decklint.app ($9.99, renewal $15).
- **deckproof** has no .com (registered). The .app is cheap, but a missing .com is a real weakness for a consumer brand.
- .gg is expensive (about $130/yr) and .io renews at about $67, so budget accordingly.
- .cards is cheap in year one but renews at $35.

### Gaps
- Parked, for sale, or in use could not be separated for most registered names. No aftermarket (Sedo, Afternic) price check was possible. Brokering deckproof.com or similar would need a separate lookup.
- .deck was not checked. I did not confirm it exists as a public TLD, and the Vercel TLD list was not queried.
- dig and WHOIS were unavailable. Registry RDAP and the Vercel lookup were the only evidence.

## Does any shortlisted name collide with an existing TCG/gaming site, app, or well-known brand?

### Takeaway
No exact-name TCG deck builder was found for Decklint, Deckproof, Deckwright, Deckfit, Deckgauge or Deckvet, but near-neighbors exist, and **Deckforge** collides with existing apps.

### Cited Findings
- Deckforge: [DeckForge: Board Game Creator](https://apps.apple.com/us/app/id6759879966) exists on the App Store (card-game prototyping), and [Deckforger](https://apps.apple.com/us/app/deckforger/id1197615697) is a TCG deck-building app that its listing says is no longer maintained. Plus every Deckforge domain is registered. Avoid.
- Deckwright: web search found no established product with this name as a TCG deck builder. The search surfaced only a small, unconfirmed page at [2-28-58-140.sslip.io](https://2-28-58-140.sslip.io/) about Yu-Gi-Oh decks, which I could not confirm as related.
- Decklint, Deckproof, Deckfit, Deckvet: [search](https://deckplanet.net) returned no matches for these names as TCG products. This is absence in a web search, not proof.
- Nearby existing brands that crowd the space: [DeckSense: TCG Deck Builder](https://apps.apple.com/app/id6759741802) (App Store), [DeckPlanet](https://deckplanet.net) (multi-game TCG deck builder), [Decked Builder](https://apps.apple.com/us/app/decked-builder/id397090691) (MTG), and the university project DeckFix (Pokemon TCG deck generator, [report](https://onshow.iadt.ie/sites/default/files/2026-05/Major%20Project%20-%20Report.pdf)). DeckSense and DeckFix are similar in sound and shape to Deckfit and Decklint-style names.

### Inferences
- Decklint and Deckproof look the most distinctive. Deckfit is closest to DeckFix and DeckSense, so a confusion risk exists.
- Deckwright's .com points to an unrelated home-deck builder, which could cause search-result confusion for the word "deck" in non-TCG contexts. This applies to the whole "Deck" prefix.

### Gaps
- Social handles (X, Instagram, Discord, GitHub) were not checked.
- Only a cursory App Store and web search was done. Google Play, Steam and trademark databases were not searched.
- Pronounceability and "not game-specific" fit are my judgment only.
