# Comparable TCG Deck Sites: Monetization & Realistic Revenue (as of Dec 2026)

Research notes for grounding a "modest side income covering hosting + API costs, with a path to recurring revenue" goal. Every claim has an inline source and date. Verified facts vs. anecdote are labeled. Search results were heavily polluted by SEO comparison-site content farms; primary sources (the sites' own pricing/privacy pages, Patreon pages, app store listings) were preferred and are cited directly where available.

---

## Q1: How do Moxfield, Archidekt, Deckbox, MTGGoldfish, TappedOut, and Limitless TCG monetize today?

### Takeaway
Every major deck site runs the same three-legged model: display ads on the free tier + a cheap $1–6/mo "remove ads / small perks" paid tier (usually via Patreon or PayPal) + affiliate commissions on card-purchase links. None of them gates core deckbuilding functionality behind a paywall — the paid tier is almost entirely ad-removal plus convenience features. This is the established template for the category.

### Cited Findings

**Moxfield**
- Free with ads; Patreon tiers at $1, $5, $10, $20, $50/month (annual billing saves 16%). The $1 tier is the entry point; ad-free browsing is the headline perk. Core deckbuilding is not gated — "Nothing you'd call deckbuilding functionality sits behind a paywall on either site as of mid-2026." — [Patreon join page](https://www.patreon.com/moxfield/join); [Grimoria Moxfield vs Archidekt, Jul 30 2026](https://grimoria.app/blog/moxfield-vs-archidekt-the-real-differences-that-matter)
- Moxfield's own privacy policy confirms the model: "We use a third-party advertising network to serve ads… Supporters with ad-free perks are not shown these ads," and Patreon membership status is checked to grant ad-free. It does not name the ad network. — [Moxfield privacy policy, effective Oct 16 2026](https://moxfield.com/help/privacy)
- Patreon scale: **3,573 paid members** publicly listed (5,099 total members), and Graphtreon estimates **$6K–$29K/month** in earnings (wide estimate range; Patreon estimates are approximations and include retrying/gifted members per Patreon's own definition). — [Moxfield Patreon](https://www.patreon.com/moxfield/about) and [Graphtreon](https://graphtreon.com/creator/moxfield), both read Dec 2026. Treat the dollar figure as an estimate, not a verified fact.
- Also earns affiliate commissions via deck "buy" links — community consensus in a r/mtgfinance business-model thread: "Ads, Patreon, and affiliate links when you hit the 'buy now'." — [r/mtgfinance, Nov 4 2024](https://www.reddit.com/r/mtgfinance/comments/1gjj9re/what_exactly_is_moxfields_business_model) (anecdotal but consistent with the site's buy links).
- Known UX risk: ad quality complaints are common and frequent (ads blocking UI, unclosable mobile banners), which is what the paid tier sells relief from. — [r/Moxfield, Sep 17 2026](https://www.reddit.com/r/Moxfield/comments/1wiwgai/banner_ads_break_ui); [r/Moxfield, Apr 2025](https://www.reddit.com/r/Moxfield/comments/1jutzso/brightspeed_ad)

**Archidekt**
- Ads on free tier; **Patreon $2/month ($20/year) removes ads** and adds site themes, username cosmetics, Discord perks. Every building feature stays free. — [Archidekt support page](https://archidekt.com/support-us); [Archidekt FAQ](https://archidekt.com/faq); [Archidekt dev notes, Nov 12 2026](https://archidekt.com/news/28409148)
- Explicit affiliate revenue: "Anytime you follow a linked card price, or export multiple cards to a vendor via the 'Buy' button on the deck page, Archidekt will be associated with any purchase you make. We receive a small kickback." Affiliated vendors: Card Kingdom, TCGplayer, Cardmarket, Cardhoarder. — [Archidekt support page](https://archidekt.com/support-us)
- Also sells merch; owned by Space Cow Media, the same company as EDHREC. — [Archidekt footer / EDHREC footer](https://edhrec.com/)

**Deckbox**
- Free unlimited cards/decks with ads on the web; **Premium $5.99/month or $47.88/year ($3.99/mo billed yearly)**. iOS in-app purchase prices differ: $5.99/mo, $49.99/yr. — [Deckbox premium page](https://deckbox.org/premium); [Deckbox App Store listing](https://apps.apple.com/us/app/deckbox/id6794066833), read Dec 2026
- What paid unlocks (free-vs-paid split): free = unlimited cards/decks but **20 scanner additions/day**; Premium = unlimited scanner additions, unlimited tags, build decks from your real inventory, advanced trade tools, full collection history (free can restore last 2 versions), multiple price sources (Cardmarket EUR etc.), photo uploads, **ad-free web**. Explicit framing: "Deckbox is a small independent project. Premium subscriptions keep the site active, maintained, and improving." — [Deckbox premium page](https://deckbox.org/premium)
- Independent third-party check confirms the split and price as of Nov/Dec 2026. — [Statlyst, Nov 26 2026](https://statlyst.com/best/best-mtg-collection-apps); [Mana Archive, Dec 2026](https://www.manaarchive.com/guides/mtg-collection-tracker-comparison)

**MTGGoldfish**
- **Premium $5.99/month or $59.88/year ($4.99/mo billed yearly)**; homepage blurb rounds to "$6/month". 30-day money-back guarantee. Includes: SuperBrew deck finder, "My Price" (price decks minus cards you own), ad-free browsing, unlimited collection tracking, unlimited price alerts, CSV import/export, CSV price history downloads, collection backups. Free tier keeps basic prices/metagame/decks but with ads and capped tracking. — [MTGGoldfish premium page](https://www.mtggoldfish.com/premium), read Dec 2026
- Affiliate disclosure in footer: earns commission from eBay Partner Network, TCGplayer, CardKingdom, CardConduit, Cardhoarder. — [mtggoldfish.com footer](https://www.mtggoldfish.com/)
- Also runs a merch store (mtggoldfishmerch.com: deck boxes, sleeves, playmats, apparel). — [MTGGoldfish homepage](https://www.mtggoldfish.com/)
- A third-party business-model profile lists three revenue lines: Premium subscription (called "the primary driver"), affiliate commissions, merch. — [akta.pro profile](https://akta.pro/company-profiles/000h6wj/mtggoldfish) (aggregator, secondary source; the price/feature facts match the primary page)

**TappedOut**
- Ads served via **Google Ad Manager + Google Ad Exchange with prebid header bidding**; named demand partners: Epsilon (Conversant), Equativ, Index Exchange, NextMillennium, Online Media Solutions, TripleLift. This is the most specific ad-stack disclosure found for any of these sites. — [TappedOut privacy statement, updated Dec 9 2026](https://tappedout.net/privacy-statement/)
- Monetization menu (oldest-style, donation-heavy): **Supporter $3/month** (disable ads across all devices via "AdBanish", extra deck-cycle, +20% feature-deck reach, notifications never expire); **one-time account upgrade, $5 minimum** (permanent feature unlocks: username change, deck revisions, vote visibility, trade requests, 3 feature tokens); **feature tokens** 5 for $5, 10 for $10, 25 for $20 (promote a deck on the front page); plus plain donations. Payments via PayPal. — [TappedOut extras page](https://tappedout.net/extras); [TappedOut level-up help](https://tappedout.net/help-desk/level-up)

**Limitless TCG**
- Whole site free with ads ("This website is supported by ads" banner). Its own docs state the revenue model plainly: "The platform is completely free to use for both organizers and players. We are supported by ads on certain pages, **affiliate commissions on TCGplayer sales**, and user contributions through Patreon." — [Limitless organizer docs](https://docs.limitlesstcg.com/organizer)
- **Patreon Supporter $2/month** (yearly at 25% saving = $18/year); perk is primarily ad removal. — [Limitless Patreon gift page](https://www.patreon.com/limitlesstcg/gift); [TCGenius comparison, prices checked Oct 10 2026](https://tcgenius.gg/compare)

**Cross-cutting pattern**
- Third-party comparison (checked Nov 22–Dec 10 2026) confirms the same model across Archidekt, Moxfield, EDHREC, TappedOut, Deckstats, AetherHub: free with ads, a $1–5/mo pledge removes ads, no core features paywalled. — [Mana Grove deck builder comparison, Dec 10 2026](https://themanagrove.com/articles/how-to-choose-an-mtg-deck-builder); [GrimDeck, Mar 2 2026](https://grimdeck.com/blog/best-mtg-deck-builder-sites)

### Inferences
- The category standard paid tier is **$1–3/month for ad-removal**, with $5–6/month as the ceiling where real feature gates (unlimited tracking, alerts, import/export) are added (MTGGoldfish, Deckbox). A new site should price its entry tier at $2–3/mo to sit inside this window.
- Ad-removal alone is a viable paid proposition in this category precisely because ads on these sites are genuinely intrusive (documented complaints), but it caps revenue per user at ~$1–3.
- Affiliate links on "buy this card/deck" actions are a nearly-free third revenue leg that every incumbent uses; it requires no paid tier at all.

### Gaps
- Could not confirm which ad network Moxfield, Archidekt, or EDHREC use (their policies say only "a third-party advertising network"). TappedOut is the only one that names its stack. View-source was not performed.
- Moxfield's Patreon dollar earnings are a third-party estimate ($6K–$29K range is too wide to budget against); no verified revenue figure exists publicly.
- No public subscriber counts found for Archidekt, EDHREC, or Limitless Patreons.

---

## Q2: Pricing signals from adjacent paid tools (TopDecked, ManaBox, EchoMTG, EDHREC, Untap, others)

### Takeaway
Adjacent tools cluster hard in the **$2–5/month entry tier**, with $8–12/month reserved for "pro/investor" features (API, SQL, valuation reports, multi-game). The most common free-vs-paid split is a hard usage cap (cards tracked, scans/day, devices synced) rather than feature gating — and hard caps demonstrably convert: EchoMTG caps free at 500 cards, which a reviewer noted means "most collectors will pay."

### Cited Findings
- **TopDecked**: Free basic account; **Spark $2.99/mo ($29.99/yr), Powered $4.99/mo ($49.99/yr), Elite $8.49/mo ($84.99/yr)** on the US App Store. Paid tiers increase "features and storage capacity beyond basic free services." 4.8★ from 2.8K ratings. — [TopDecked App Store listing](https://apps.apple.com/us/app/topdecked-mtg/id1173388234) (read Nov/Dec 2026)
- **ManaBox**: **PRO $2.49/mo or $22.99/yr** (US App Store); separate **one-time $1.99 ad removal**. Free tier = full card database, scanner, search, prices (with ads); PRO adds cloud sync across devices (up to 5 devices) and collection data in the scanner. 1M+ Android installs, 500K+ users claimed. — [ManaBox App Store listing](https://apps.apple.com/us/app/manabox/id1460407674) via [Mythic Tools comparison, Nov 18 2026](https://mythic.tools/compare/mtg-collection-apps) and [TableTopMeta, Dec 3 2026](https://www.tabletopmeta.com/blog/best-tcg-collection-tracker-apps)
- **EchoMTG**: Free "Basic" hard-capped at **500 cards**; **Collector $4/mo** (50,000 cards, daily pricing sync, scanner + bulk add); **Finance Guru $8/mo** (300,000 cards, portfolio dashboard, buy/sell advisor); **Pro $12/mo** (2M cards, SQL Playground, insurance-ready valuation PDF, API access, multi-game); **LGS $25/mo** for stores. 14-day trial, no card for Basic. Legacy plans (Uncommon $2 / Rare $3 / Mythic $7) grandfathered. — [EchoMTG plans page](https://echomtg.com/plans/), read Dec 2026. Third-party confirmation: "The 500-card free cap means most collectors will pay." — [Statlyst, Nov 26 2026](https://statlyst.com/best/best-mtg-collection-apps)
- **EDHREC**: Ads + Patreon. **Uncommon $2/mo** = ad-free layout + private Discord; **Rare $5/mo** = ad-free + card art selector + "Load More" on recommendations + early access to experimental features. — [EDHREC how-to guide](https://edhrec.com/guides/how-to-use-edhrec) and [EDHREC homepage ("remove ads for only $2/month")](https://edhrec.com/), read Dec 2026
- **Untap.in**: Core playtesting (deck builder, 50+ games, live tables, drafts) is free; an optional **"Power Up" subscription** opens the 5th and 6th table seats and Deck-vs-Deck mode, framed as helping "keep the servers running." **The price was not visible in search results** — the pricing page content returned did not include a dollar figure. — [Untap.in pricing](https://untap.in/pricing), Dec 2026
- Other data points (all vendor pages, checked Oct–Dec 2026): **Collectr $7.99/mo ($59.99/yr)**, **PriceCharting $5.99/mo**, **Dragon Shield card manager $3.99/mo**, **Delver Pro $4/mo**, **Cascade Premium $1.99/mo ($19.99/yr)**, **DeckCheck $48–$192/yr**, **TCGJoin from €3.99/mo**, **Mana For Cards Pro €3.99/mo / Collector €6.99/mo**, **Untapped.gg (Arena tracker) from $7.99/mo**. — [Edutrion scanner comparison, Dec 5 2026](https://www.edutrion.com/blog/best-tcg-scanner-app); [Mana Grove, Dec 10 2026](https://themanagrove.com/articles/mtg-collection-tracker); [VeloTouch, Dec 11 2026](https://velotouch.com/best-mtg-deck-builder-apps); [Cascade comparison, Oct 26 2026](https://www.cascademtg.com/compare/manabox); [TCGenius, Oct 10 2026](https://tcgenius.gg/compare)

### Inferences
- The viable price ladder for a small TCG utility: **free (generous core + ads or a soft cap) → $2–3/mo (ad-free + sync/convenience) → $5–8/mo (power features: API, exports, advanced analytics)**. Nobody in the category starts above $4 for entry.
- Hard usage caps (card counts, scans/day, devices, table seats) are the most common gate and pair well with ad-removal; pure "donation" tiers ($1) exist but the tools that charge money directly (apps with IAP) use caps.
- The $12–25/mo band exists only for investor-grade features (SQL, API, insurance valuations) and stores — far above a "modest side income" tool's likely audience.

### Gaps
- Untap.in's exact Power Up price not found.
- No public conversion-rate or subscriber data from any of these individual tools (they don't publish it).

---

## Q3: Ad economics — thresholds, gaming/TCG CPMs, and what 1k/10k/100k visits earns

### Takeaway
Display ads alone will not cover costs at small scale: a ~1k-visit/month site earns essentially nothing and qualifies for no network; ~10k visits earns roughly $15–120/month depending on network and traffic quality; ~100k visits can earn $300–2,800/month, with the wide range determined almost entirely by whether you're on AdSense (low) or a premium network (Mediavine/Raptive) and whether traffic is US-tier-1 and long-form. Critically, **utility/tool pages are the worst case** — short sessions, low pageviews/session, high ad-block — and real-world reports from tool sites are brutal ($30/mo at 45k pageviews).

### Cited Findings

**Network thresholds (as of late 2026 — note one conflict):**
- **Google AdSense**: no traffic minimum; ~68% of revenue to publisher (20% platform fee overall); $100 payout minimum. — [Bannertag network comparison, Nov 13 2026](https://www.bannertag.com/mediavine-vs-raptive-vs-ezoic/); [Blogging Titan, Oct 22 2026](https://bloggingtitan.com/make-money-blogging/blog-ad-network-comparison)
- **Journey by Mediavine**: **CONFLICT** — Mediavine's requirements page (snapshot Dec 3 2025) says "1,000 sessions from Tier 1 countries in 30 days"; several Oct 2026 roundups repeat 1,000 (plus a new 4-month domain-age rule); but Calm Monetization re-read the pages on **Nov 25 2026** and reports the minimum was raised to **5,000 sessions** (7 named countries: US, UK, CA, AU, DE, FR, NL), dated to a Mediavine blog update of Nov 17 2026, and Bannertag (Nov 26 2026) also says 5,000. **Use 5,000 sessions as the current bar; it may have been 1,000 earlier in 2026.** — [Mediavine requirements](https://www.mediavine.com/application-requirements); [Calm Monetization, Nov 25 2026 update](https://calmmonetization.com/studies/ad-network-requirements); [Bannertag, Nov 26 2026](https://www.bannertag.com/mediavine-vs-raptive-vs-ezoic/); contradicted by [Workin' Bees, Oct 14 2026](https://workinbees.com/mediavine-requirements-2026-food-bloggers)
- **Mediavine (full)**: $5,000+ in annual ad revenue (~$417/mo); 75% publisher share (under $100k/yr), Net 65. — [Mediavine requirements](https://www.mediavine.com/application-requirements), read 2026
- **Raptive**: 25,000 pageviews/month (lowered from 100,000 in Oct 2025), ≥50% traffic from US/UK/CA/NZ/AU (40% at 100k+), domain 6+ months, long-form content; 75% share, Net 45. — [Raptive application help](https://help.raptive.com/hc/en-us/articles/360032840891) via [Workin' Bees, Oct 2026](https://workinbees.com/mediavine-requirements-2026-food-bloggers) and [Bannertag, Nov 2026](https://www.bannertag.com/mediavine-vs-raptive-vs-ezoic/)
- **Ezoic**: ~250,000 monthly active users for new publishers (sites earning before Feb 2026 grandfathered). **Monumetric**: 10,000 pageviews/mo with $99 setup fee. — [Calm Monetization, Nov 10–25 2026](https://calmmonetization.com/studies/ad-network-requirements)

**CPM/RPM ranges (gaming/TCG-adjacent):**
- AdSense 2026: gaming & entertainment display eCPM **$2–5**, page RPM **$5–12** (US traffic); finance by contrast $8–25 eCPM. Google doesn't publish rates — these are industry estimates. — [Bannertag AdSense CPM rates, Nov 13 2026](https://www.bannertag.com/google-adsense-cpm-rates/)
- Gaming niche ≈ **$4.76 revenue per 1,000 visitors** (vs $10.02 for finance). — [TinyAdz, Jun 18 2025](https://tinyadz.com/blog/how-much-do-ads-make-on-websites-what-every-publisher-needs-to-know) (aggregator estimate)
- Consultant/anecdotal: AdSense RPM $3–7 for new gaming sites; Ezoic $10–15; Mediavine/Raptive gaming RPMs "consistently $18–28" per 1,000 sessions, one tracked site averaging $22.40 page RPM in 2025; at 10k–50k sessions a gaming site might make $500–3,000/mo. — [Arnjen gaming affiliate earnings, May 20 2026](https://arnjen.com/make-money/affiliate-site/gaming) — **anecdotal/self-reported, treat as an upper bound, not a benchmark**
- Card & board game audiences: display CPMs $2–6 standard, $4–10 for 300×600 (US). — [Yolla Media, Feb 18 2025](https://yollamedia.com/blog/choosing-right-ad-format-game-genre) (ad-network case-study ranges, illustrative)

**Real-world earnings anecdotes (the most important data for calibration):**
- **A tool site with ~40–45k pageviews/month earned $30–37/month on AdSense (May 2026), RPM ~$1.50.** The poster explicitly attributes it to being a tool site: "people comes use tool and forgot one… CPM are too low for countries and specially for tools relates sites." Commenters confirm "That's a normal output for Adsense with this traffic." — [r/SEO, May 2026](https://www.reddit.com/r/SEO/comments/1tdznql/45k_pageviewsmonth_seo_optimized_adsense_only/)
- 40k pageviews → $600–800/mo (education, tier-1); 30k → $600–1,000; 50k → $600–900 (all AdSense, ~$20 RPM — far better than the tool site above because content pages hold attention). — [r/Adsense, ~Jul 2026](https://www.reddit.com/r/Adsense/comments/1uf5sqy/question_to_all_who_are_earning_from_adsense/)
- A US site with 60k views/day earns only ~$30/mo on plain AdSense (Oct 2026) — commenter: "You should be making thousands monthly… set up GAM." I.e., network choice swings revenue 10–50x at equal traffic. — [r/Adsense, Oct 2 2026](https://www.reddit.com/r/Adsense/comments/1ww16b7/adsense_experiment_and_the_reality)
- Historical premium-network data point: a site moved from AdThrive at 30k sessions and went from $13.57 RPM (AdSense) to ~$34 RPM, crossing $1k/month for the first time. — [r/juststart case study, Dec 2021](https://www.reddit.com/r/juststart/comments/rs2pc1/) (dated but shows the network multiplier)
- Ad blocking removes ~32% of sessions from ad revenue calculations on web gaming portals. — [Yolla Media, Nov 25 2025](https://yollamedia.com/blog/economics-free-to-play-web-games) (ad network's own modeling)

**Bottom-up math for the target traffic levels (page RPM ranges synthesized from above; labeled as inference):**
| Monthly visits | On AdSense (gaming RPM $1.5–12) | On a premium network (RPM $18–28, only if eligible + tier-1 + long-form) |
|---|---|---|
| ~1,000 | **$0–10/mo** — below every network threshold; AdSense only | Not eligible anywhere |
| ~10,000 | **$15–120/mo** — possibly Journey-eligible (5k sessions) but Journey RPMs unknown; AdSense realistic | Journey (5k sessions) maybe $50–150/mo |
| ~100,000 | **$150–1,200/mo** | Mediavine ($5k/yr revenue bar) or Raptive (25k pageviews) → **$1,800–2,800/mo** *if* long-form content; utility pages typically won't hit these RPMs |

### Inferences
- **The tool-site RPM penalty is the key finding for this project**: deck/collection utilities have short sessions and few pageviews per visit, so even decent traffic underperforms. The r/SEO tool-site example ($1.50 RPM at 45k pageviews) is the realistic AdSense floor for this genre; premium networks mostly require long-form content (Raptive explicitly requires "long-form content on the majority of pages" under 25k–99k pageviews), which a utility site doesn't have.
- Practical read: **display ads realistically start paying meaningful money only above ~50k monthly pageviews, and for a utility site probably not before 100k.** Below that, ads are pocket change and the paid tier/donation path is the only real revenue.
- Hosting + API costs for a small tool site are plausibly $20–200/month — an amount that 20–70 subscribers at $2–5/mo covers, which is a far lower bar than ad-based break-even.

### Gaps
- No public RPM data specifically for TCG/MTG sites (as opposed to gaming generally).
- Journey by Mediavine's actual RPMs at small scale are not published.
- The Nov 2026 Journey threshold change (1,000 → 5,000 sessions) is confirmed by two independent re-reads but I could not open Mediavine's Nov 17 blog post directly.

---

## Q4: Realistic earnings for small niche deck/utility sites — public data, listings, multiples

### Takeaway
There is **no public revenue data for a pure deck-builder utility site** (nobody sells or publishes one). The closest evidence: (a) the category leader Moxfield runs ~3,573 paid Patreon supporters at $1–50/mo, estimated $6K–29K/mo — an outlier at the very top; (b) TCG-adjacent Flippa listings are almost all small ecommerce stores earning $400–1,500/mo profit and selling at 0.5–1.5x revenue; (c) 2026 exit multiples for content/SaaS assets are ~2.3–2.5x annual profit (average), meaning a $500/mo-profit side site is a ~$12–15k asset — modest, but real.

### Cited Findings
- **Moxfield Patreon**: 3,573 paid members; Graphtreon estimate $6K–$29K/month; ranked 45th in Patreon's Games category. — [Graphtreon](https://graphtreon.com/creator/moxfield) and [Patreon](https://www.patreon.com/moxfield/about), read Dec 2026 (estimate, not verified; range is wide because tier mix is unknown — if most of the 3,573 are at $1, gross is ~$3.6k/mo before Patreon fees; a meaningful share at $5–10 pushes it much higher)
- **Flippa TCG listings (read Dec 2026)** — all ecommerce, none a deck utility:
  - Australian TCG accessories brand: AUD ~$1,457/mo profit, 94% margin, listed at ~USD $18.6k = **1.4x revenue / 1.5x profit** — [Flippa #14567703](https://flippa.com/14567703-established-australian-tcg-accessories-brand-selling-quality-card-sleeves-binders-deck-boxes-etc-growing-customer-base-with-strong-expansion-potential)
  - 3-year TCG accessories shop: $654/mo profit, listed $10,995 = **0.8x revenue / 1.4x profit** — [Flippa #12254499](https://flippa.com/12254499-3-year-tcg-accessories-shop-13k-revenue-60-margin-1-000-sales-5-star-reviews-proven-designs-ready-to-scale-with-new-releases)
  - TCG proxy print-on-demand store, 3.6k–5.9k pageviews/mo: $1,474/mo profit, listed $10,500 = **0.5x revenue / 0.6x profit** — [Flippa #12163515](https://flippa.com/12163515-3-year-seo-ranked-store-in-the-tcg-proxy-market-with-21k-revenue-84-margins-3-6k-monthly-page-views-ga4-4k-seo-clicks-with-social-media-expansion)
  - UK TCG marketplace, pre-revenue, 12,900 organic pageviews/mo, 97 users: listed with no multiple (pre-revenue) — [Flippa #13715304](https://flippa.com/13715304-a-complete-uk-trading-card-marketplace-with-escrow-payments-stripe-connect-payouts-a-182-000-card-catalogue-and-price-engine-built-live-pre-revenue)
- **Flippa H1 2026 sold-deal multiples (profit, annual)**: Content & newsletters 2.32x avg / 4.68x top quartile; SaaS 2.47x / 4.06x; App 2.62x / 5.46x; Media & communities 1.63x / 3.89x; Ecommerce 1.55x / 2.75x. Content sales fell 39% half-over-half; content sites that sold averaged 10+ years old. — [Flippa H1 2026 Insights Report, Jul 17 2026](https://flippa.com/blog/digital-ma-insights-h1-2026/)
- Broker guidance: most small sites sell at 2–3.5x annual profit; Flippa's own suggested starting ask is 2–2.5x annual net profit. — [Site Worth Checker, Nov 6 2026](https://siteworthchecker.com/website-valuation-multiples/); [Flippa valuation help](https://support.flippa.com/hc/en-us/articles/360000649315)
- Scale illustration: a $5,000/mo-profit site at Flippa's content average (2.32x annual) ≈ $139k. — [Surges sold-deal analysis, read Nov 13 2026](https://surges.co/guides/startups-actually-sell/)
- **No indie-hacker public revenue report for a deck-builder site was found.** Adjacent anecdote: a long-running blogger reports $7–10k/mo from ads alone (down 40–60% from peak), but only after 10+ years and crossing $3k/mo ~6 years in. — [r/Blogging, Nov 2025](https://www.reddit.com/r/Blogging/comments/1owi7o5/is_anyone_making_over_3000_per_month_from_ads) (anecdote)

### Inferences
- For a side-income goal: **$100–500/month is the realistic 12–24 month band** for a small niche utility (a few dozen $3–5/mo subscribers plus small ad/affiliate trickle). That covers hosting + API costs with margin.
- Category-leader scale (Moxfield's ~3.5k patrons) requires being the default sharing platform for a major TCG — not a plan, an outcome.
- If the site ever reaches $500+/mo net profit, it's a sellable asset worth roughly $12–15k at 2026 content/SaaS averages — a useful (if secondary) framing for "path."
- Exit environment is unfavorable for content (sales down 39% in H1 2026, AI-search risk), but SaaS/subscriptions command the higher multiples (2.47x avg) — recurring subscriptions are both the income path and the exit path.

### Gaps
- Zero direct evidence of what a standalone deck-builder/collection utility earns — no listings, no indie-hacker post found. All Flippa TCG examples are stores/marketplaces.
- Patreon tier mix for Moxfield unknown, so its true revenue can't be pinned down.

---

## Q5: What converts on sites like this — free→paid rates and the features that drive payment

### Takeaway
Benchmark freemium→paid conversion is **~2.6–5% of free users** (consumer/utility skew even lower, ~1–4%), so the paid-tier math is driven by registered users, not visits: getting ~50 payers at $3/mo (~$150/mo, enough to cover hosting + API) requires roughly 1,000–2,000 free registered accounts at 2.6–5%, or fewer if you use hard usage gates (which convert 3–8%) or a trial (18–50%). The features that demonstrably drive payment in this category are: ad-removal, hard usage caps, cross-device sync, and "pro" data tools.

### Cited Findings

**Conversion benchmarks (label: published survey/aggregated data, mostly B2B-SaaS — adjust downward for B2C utilities):**
- Freemium → paid: **2.6% organic / 2.8% paid traffic** (First Page Sage, 86 SaaS companies, Q1 2022–Q3 2025, published Sept 5 2025); a later First Page Sage figure gives 3.4–3.7%. — [First Page Sage](https://firstpagesage.com/seo-blog/saas-free-trial-conversion-rate-benchmarks) via [Pathmonk benchmark roundup, Dec 7 2025](https://pathmonk.com/what-is-the-average-free-to-paid-conversion-rate-saas)
- Self-serve freemium: **good 3–5%, great 6–8%** (Lenny's Newsletter survey of 1,000+ products, Aug 2023); typical range quoted as 2–5% (OpenView 2023 via multiple sources). — [Pathmonk](https://pathmonk.com/what-is-the-average-free-to-paid-conversion-rate-saas); [CrazyEgg, Sep 23 2025](https://www.crazyegg.com/blog/free-to-paid-conversion-rate/)
- **Consumer apps: median 1–4%** free-to-paid; "most consumer apps convert less than 1%." — [AI Calcus, Apr 15 2025](https://aicalcus.com/blog/freemium-conversion-rates-data) (aggregator; directionally consistent with others)
- Opt-in free trial (no card) → paid ~18%; opt-out trial (card required) → paid ~49% (First Page Sage). ChartMogul (Feb 2026, 200 products): trial-no-card good 4–6%, great 10–15%. — [Pathmonk](https://pathmonk.com/what-is-the-average-free-to-paid-conversion-rate-saas)
- ⚠️ **Conflicting table**: one roundup lists "Freemium good 8–12%, great 15–25%" and "Free trial good 3–5%" — this is inverted relative to every other source and appears to be a mislabeled table in [CrazyEgg](https://www.crazyegg.com/blog/free-to-paid-conversion-rate/) / LateTechPress. Do not use those numbers; use 2.6–5% freemium.

**What gate converts best (feature-gate analysis):**
- Gate type → typical conversion: time-based 10–25%; seat-based 15–30%; **storage/usage limits 3–8%**; **feature gates (power features) 2–6%**; **no gate (donation model) <1%**. — [AI Calcus, Apr 15 2025](https://aicalcus.com/blog/freemium-conversion-rates-data) (aggregator synthesis — anecdotal tier)
- Stickiness correlation: DAU/MAU >50% → 5–20% conversion; <10% → <1%. (same source)
- Practical implication from the category: TappedOut's pure-donation/supporter model and Moxfield's $1 goodwill tier sit in the "<1% of visitors" world, but work at Moxfield's massive scale; a small site gets more from a hard cap (EchoMTG's 500-card free limit, Deckbox's 20 scans/day).

**What actually drives payment in TCG tools (observed from pricing pages and reviews):**
- **Ad-removal**: the universal paid perk across Moxfield ($1), Archidekt ($2), EDHREC ($2), TappedOut ($3), Limitless ($2), Deckbox (in Premium), ManaBox (one-off $1.99) — sources in Q1/Q2 above.
- **Hard usage caps**: Deckbox 20 scans/day free → unlimited paid; EchoMTG 500 cards free → 50K at $4 ("most collectors will pay" — Statlyst); Untap 4 table seats → 6 with Power Up; TopDecked storage tiers. — sources in Q1/Q2
- **Cross-device sync**: ManaBox puts cloud sync across devices behind PRO ($2.49) while a competitor (Cascade) gives sync free — a noted differentiator. — [Cascade comparison, Oct 26 2026](https://www.cascademtg.com/compare/manabox)
- **Data/power features at the top tier**: MTGGoldfish's paid features are all data tools (SuperBrew, unlimited alerts, price history CSV, backups); EchoMTG's $8–12 tiers add portfolio analytics, SQL, API, insurance valuations. — [MTGGoldfish premium](https://www.mtggoldfish.com/premium); [EchoMTG plans](https://echomtg.com/plans/)
- **Convenience/undo/history**: Deckbox's Collection History (undo mistakes) is Premium — a "peace of mind" sell. — [Deckbox premium](https://deckbox.org/premium)
- Community sentiment supporting the ad-removal sell: users actively complain about ads breaking the UI on Moxfield, i.e., the pain is real and documented. — [r/Moxfield, 2025–2026](https://www.reddit.com/r/Moxfield/comments/1wiwgai/banner_ads_break_ui) (anecdotal)

### Inferences
- **Sizing the goal**: at a 3% freemium conversion, $150/mo (≈$50 hosting + API + buffer) needs ~50 payers ≈ **1,700 free registered users**; at a more realistic-for-B2C 1% it's 5,000 registered users. Visits-to-registration for utilities is typically much higher than for content (people make accounts to save decks), so registered-user counts are the metric to track, not pageviews.
- Best-fit gate for this category: **a hard but generous usage cap + optional $2–3 ad-free/sync tier**, mirroring Deckbox/EchoMTG — not a donation button (<1% conversion) and not a trial (harder to run on a hobby site, though 18–50% trial conversion is tempting if there's a genuinely premium feature).
- A second revenue leg that needs no conversion at all — affiliate links on buy-card actions (used by every incumbent) — should be built in from day one.

### Gaps
- No published conversion data specific to TCG deck sites or B2C web utilities (all benchmarks are SaaS-heavy; consumer-app figures are the better proxy).
- No public data on what share of Moxfield/Deckbox visitors are registered users or how their Patreon/subscriber counts convert.

---

## Synthesis: grounding the goal (inference, built on cited numbers above)

- **Hosting + API costs** for a small tool site: not researched directly in this task; if they're ~$20–200/month, that's 7–70 subscribers at $3/mo, or ~1,000–5,000 registered users at 1–3% conversion. This is the primary path.
- **Ads** are a supplement, not the base: ~$0–10/mo under 10k visits, realistically not meaningful before ~50–100k monthly pageviews for a utility site (short sessions, tool-site RPM penalty, premium networks want long-form). AdSense is available from day one; Journey (Mediavine) at 5,000 sessions is the first real upgrade; Raptive (25k pageviews + long-form) is likely out of reach for pure utility pages.
- **Category price anchors**: entry tier $1–3/mo (Moxfield $1, Archidekt/EDHREC/Limitless $2, TappedOut $3), feature tier $4–6 (Deckbox $5.99, MTGGoldfish $5.99, EchoMTG $4–8). Price at $2–3/mo entry.
- **The recurring-revenue path is proven but winner-take-most**: Moxfield's ~3,573 patrons ($6–29k/mo est.) is the ceiling example; the median outcome for a niche utility is dozens of subscribers. Both Deckbox ($47.88/yr) and MTGGoldfish ($59.88/yr) show annual billing at a ~33% discount is standard — good for cash-flow stability.
- **Exit option**: at 2026 averages, a $300–500/mo-profit tool is a ~$7–14k asset (2.3–2.5x annual profit); SaaS/subscriptions fetch higher multiples than content (2.47x vs 2.32x), reinforcing subscriptions as the structurally right model.
