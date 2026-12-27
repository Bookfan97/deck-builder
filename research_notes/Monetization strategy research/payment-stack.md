# Payment & Tax Infrastructure Research (as of December 2026)

Context: solo developer, MTG+Pokémon deck builder web app, zero users today, likely $5–10/mo subscription pricing, low volume. All figures checked against sources in Dec 2026; dates given per fact.

## Stripe fees for subscriptions, one-time payments, Billing, and payouts

### Takeaway
Stripe's US card rate is 2.9% + 30¢ per successful charge; subscriptions add a 0.7% Billing fee on top (pay-as-you-go), so an all-in domestic-card subscription costs ~3.6% + 30¢ before any tax tooling. Payouts are essentially free and near-immediate (US minimum payout $0.01, T+2 standard settlement).

### Cited Findings
- Standard US pricing: **2.9% + $0.30 per successful domestic card transaction**; +0.5% for manually entered cards, **+1.5% international cards**, +1% currency conversion, ACH Direct Debit 0.8% capped at $5.00 — [Stripe pricing page](https://stripe.com/pricing) (also confirmed in [Startup Credits, Dec 4 2026](https://startupcredits.fyi/blog/stripe-fees))
- **Stripe Billing pay-as-you-go: 0.7% of Billing volume**, no recurring fee; excludes one-off invoices. Pay-monthly tiers start at **$620/mo on a 1-year contract** (break-even ≈ $88,600/mo of Billing volume, so pay-as-you-go is correct at low volume) — [Stripe Billing pricing](https://stripe.com/billing/pricing); [SaaS RFP, Dec 3 2026](https://saasrfp.com/blog/stripe-billing-pricing-explained)
- Stripe Tax: **Basic no-code 0.5% per transaction where you are registered to collect**; Basic API 50¢ per transaction (incl. 10 calc calls, 5¢/extra); **Tax Complete (registrations + calculations + filings) from $90/mo on a 1-year contract** — [Stripe Tax pricing](https://stripe.com/tax/pricing), via [Startup Credits Dec 4 2026](https://startupcredits.fyi/blog/stripe-fees)
- Invoicing: 0.4% per paid invoice (Starter), 0.5% (Plus). Payment Links/Checkout free; $10/mo only for a custom domain on the customer portal — [Stripe pricing](https://stripe.com/pricing), [Enrichlabs](https://www.enrichlabs.ai/blog/stripe-pricing)
- **Dispute fee: $15 in the US** (+$15 to respond, refunded if you win). Stripe does **not** return its processing fee on refunds — [Startup Credits Dec 4 2026](https://startupcredits.fyi/blog/stripe-fees)
- Payouts (US): **minimum payout amount $0.01 USD**; schedules daily/weekly/monthly/manual; standard settlement **T+2** (Monday charge → Wednesday); **first payout 7–14 days** after first live payment; Instant Payouts **1.5% of payout volume, min $0.50**; standard payouts free — [Stripe docs: payouts](https://stripe.com/docs/payouts), [Stripe Payouts Explained](https://stripe.com/resources/more/payouts-explained), [Startup Credits Dec 2026](https://startupcredits.fyi/blog/stripe-fees)
- Instant/accelerated settlement ("next-day settlement") in the US: 0.60% of accelerated charges — [Stripe next-day settlement docs](https://docs.stripe.com/payouts/next-day-settlement)
- **Stripe Managed Payments** (Stripe's own merchant-of-record product, 2026): **3.5% per successful transaction on the full amount including tax, on top of standard processing fees** (i.e. 2.9% + 30¢ + 3.5% + 0.7% Billing ≈ **7.1% + 30¢** on a US-card subscription); no setup fee or monthly minimum. It only works with Checkout and Payment Links (not Elements/Payment Intents/Connect); card statements show `LINK.COM*`; tax coverage excludes your own home country for Japan, Mexico, Singapore domestic sales — [Managed Payments pricing](https://stripe.com/managed-payments/pricing), [Stripe support: Managed Payments pricing](https://support.stripe.com/questions/managed-payments-pricing), [Managed Payments eligibility](https://docs.stripe.com/payments/managed-payments/eligibility), [Evendeals Dec 11 2026](https://www.evendeals.com/blog/stripe-managed-payments)
- Managed Payments eligibility: business based in **37 countries** (US, Canada, AU, HK, JP, SG + 27 EU + UK/CH/NO/LI); digital products only (software/SaaS/games/digital media/courses), each product needs an eligible Stripe tax code; buyers in 195+ countries except China, Cuba, Iran, Kosovo, North Korea, Russia, Syria — [eligibility docs](https://docs.stripe.com/payments/managed-payments/eligibility)

### Inferences
- At $5–10/mo the 30¢ fixed fee dominates: a $5 charge costs $0.445 to process (8.9%) before Billing; a $10 charge costs $0.59 (5.9%).
- A US-based solo dev can use Stripe as a sole proprietor (no LLC required to sign up); Stripe US onboarding needs a US address, bank account and SSN/EIN — not separately sourced here, see Gaps.

### Gaps
- Whether Stripe requires entity formation (LLC) for US sole proprietors: not verified from a primary source in this pass; commonly a SSN + US bank works, but confirm on Stripe onboarding docs.
- Exact Stripe Tax Complete filing coverage/pricing beyond "$90/mo starting" not detailed.

## Merchant-of-record options: Paddle, Lemon Squeezy (Stripe-owned), Stripe Managed Payments

### Takeaway
**Lemon Squeezy — acquired by Stripe in 2024 — is winding down: new sign-ups closed Nov 16, 2026, payments stop Mar 31, 2027**, so it is not an option for a new app. The live MoR choices for a solo dev are **Paddle at 5% + 50¢ all-in** (accepts individuals/sole traders) and **Stripe Managed Payments at 3.5% + standard Stripe fees**; both handle worldwide VAT/sales tax as seller of record.

### Cited Findings
- **Lemon Squeezy shutdown**: closed new store sign-ups **November 16, 2026**; stops processing all transactions (including subscription renewals) **March 31, 2027**, "no extensions." Migration tooling to Stripe Managed Payments launched **December 2, 2026**; recommended to start migrating by mid-January 2027. Migrating sellers get a **promotional Managed Payments fee of 1.5% (instead of 3.5%) through December 1, 2027** — [Lemon Squeezy: Saying goodbye](https://www.lemonsqueezy.com/blog/saying-goodbye-to-lemon-squeezy), [migration docs](https://docs.lemonsqueezy.com/migration), [wind-down FAQ](https://docs.lemonsqueezy.com/migration/faq)
- Lemon Squeezy fees until shutdown (relevant only to existing stores): 5% + 50¢ + 1.5% international + 1.5% PayPal + **0.5% subscription surcharge**; fee computed on order total **including tax collected**; payouts twice monthly, free to US banks, 1% to non-US banks — [LS fees docs](https://docs.lemonsqueezy.com/help/getting-started/fees), [Swell Dec 2026](https://www.swell.is/content/lemon-squeezy-pricing), [CFOpresso Nov 17 2026](https://cfopresso.com/blog/lemon-squeezy-pricing)
- **Paddle: 5% + 50¢ per Checkout transaction**, no monthly/setup/migration fee, no lock-in. Covers payments, checkout, subscription billing, **global sales tax + VAT calculation, filing and remittance**, fraud, chargebacks, buyer support. Same rate for renewals and non-US cards (no listed international surcharge). Products **under $10 are told to contact Paddle for bespoke pricing** — [Paddle pricing](https://www.paddle.com/pricing), [Paddle MSA clause 3.2](https://www.paddle.com/legal/terms), [Leverprice Nov 18 2026](https://leverprice.com/blog/paddle-fees)
- Paddle ancillary fees (MSA, updated Oct/Dec 2026): invoice paid by bank transfer 3.5%; currency conversion on sales mid-market + 2% (USD/EUR/GBP), 2.5%, 3% (others); **chargeback up to $20/€20/£20**; Checkout Recovery 10% of recovered checkouts; **payouts monthly — balance above threshold on the 1st is sent by the 15th, minimum $100/€100/£100**; SWIFT payout $15 (free via local ACH); payout-currency conversion up to 1.5% — [Paddle MSA](https://www.paddle.com/legal/terms), [Banklist Nov 11 2026](https://banklist.co/paddle), [Finpresso Nov 13 2026](https://finpresso.com/reviews/paddle-review)
- Paddle accepts **individuals and sole traders** — business verification is not required for them (only domain review + identity verification via Sumsub); website must be live on HTTPS with pricing, terms, refund and privacy policies before checkout works; manual domain review 5–7 business days — [Paddle: Business Identification](https://www.paddle.com/help/start/account-verification/what-is-business-verification), [Paddle: Account Verification](https://www.paddle.com/help/start/account-verification/what-is-account-verification), [Tagada Dec 1 2026](https://www.tagada.io/processors/paddle/requirements)
- Paddle seller countries: anywhere except a published unsupported/sanctions list (Russia, Iran, Cuba, North Korea, etc., ~22–28 jurisdictions) — [Banklist](https://banklist.co/paddle), [GetPaidAtlas Nov 20 2026](https://getpaidatlas.com/guides/paddle-supported-countries)
- Stripe acquired Lemon Squeezy in 2024; the same team built **Stripe Managed Payments** — [LS 2026 update](https://lemonsqueezy.com/blog/2026-update). Managed Payments: 3.5% + standard processing, MoR tax handling in 80+ countries, fraud/disputes/support included; Billing fees charged separately; supported for US businesses (US is a supported location) — [stripe.com/managed-payments](https://stripe.com/managed-payments), [tax coverage docs](https://docs.stripe.com/payments/managed-payments/tax-coverage)
- Other 2026 MoRs (context, from third-party comparisons): **Creem 3.9% + 40¢** (no international surcharge, payouts 1st & 15th), **Dodo Payments 4% + 40¢** (+1.5% non-US, +0.5% subs), **Polar Starter 5% + 50¢** (+1.5% non-US; Pro $20/mo → 3.8% + 40¢) — [Dealpuffin Dec 5 2026](https://dealpuffin.com/blog/general/merchant-of-record-providers-for-saas-compared), [Swapfire Dec 5 2026](https://swapfire.co/best/merchant-of-record-for-saas), [GimmeTheSauce Dec 8 2026](https://gimmethesauce.com/blog/stripe-alternatives-saas-fees)
- What an MoR does for you: it is the **legal seller** on each order, so it calculates, collects, files and remits sales tax/VAT/GST, handles fraud/chargebacks/buyer billing support, and you receive proceeds net of tax — you never register for VAT/sales tax anywhere. — [Adlega Oct 11 2026](https://adlega.com/compare/paddle-pricing/), [website.show Dec 9 2026](https://www.website.show/blog/merchant-of-record-vs-stripe)

### Inferences
- For a new app with zero users in Dec 2026, the realistic shortlist is **Paddle vs Stripe (DIY or Managed Payments)** — Lemon Squeezy is closed to new sign-ups.
- Paddle's "contact us under $10" line is a signal that 5% + 50¢ is deliberately unattractive at a $5–10 price point (a $5 sale = 15% fee before any bespoke discount).
- Managed Payments' 1.5% promo only applies to migrating Lemon Squeezy stores, not new sign-ups.

### Gaps
- Paddle's bespoke rate for sub-$10 products: not published; requires a sales conversation.
- Polar/Creem/Dodo are newer/smaller; no primary-source payout-terms verification beyond third-party tables in this pass.

## What a solo US (or unspecified) developer must register/do WITHOUT an MoR

### Takeaway
US state sales tax: economic-nexus thresholds are far above a low-volume app's revenue ($100k in ~40 states), **but 15–16 states + DC still trigger on 200 transactions alone**, and only ~24 states tax SaaS at all — plus your home state can require collection from day one via physical nexus. EU VAT: as a non-EU seller of B2C electronic services you must charge destination VAT from the **first euro** (the €10,000 threshold does not apply to you), but a single **OSS non-Union registration + quarterly return** covers all 27 member states.

### Cited Findings — US state sales tax
- Post-*South Dakota v. Wayfair* (2018), **all 45 states with a statewide sales tax + DC have an economic nexus threshold for remote sellers** (Alaska has a local-only equivalent); there is no federal rule — [Mainstreet Radar Oct 28 2026](https://mainstreetradar.com/sales-tax-nexus-by-state)
- **$100,000 sales threshold in ~40 jurisdictions**; Alabama and Mississippi $250,000; **California, New York, Texas $500,000** (NY also requires >100 sales, both tests) — [Virtue CPAs Oct 27 2026](https://virtuecpas.com/blog/economic-nexus-thresholds-by-state), [ClauseAudit Oct 18 2026](https://clauseaudit.com/data/economic-nexus-by-state)
- **"Or 200 transactions" test still live in ~15–16 jurisdictions** (Arkansas, Georgia, Hawaii, Maryland, Michigan, Minnesota, Nebraska, Nevada, New Jersey, Ohio, Rhode Island, Vermont, Virginia, West Virginia, DC — count differs slightly by source: Deploi says 16 as of Dec 6 2026; mainstreetradar says 14 + DC). Recent drops: Illinois Jan 1 2026, Kentucky Aug 1 2026, Utah Jul 1 2025 — [Deploi Dec 6 2026](http://deploi.ca/ecommerce/data/us-economic-nexus-transaction-thresholds-by-state), [Mainstreet Radar](https://mainstreetradar.com/sales-tax-nexus-by-state), [Business Software Nov 10 2026](https://www.business-software.com/blog/economic-nexus-thresholds)
- **SaaS taxability: 24 states + DC tax SaaS in some form as of late 2026** (AZ, CT, HI, IA, KY, LA, MD, MA, NM, NY, OH, PA, RI, SC, SD, TN, TX, UT, VT, WA, WV, etc.); FL, GA, MI, IL, IN, NJ, VA, NC and most others do not; **California and Colorado start taxing SaaS Jan 1, 2027** (CA SB 122); Texas taxes 80% of the charge; CT 1% business / 6.35% personal; MD 3% business / 6% personal; OH taxes business buyers only — [TaxCloud Oct 2026](https://taxcloud.com/blog/saas-sales-tax-by-state), [Stripe's own SaaS taxability table Jul 22 2026](https://stripe.com/resources/more/software-sales-tax-for-saas-companies), [Cloud Accountants Nov 2026](https://cloudaccountantsllc.com/saas-sales-tax-guide-us/)
- Crossing a threshold obligates you to **register, collect and file** in that state on its schedule. **Physical presence** (you, an employee, or a server in a state) can require registration with **no threshold**, including in your home state — [Cloudacc Oct 13 2026](https://cloudacc.com/guides/us/sales-tax/sales-tax-on-saas-and-software/)
- Once registered, you're liable for tax you failed to collect; Stripe Tax Basic (0.5%) only charges you "where you are registered to collect" — [Stripe Tax pricing](https://stripe.com/tax/pricing)

### Cited Findings — EU VAT
- B2C **electronic services (SaaS) to EU consumers: place of supply is the customer's country**; for a supplier **not established in the EU, the €10,000 threshold does not apply** (threshold is only for single-MS-established suppliers) — i.e. destination VAT is due from the first euro — [EU Commission OSS Explanatory Notes (revised 1 Jan 2027), p.44](https://vat-one-stop-shop.ec.europa.eu/document/download/774b31ca-03c6-4fb1-8209-9e447aeeb1e9_en?filename=Explanatory+Notes_revised_1Jan2027_0.pdf), [Greek Tax Authority FAQ Aug 2026](https://www.aade.gr/sites/default/files/2026-08/FAQs_one-stop-shop-hlektroniko-emporio-EN.pdf)
- **Non-Union OSS scheme**: any taxable person not established in the EU supplying services to EU consumers may register in **any one member state of their choice**, file **one quarterly OSS return** and make one payment; the scheme covers all B2C services across the EU (one registration, one return, one payment). It is **optional** but must then be applied to *all* such supplies — [Your Europe: OSS](https://europa.eu/youreurope/business/taxation/vat/one-stop-shop/index_en.htm), [EC VAT e-Commerce OSS portal](https://vat-one-stop-shop.ec.europa.eu/one-stop-shop_en), [Irish Revenue non-Union scheme](https://www.revenue.ie/en/vat/vat-ecommerce/non-union-scheme/index.aspx)
- The old €35k/€100k country thresholds were replaced by the single **EU-wide €10,000 threshold** (applies to EU-established sellers only, per above) — [Greek AADE FAQ](https://www.aade.gr/sites/default/files/2026-08/FAQs_one-stop-shop-hlektroniko-emporio-EN.pdf)
- OSS records must be kept **up to 10 years** for audits — [Your Europe: OSS](https://europa.eu/youreurope/business/taxation/vat/one-stop-shop/index_en.htm)
- Choosing an MoR (Paddle, Stripe Managed Payments) makes the MoR the seller, so **you never register for VAT or sales tax anywhere** — [Adlega](https://adlega.com/compare/paddle-pricing/), [website.show Dec 9 2026](https://www.website.show/blog/merchant-of-record-vs-stripe)
- Stripe Tax can calculate/collect but **filings are yours** unless you buy Tax Complete from $90/mo — [Startup Credits Dec 4 2026](https://startupcredits.fyi/blog/stripe-fees)

### Inferences
- At $5–10/mo and low volume: US dollar thresholds ($100k) are unreachable for a long time, **but the 200-transaction test is reachable** — 200 renewals in Ohio/DC/Maryland/etc. = ~$1,000–2,000 of sales triggers registration. Practical exposure depends on whether that state taxes SaaS to your (mostly consumer) buyers (Ohio = business buyers only; DC = software taxable as data processing). Registration + periodic zero-tax returns is the realistic worst case, not a large tax bill.
- EU exposure is the bigger paperwork item for a non-MoR path: legal obligation to charge VAT from euro one in 27 countries, solved with one non-Union OSS registration (quarterly return) — but a $5/mo app below ~€10k/yr EU revenue means either collecting ~20% VAT on tiny receipts or relying on low-enforcement reality (the latter is *not* a legal position — flagged as a gap).
- "Unspecified location" matters: if the developer is in a SaaS-taxing state (NY, PA, WA, TX…), home-state collection may be required from the first local sale with no threshold.

### Gaps
- No primary source consulted on enforcement posture toward micro-sellers below threshold in practice (would need a CPA/tax-advisor source).
- Developer's own US state is unspecified, so home-state obligation can't be resolved.
- Whether a deck-builder app's specific features (e.g., card-image display) create any IP/licensing wrinkle for MTG/Pokémon content — out of scope here, not researched.

## Subscription mechanics with Next.js App Router (2026 official pattern)

### Takeaway
The minimal reliable integration is: server-created Checkout Session (mode=`subscription`) → **webhook as the only source of truth for access** → Stripe-hosted Customer Portal for cancel/upgrade/card updates. The success URL is never proof of payment.

### Cited Findings
- Official Stripe quickstart flow: create a **Checkout Session in a Next.js Route Handler** with `mode: 'subscription'`, redirect to Stripe-hosted Checkout, then create a **billing portal session** server-side for customer self-service; configure the portal in the Dashboard (Settings → Billing → Customer portal) — [Stripe: Build a Stripe-hosted checkout page](https://docs.stripe.com/checkout/quickstart), [Stripe: subscriptions integration](https://docs.stripe.com/billing/subscriptions/build-subscriptions?payment-ui=checkout&platform=web&ui=embedded-page)
- **Provisioning must key off webhooks**: listen for `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, plus `invoice.paid` and `invoice.payment_failed`; verify signatures with `STRIPE_WEBHOOK_SECRET` — [Stripe: build a subscriptions integration](https://docs.stripe.com/billing/subscriptions/build-subscriptions), [Stripe: integrate customer portal](https://docs.stripe.com/customer-management/integrate-customer-portal)
- 2026 community consensus pattern for App Router (three independent guides, Dec 2026): (1) authenticated POST to `/api/checkout` that **creates/reuses one Stripe customer per user** and resolves the price ID server-side (never accept a price ID from the client), passing `client_reference_id` + `subscription_data.metadata.userId`; (2) success page grants nothing — only the webhook writes entitlement to a billing table the user cannot write; (3) handle duplicate/out-of-order events (webhooks at-least-once); (4) `/api/portal` creates a Customer Portal session for cancel/upgrade — [ShipEmber Oct 29 2026](https://shipember.com/blog/nextjs-stripe-subscription-starter.html), [LaunchSaas Dec 7 2026](https://launchsaas.dev/guides/supabase-stripe-subscriptions-nextjs), [Frontend Accelerator Jul 27 2026](https://frontendaccelerator.com/blog/stripe-subscriptions-in-nextjs-checkout-webhooks-customer-portal-and-state)
- Stripe's 2026 docs mention **Accounts v2** and `customer_account` in portal-session examples — a newer API surface appearing alongside the classic `customer` param; flag to check current docs when implementing — [Stripe portal sessions API](https://docs.stripe.com/api/customer_portal/sessions/create.md)
- If using **Managed Payments** instead: subscriptions must start in Checkout or Payment Links (API-created subscriptions don't count), and Elements/Payment Intents aren't supported — [Evendeals Dec 11 2026](https://www.evendeals.com/blog/stripe-managed-payments), [Managed Payments how-it-works](https://docs.stripe.com/payments/managed-payments/how-it-works)
- Stripe recommends the Portal rather than building cancel/upgrade UI: it handles card updates, plan changes, cancels, invoice history, and you must monitor the resulting `customer.subscription.updated` / `customer.updated` events — [Stripe: build a subscriptions integration](https://docs.stripe.com/billing/subscriptions/build-subscriptions)

### Inferences
- Minimal event set for this app: `checkout.session.completed` (store customer/subscription IDs), `customer.subscription.updated`/`.deleted` (access on/off), `invoice.payment_failed` (dunning state). Everything else is optional at low volume.
- No Next.js-specific Stripe SDK changes are needed: Route Handlers + server-side `stripe` package is the documented pattern; no 2026-specific "new App Router payment API" exists — Stripe's own guide references Next.js Route Handlers directly.

### Gaps
- No official Stripe "Next.js" first-party template was verified in this pass (Stripe's quickstart is framework-agnostic and references Route Handlers).
- Whether Stripe's Accounts v2 migration changes the recommended customer/portal calls for new integrations: not confirmed.

## Fee comparison at ~$5–10/mo subscriptions, low volume

### Takeaway
On a $8/mo subscription with a US card: **Stripe DIY ≈ $0.59/charge (7.4%)**, **Creem ≈ $0.71 (8.9%)**, **Stripe Managed Payments ≈ $0.87 (10.9%)**, **Paddle ≈ $0.90 (11.3%)**. The fixed 30¢/50¢ dominates at this price point; an MoR costs roughly 3–4 extra points of revenue per charge, which at 50 subscribers on $8 ($400 MRR) is ~$15–26/month — cheap compared with doing 27-country VAT yourself.

### Cited Findings (all rates below are from the cited Dec-2026 sources)
- Rates used: Stripe 2.9% + 30¢ (+1.5% intl) + 0.7% Billing (+0.5% Stripe Tax only where registered) — [stripe.com/pricing](https://stripe.com/pricing), [stripe.com/billing/pricing](https://stripe.com/billing/pricing); Paddle 5% + 50¢ — [paddle.com/pricing](https://www.paddle.com/pricing); Managed Payments 3.5% + Stripe fees — [stripe.com/managed-payments/pricing](https://stripe.com/managed-payments/pricing); Creem 3.9% + 40¢, Dodo 4% + 40¢, Polar Starter 5% + 50¢ — [Dealpuffin Dec 5 2026](https://dealpuffin.com/blog/general/merchant-of-record-providers-for-saas-compared)

**Per-charge cost (US card, subscription), my arithmetic on published rates:**

| Price | Stripe (Cards+Billing) | Stripe + Tax Basic (0.5%) | Creem 3.9%+40¢ | Stripe Managed Payments (3.5% stacked) | Paddle 5%+50¢ |
|---|---|---|---|---|---|
| $5 | $0.48 (9.6%) | $0.51 (10.1%) | $0.60 (11.9%) | $0.66 (13.1%) | $0.75 (15.0%) |
| $8 | $0.59 (7.4%) | $0.63 (7.9%) | $0.71 (8.9%) | $0.87 (10.9%) | $0.90 (11.3%) |
| $10 | $0.66 (6.6%) | $0.71 (7.1%) | $0.79 (7.9%) | $1.01 (10.1%) | $1.00 (10.0%) |

- Independent confirmation of the same shape: on a **$9 sale**, Stripe+Billing+Tax Basic = $0.67 (7.4%) vs Paddle $0.95 (10.6%); on **$3,000/mo** (300×$10) Stripe stack $175 vs Paddle $195 vs Creem $153 vs Stripe+Tax Complete $265 — [Buffermint Oct 5 2026](https://buffermint.com/articles/merchant-of-record-fees)
- On a **$12 one-time US-card sale**: Stripe leaves $11.35 (94.6%), Paddle/LS/Polar $10.90 (90.8%) — [website.show Dec 9 2026](https://www.website.show/blog/merchant-of-record-vs-stripe)
- At larger scale ($10k MRR, 500×$20, 40% intl): Stripe+Billing $570 (5.7%) vs Paddle $750 (7.5%) vs Managed Payments $920 (9.2%) — [GimmeTheSauce Dec 8 2026](https://gimmethesauce.com/blog/stripe-alternatives-saas-fees)
- MoR premium narrows as price rises: on a $50 sub, DIY Stripe with Tax Basic = $2.35 (4.7%) vs Paddle $3.00 (6.0%) vs Managed Payments ≈$3.50 (7.0%) — [saasghlsnapshot Dec 14 2026](https://saasghlsnapshot.com/blog/merchant-of-record-vs-stripe-saas)
- Time/effort side: MoR filings included vs DIY requiring registrations + quarterly/annual returns in each jurisdiction; Stripe's own FAQ reportedly says other MoRs typically cost "7–9%" all-in — [Startupik Nov 20 2026](https://startupik.com/merchant-of-record-for-saas-startups)
- Payout cadence differences (cash-flow at low volume): Stripe daily/weekly/monthly, min $0.01, T+2; Paddle **monthly, by the 15th, $100 minimum** (at $8×50 = $400/mo you'd accumulate ~2 payouts worth before release); Creem payouts 1st & 15th — [Stripe docs](https://stripe.com/docs/payouts), [Banklist](https://banklist.co/paddle), [Dealpuffin](https://dealpuffin.com/blog/general/merchant-of-record-providers-for-saas-compared)

### Inferences
- **Low volume + $5–10 price + solo dev**: plain Stripe is cheapest in fees (~7.4% all-in) but pushes EU VAT (27 countries, OSS registration, quarterly return, 10-yr records) and US multi-state monitoring onto you; Paddle costs ~11–15% but is the only mainstream option that is both all-in (no separate Billing/Tax fees) **and** open to individuals with no company. Managed Payments lands between them in fee (~11%) and keeps you in the Stripe ecosystem, US-eligible, but stacks fees and is Checkout/Payment-Links only.
- Paddle's $100 monthly payout minimum means at $400 MRR you're paid monthly regardless — Stripe's daily payouts are materially better for tiny cash flows.
- The fee gap between best and worst option at 50×$8/mo is ≈$15/month ($180/yr) — the decision is dominated by paperwork burden, not fees, until revenue is much larger.

### Gaps
- No source quantifies the actual hours/cost of a solo dev doing OSS + multi-state filings (would strengthen the "paperwork vs percentage" framing).
- Paddle's bespoke sub-$10 rate unknown — could materially change the $5 row of the table.
