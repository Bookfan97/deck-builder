# Monetization Strategy

**Status: decided (2026-12-16).** Assembled from the seven resolved tickets of the [Monetization strategy map](https://linear.app/ndaygamedev/issue/NDA-272). This document is the handoff to `/architect` → `/develop`; nothing here is built yet. Research source notes live on the `research/monetization` branch under `research_notes/Monetization strategy research/`.

---

## TL;DR

**Pro subscriptions are the primary revenue line** at **$2.99/mo or $24.99/yr** (single tier, no trial, no lifetime), processed through **Paddle as merchant of record**. **Affiliate links (TCGplayer-via-Impact) are the secondary, launch-adjacent earner.** Display ads are a documented fallback, not built until ~10k visits. The core experience — deck building, card search, validation, analysis, deck sharing, all import/export — is **free forever**. Revenue tracks **registered users**, not pageviews: $150/mo needs ~1,700–5,000 registered users at 2.6–5% conversion.

---

## 1. Goal & constraints

- **Goal:** modest side income covering hosting/API costs, with a recorded path to meaningful recurring revenue. Early choices must not foreclose that path.
- **Audience:** regular players of both MTG and Pokémon; monetize small conveniences.
- **Free-tier guarantee (hard rule):** deck building, card search, validation, analysis, and deck sharing stay free forever.
- **Legal posture:** conservative — only officially sanctioned monetization; every source's terms documented as constraints (§5).
- **Launch coupling:** launch fully free; affiliate CTAs ship launch-adjacent; the paywall activates only once there are users to convert.

## 2. Revenue model

| Line | Role | Condition |
|---|---|---|
| **Pro subscription** | **Primary** — the only line with a path to recurring revenue | Activates post-launch once users exist |
| **Affiliate (TCGplayer/Impact)** | Secondary — earns from day one of traffic, zero friction | Launch-adjacent |
| **Display ads** | Fallback only | Not built until ~10k visits (earns ~$30–37/mo at 45k pageviews — RPM $1.50) |

**Rejected alternates:** *Donations* — rejected (sub-1% conversion evidence in the category). *One-time lifetime unlock* — deferred, not rejected: revisit as a pricing option post-launch (carried in NDA-275). *B2B / paid API* — out of scope (no audience).

## 3. Pricing

- **$2.99/mo** or **$24.99/yr** (~30% off, category-standard discount; annual pushes predictable recurring income)
- Undercuts every full competitor (TappedOut $3, EchoMTG $4, Deckbox/MTGGoldfish $5.99) while sitting above pure ad-removal tiers ($1–3)
- **Single Pro tier** — multi-tier is a post-traction lever
- **No free trial** — the free tier is the permanent trial (category precedent: freemium, no trials)
- **No lifetime option at launch**
- **Processor: Paddle (MoR)** — 5% + 50¢ (~22% at $2.99, ≈ $33/mo at $150 MRR); files EU VAT (owed from €1 for non-EU sellers) and US sales tax; accepts sole traders. **Action: pursue Paddle's unpublished sub-$10 bespoke rate when signing up.** *Alternative recorded:* Stripe Managed Payments (≈17%, MoR, newer/unverified availability) as a later migration option; raw Stripe (≈14%) rejected because it shifts EU OSS quarterly filing onto a solo dev, against the conservative posture.
- **Integration pattern (NDA-278):** server-created Checkout Session → webhook as sole source of truth → Customer Portal for cancels; success URL proves nothing.

## 4. Free vs Pro matrix

| Capability | Free (forever) | Pro ($2.99/mo / $24.99/yr) |
|---|---|---|
| Deck building, card search, validation | ✅ | — |
| Base analysis (mana curve, balance) | ✅ | — |
| Deck sharing (share URLs) | ✅ | — |
| Cloud-saved decks | **5 at a time** | Unlimited + folders |
| Deck history & versioning | — | ✅ |
| Deep analysis (meta comparison, upgrade suggestions, win-condition scoring) | — | ✅ |
| Ad-free | — | ✅ standing entitlement (matters only if ads trigger) |
| Import (all formats) / export (text, PTCGL, JSON, …) | ✅ — portability is hygiene | — |
| Collection tracking ("can I build this from cards I own?") | — | ✅ when the feature ships (born inside Pro) |
| Folders / bulk organization | — | post-launch |
| Priority support | — | ❌ rejected (unstaffable at target scale) |

The five guaranteed verbs are never paywalled; capacity (5 cloud decks) is not one of them, and it is the gate the category evidence says converts (EchoMTG 500 free cards → $4/50K; Deckbox 20 scans/day).

## 5. Legal & terms constraints (from NDA-277, conservative posture)

- **Scryfall:** "You may not simply repackage, republish, or proxy Scryfall data. Your software must create additional value for end-users." No commercial-use clause either way (gap); paywall ban + image-alteration + rate-limit rules apply.
- **Pokémon/TPCi:** no official fan-site monetization guideline exists; press content "limited strictly to non-commercial uses." Limitless's working model (ads + affiliate + Patreon → ad-free sub) is the de-facto playbook.
- **Affiliate programs:** TCGplayer via **Impact** (official; ~3.5% third-party-sourced; 48h first-click; contract mandates "unavoidable" disclosure); **eBay Partner Network** (agreement July 2025; geo terms application-gated — verify on application); **Cardmarket has no website affiliate program**; SCG/ShareASale ~1% rejected as stale/low-value.
- **Disclosure (all three regimes):** FTC 16 CFR 255.0(f) proximity ("closer to your recommendation the better"; bare "affiliate link" inadequate); ASA CAP 2.1/2.3 (identify each affiliate link); EU UCPD Art. 7(2) (commission = consideration; use "advertisement," no read-more disclosures).
- **Card images next to affiliate CTAs — the open question:** no reviewed source prohibits it, none blesses it either. **Accepted risk with monitoring:** re-check terms quarterly; move CTAs off image pages if any source changes stance. Optional pre-launch belt-and-suspenders: verification emails to Scryfall/TPCi.

## 6. Affiliate plan (from NDA-276)

- **Programs:** TCGplayer-via-Impact primary (one contract covers both MTG and Pokémon); EPN applied for as backup/geo coverage.
- **Placement (never gated):** card detail pages get market price (Scryfall's TCGplayer USD data) + Buy CTA; deck view gets a plain "Find these cards on TCGplayer" text link (search-based). "Buy this deck" cart = post-launch, needs API sizing. No price column on search-result rows (protects the free flow).
- **Disclosure:** two layers — standing line under every CTA ("We may earn a commission if you buy — at no extra cost to you") + full Affiliate Disclosure policy page in the footer.

## 7. Revenue reality (from NDA-279)

- Category monetization template: display ads + $1–3 ad-removal tier + affiliate links; **no incumbent paywalls core deckbuilding**.
- **Ads don't fund this:** ~$30–37/mo at 45k pageviews (AdSense RPM $1.50, May 2026); network thresholds — AdSense none, Journey by Mediavine 5k sessions, Raptive 25k pv. Fallback only.
- **The metric is registered users:** freemium→paid 2.6–5% ⇒ **$150/mo ≈ 1,700–5,000 registered users**. Track registrations, not pageviews.
- Hard usage gates convert; donations don't (<1%).
- Exit context: Flippa H1 2026 — content 2.32×, SaaS 2.47× annual profit; no public revenue data exists for a pure deck-utility site (gap).

## 8. Build sequence (for /architect → /develop)

1. **Launch, fully free** (no paywall code): the current product.
2. **Launch-adjacent:** affiliate CTAs on card pages (price + Buy), deck-view text link, two-layer disclosure, Impact application (+ EPN), price display from Scryfall data.
3. **When users exist:** Paddle checkout (pursue sub-$10 bespoke rate), webhook + Customer Portal, Pro entitlements per §4 (5-deck free cap enforcement, unlimited/folders, history, deep analysis, ad-free flag).
4. **Traffic-gated:** ads only past ~10k visits (Pro's ad-free entitlement already covers removal).
5. **Post-launch options:** lifetime unlock, collection tracking, "Buy this deck" cart, folders, second tier.

## 9. Out of scope

Building the billing code inside the strategy map; B2B/shop tools/paid API; traffic growth/SEO as a discipline; revenue operations (churn, refunds, dunning — sharpens at build time).

---

*Open gaps carried from research: Stripe Managed Payments availability; Paddle's sub-$10 rate (ask); EPN geo terms; Pokémon image/monetization norms if TPCi ever publishes guidelines; the image-adjacency question (monitored, §5).*
