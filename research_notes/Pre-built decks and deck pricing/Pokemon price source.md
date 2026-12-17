# Pokémon price source selection (USD, deck total + per-card on the deck view)

Research for Linear NDA-323 (part of map NDA-322). Resolved 2026-12-16. Goes deeper than the candidate list recorded in `research_notes/Deck import export and site integrations/integration_patterns.md` Q2: every candidate below was probed live where possible.

## Takeaway (recommendation)

**Primary source: TCGdex (`https://api.tcgdex.net/v2/en`)** — the only candidate that satisfies all four decision criteria at once:

| Criterion | TCGdex | Cardmarket daily JSON | Scrydex | PokéWallet |
|---|---|---|---|---|
| Terms fit (conservative posture, monetization-strategy §5) | ✅ MIT card database, free/no-key API, no commercial-use restriction found | ✅ officially sanctioned file, **but** EUR-only with `low`/`trend` semantics unfit for USD per-card display | ✅ paid = sanctioned, but costs money | ✅ free key + ToS, but key required |
| Coverage of current Standard sets | ✅ all 21 Standard-legal sets present (probed) | ✅ ~81k products (map-building required) | ✅ | ✅ |
| Freshness | ✅ TCGplayer USD hourly→daily (observed same-day) | ✅ daily rebuild ~02:42 CET (observed) | daily (claimed) | daily (claimed) |
| No-key operation | ✅ no auth at all | ✅ no key (S3 URL) | ❌ $29/mo Starter, credits, no free plan | ❌ free key required, 100 req/hr |

MTG side unchanged: **Scryfall `prices.usd`** (re-confirmed live today, see below).

Architecture note: deck view = one TCGdex card fetch per distinct card (≤60/deck), server-side cached (TCGdex explicitly asks consumers to cache rather than re-fetch). No published hard rate limits. Prices displayed free, never behind the Pro paywall — mirror the Scryfall rule for the Pokémon side.

## Decision context: the current Standard format (probed 2026-12-16)

Standard has rotated: **regulation marks H onward are legal; G and earlier are not** (SV base set SVI #1, mark G, shows "not legal / Standard" on Limitless today). Empirical boundary from Limitless card pages:

- **Not legal:** SVI, PAL, OBF, MEW, PAR, PAF, SCR (all G-mark)
- **Legal:** TEF, TWM, SFA, SSP, PRE (H); JTG, DRI, BLK/WHT, MEG + MEE/MEP, ASC, POR, CRI, PBL (I); 30C, DLR (J) — i.e. **Temporal Forces (Mar 2024) onward**
- Source: per-card legality blocks at `https://limitlesstcg.com/cards/{SET}/{n}` (e.g. `/cards/SVI/1`), read 2026-12-16.

## Cited findings (live probes, 2026-12-16 unless noted)

### TCGdex — recommended

- `GET https://api.tcgdex.net/v2/en/cards/sv10-091` → HTTP 200, no auth, no special headers (plain UA). Card object carries `pricing.tcgplayer` with `unit: "USD"`, `updated: "2026-12-16T14:33:48.980Z"` (**same day**), per-variant `marketPrice` (e.g. `normal.marketPrice: 0.15`), plus `lowPrice/midPrice/highPrice/directLowPrice`, and `pricing.cardmarket` in EUR with 1/7/30-day averages.
- Newest set probe: `GET /v2/en/cards/me06-100` (Delta Reign, released 06 Nov 26, DLR/J-mark, Standard-legal) → USD `marketPrice: 0.16`, `updated: 2026-12-16T10:14:17Z`. Pricing on the newest release is present and same-day fresh.
- Standard-set probe: `GET /v2/en/cards/sv05-120` (Koraidon ex, TEF-era H mark) → `pricing.tcgplayer.holofoil.marketPrice: 0.79`, updated 2026-12-16.
- **Coverage:** `GET /v2/en/sets` returns 221 sets; every current Standard-legal set resolves: sv05 Temporal Forces, sv06 Twilight Masquerade, sv06.5 Shrouded Fable, sv07 Stellar Crown, sv08 Surging Sparks, sv08.5 Prismatic Evolutions, sv09 Journey Together, sv10 Destined Rivals, sv10.5b Black Bolt, sv10.5w White Flare, sve, me01 Mega Evolution, mee, mep ("MEP Black Star Promos"), me02 Phantasmal Flames, me02.5 Ascended Heroes, me03 Perfect Order, me04 Chaos Rising, me05 Pitch Black, `30th` 30th Celebration, me06 Delta Reign. (Set ids are `sv05`/`me01` style — a `tef-128`-style id 404s; map Limitless `TEF` → TCGdex `sv05`.)
- **Terms:** card database is MIT — `github.com/tcgdex/cards-database` (GitHub API: `spdx_id: MIT`, 1,239★, last pushed 2026-12-15). FAQ: "The TCGdex API is free to use and requires no API key"; "no published hard rate limits, but please be considerate… cache responses locally." No API ToS page and no commercial-use restriction found anywhere (gap — see below).
- **Freshness (their docs):** TCGplayer USD "hourly to daily", Cardmarket EUR "daily" — [tcgdex.dev/markets-prices](https://tcgdex.dev/markets-prices). Observed: same-day timestamps on every priced card probed.
- **Known data-quality gaps (their own FAQ, [tcgdex.dev/faq](https://tcgdex.dev/faq)):** some cards carry no `pricing` (older BW/HGSS EX cards, very recent low-activity releases); some variants currently map to the same marketplace listing (regular vs SIR showing identical prices); marketplace IDs occasionally wrong — all being fixed by the `variants_detailed` rollout, which is already live in API responses (each variant carries explicit `cardmarket`/`tcgplayer` product ids + per-variant pricing).
- No rate-limit response headers observed on the API (nothing advertised, nothing enforced visibly).

### Cardmarket daily price-guide JSON — not viable as primary; keep as optional EUR reference

- **Gotcha (TLS/bot protection):** the previously documented path `https://downloads.cardmarket.com/PriceGuide/price_guide_6.json` returns **HTTP 403 "Just a moment…" (Cloudflare managed challenge)** to curl regardless of browser UA/headers/HTTP version (3 retries); under `--http1.1 -L` it 301-redirects to `https://www.cardmarket.com/en/price_guide_6.json` → **HTTP 404**. Do not build on this path.
- **Working path:** `https://downloads.s3.cardmarket.com/productCatalog/priceGuide/price_guide_6.json` → HTTP 200 `application/json`, `createdAt: "2026-12-17T02:44:50+0100"` (rebuilt daily ~02:42 CET). 6 = Pokémon (1 = MTG, 3 = Yu-Gi-Oh!). Companion files: `productList/products_singles_6.json`, `products_nonsingles_6.json`. Source: [PkmnPrices, "Cardmarket API in 2026", 2026-12-11](https://www.pkmnprices.com/blog/cardmarket-api), whose S3 URLs we verified live.
- **File is big and slow:** 16 MB; our fetch timed out at 60 s with 3.86 MB received (~64 KB/s from this network) — plan a generous timeout and daily-batch retrieval, not request-path use.
- **Content unfit as the primary USD per-card number:** EUR only; `low`/`trend`/`avg` with **no condition, no language, no first-edition flag** — for cards worth $10+, `low` is a median 13% of the lowest Near Mint English offer (cheapest copy in any condition/language); `trend` runs 2.5× high under $0.50 and 0.69× low above $50 (PkmnPrices analysis of the Dec-11 file). Rows key on `idProduct`; the product list has **no card numbers or set names**, so a full id→card map must be built and maintained ("Switch" = 326 products).
- **Terms:** sanctioned — Cardmarket publishes these files as the public replacement after deprecating the PriceGuide API endpoint (05.06.2024) and closing API applications ("Currently, we are not accepting applications", help page checked 2026-12-11).
- **Verdict:** fine as a free, daily, officially-blessed EUR sanity check later; not a USD per-card price source for the deck view.

### Scrydex — rejected (cost + keys + no EUR)

- Live pricing page ([scrydex.com/pricing](https://scrydex.com/pricing), read 2026-12-16): **Starter $29/mo, 5,000 credits** (most requests = 1 credit; price lookups consume credits), then $99/$399 tiers. **No free plan.** Credit-based API keys. Raw + graded prices, price history, population reports.
- Cardmarket/EUR: per Scrydex FAQ as quoted in PokéWallet's comparison, European sources are "currently being evaluated" — **no EUR at all yet**, so it would be a USD-only source at $29/mo where TCGdex gives USD for free.
- Official successor to pokemontcg.io (same team, compatible IDs) — relevant if we ever migrate card *data*, but this ticket is about *prices*.
- **Verdict:** fails cost and no-key criteria; only buys value if graded prices/history become a Pro feature (then revisit, ~$29/mo is cheap for that).

### PokéWallet — rejected as primary; keep as documented fallback

- Free plan: **key required**, 100 req/hr, 1,000 req/day; TCGplayer USD + Cardmarket EUR on every card with `updated_at`; Pro €20/mo adds price history and `/prices/:setCode` bulk. Source: [PokéWallet comparison](https://pokewallet.io/blog/pokemon-tcg-api-comparison-pokewallet-tcgdex-pokemontcgio) (facts checked 2026-10-21) + their docs.
- A 60-card deck view without a warm server cache ≈ 60 requests → nearly the whole hourly quota; keys add secret management for zero extra data vs TCGdex.
- **Verdict:** fails the no-key criterion and buys nothing the deck view needs. Best fallback if TCGdex price gaps prove material (free key is one signup away).

### MTG side — confirmed unchanged

- `GET https://api.scryfall.com/cards/named?exact=Lightning+Bolt` → HTTP 200 with `prices: {"usd": "0.82", "usd_foil": "4.07", "eur": "2.57", "tix": "0.02"}`. Scryfall continues to serve `prices.usd` (plus EUR/tix) keylessly; terms as recorded in monetization-strategy §5 (no paywalling Scryfall data — Pokémon prices should get the same treatment for consistency).

## Inferences

- **Pick TCGdex as the single Pokémon price source** for deck total + per-card pricing. It is the only candidate that is free, keyless, same-day-fresh, and complete over the current Standard set window (H-mark, Temporal Forces → Delta Reign), with an MIT-licensed database behind it.
- **Terms posture (§5):** treat TCGdex like Scryfall — prices display-only, never behind the Pro paywall, always shown in context of our analysis (added value, not repackaging); cache daily server-side per their politeness ask; credit not legally required (no ToS found) but harmless. Risk profile matches Limitless's working model: a community aggregator of marketplace price data that TPCi/TCGplayer tolerate. Re-check quarterly alongside the §5 image-adjacency review.
- **Freshness handling:** no free candidate offers an SLA. Design the deck view for daily freshness: server-side nightly refresh of Standard-legal cards + per-card `updated`/`marketPrice` passthrough; label copy "prices updated daily". TCGdex observed better than daily (hourly TCGplayer cadence), but don't promise hourly.
- **Display rule:** use `pricing.tcgplayer.{variant}.marketPrice` (USD) as "market price"; fall back to `midPrice` when market is null; show "no price yet" rather than guessing — TCGdex itself omits `pricing` for some cards.
- **Cardmarket S3 file:** log as a post-launch option only if EUR prices are ever wanted; the EUR `low`/`trend` semantics are wrong for consumer display anyway.

## Gaps

- TCGdex has **no explicit API ToS/terms page** beyond the FAQ (free, no key, be considerate). The MIT license covers the card *database*; whether TCGdex claims anything over the *API responses* (which embed TCGplayer/Cardmarket-derived prices) is undocumented — worth a question in their Discord before launch if we want §5-grade certainty. Marketplace-side (TCGplayer/Cardmarket) terms are TCGdex's exposure, not ours directly, but we inherit it.
- Exact TCGdex price coverage % over all Standard-legal cards was not measured (probes were per-set spot checks across sv05/sv10/me06 + FAQ admissions of gaps). A build-time batch audit over the Standard card pool is the cheap way to close this.
- Current Standard boundary (H onward) was derived from Limitless per-card legality, not from a TPCi rulebook page (the official rotation announcement page wasn't fetched directly).
- PokéWallet and Scrydex terms were not read beyond pricing/limit pages; both are rejected on cost/key grounds regardless.
- Scrydex FAQ claims (Cardmarket "being evaluated") come via PokéWallet's comparison quoting Scrydex's FAQ — not re-read on scrydex.com directly.
