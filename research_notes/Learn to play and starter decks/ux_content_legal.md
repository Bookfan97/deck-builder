# UX, content structure and licensing for a "Learn to play" + "starter decks" section (MTG and Pokémon TCG)

Research date: 2026-12-29. Local project: Next.js 16.5.2 with `cacheComponents: true` in next.config (verified locally). Tool-call budget was limited. Pages I could not read are listed under Gaps.

## How do comparable sites present learn-to-play and starter content, and what works?

### Takeaway
Wizards' official page is a single scrollable, numbered 4-step explainer (setup, casting spells, turn, combat) with a keyword glossary link and a hand-off to a product or free digital tutorial. Pokémon's official route is a rulebook PDF, a 30-card simplified format, a Battle Academy product and the in-app TCG Live tutorial. Competitor sites (Limitless, Moxfield, Archidekt) are tools-first and have little first-party beginner teaching. That leaves room for a deck-builder-linked learning area.

### Cited Findings
- Wizards' How to Play page is organized as a table of contents (How to read a card, Card types, Setting up, Mulligans, Casting a spell, Taking your turn, Combat, Keyword abilities, Other abilities, Counters, Tokens, Wrapping up), then four numbered sections with short slide-like steps ("1/2", "1/4", "1/5"). Setup is 2 steps, casting 4 steps, turn 5 phases, combat 3 steps. Key terms are in capitals as glossary hooks. — [Wizards How to Play](https://magic.wizards.com/en/how-to-play)
- That page links to a "Keyword Glossary" for lookup and ends with two CTAs: the Magic: Foundations product and a free MTG Arena download "starting with a helpful tutorial". The site nav also has "Where to Start", "How to Play", "Product Guide", "Keyword Glossary". — [Wizards How to Play](https://magic.wizards.com/en/how-to-play)
- Foundations Beginner Box includes a step-by-step, turn-by-turn tutorial. Wizards says to learn at Learn to Play events, then craft a deck at Deck Building events. — [Wizards: Foundations or Tarkir Dragonstorm](https://magic.wizards.com/en/news/feature/where-should-i-start-playing-magic-foundations-or-tarkir-dragonstorm) (as summarised by search; page not fetched)
- Arena's new-player path is: finish the tutorial, earn starter decks via the Color Challenge, then try Starter Deck Duels against other newcomers. The tutorial can be skipped and its rewards are still granted. — [MTG Arena getting started](https://magic.wizards.com/en/mtgarena/getting-started) (search summary)
- Pokémon's official parent page recommends the Pokémon TCG Live interactive tutorial and the Battle Academy set. Battle Academy includes everything for two players and tutorial guides. — [Pokémon parents page](https://parents.pokemon.com/en-us/trading-card-game)
- Pokémon's official Learn to Play guide describes a 30-card format with simplified setup and 3 Prize cards. The full rulebook is a PDF. — [Pokémon rulebook PDF](https://assets.pokemon.com/assets/cms2/pdf/trading-card-game/rulebook/swsh7_rulebook_en.pdf); [Pokémon Club "learn to play in phases" guide](https://www.pokemon.com/static-assets/content-assets/cms2/pdf/play-pokemon/pokemon-club/documents-and-instructions/pokemon-club-learn-to-play-in-phases-activity-guide.pdf) (search snippets only)
- TCG Live gives new players six tutorial "battles" that teach basics, starting with the Active Pokémon. — [Bulbapedia: Tutorial (TCGL)](https://bulbapedia.bulbagarden.net/wiki/Tutorial_(TCGL)) (wiki, not official)
- GamesRadar says Battle Academy "drip-feeds" rules exactly when needed, which supports progressive disclosure. — [GamesRadar review](https://gamesradar.com/pokemon-battle-academy-review) (search snippet)
- Limitless TCG's home page is tournament-data-first (top decks with meta share, featured decklists, tournaments) with tools such as Deck Builder, Proxy Printer and DrawCalc. A recent post announced a Metafy partnership to integrate guides into its database. I saw no beginner learning path. — [Limitless TCG](https://www.limitlesstcg.com/)
- Moxfield is described by third-party guides as a popular free deck builder with a playtest/goldfish mode. Archidekt uses Scryfall search and lets you clone decks. Neither was inspected first-hand. — [Mana Pool guide](https://manapool.com/library/strategy/2024/05/15/mtg-decks-for-new-players.html); [EDHREC on Archidekt](https://edhrec.com/guides/how-to-use-archidekt-the-mtg-deckbuilding-site) (search summaries)
- Third-party editorial guides (Card Kingdom, Draftsim, GameSpot) recommend preconstructed/starter decks as the first step and warn that Commander precons contain complex interactions. — [Card Kingdom](https://blog.cardkingdom.com/preconstructed-decks-for-new-magic-players/)

### Inferences
- Official lessons are short: about 4 to 5 chunks per game, each with 2 to 5 micro-steps. Lessons of 3 to 6 minutes, each ending on one outcome, fit that precedent.
- No first-hand evidence found of progress tracking, quizzes or interactive turn walkthroughs on the official web pages. The interactive teaching sits in the digital tutorials (Arena, TCG Live), so a web version would differentiate. The site should link to those tutorials rather than copy them.
- A beginner-aimed section that hands off straight into a deck builder is an uncontested niche among the tools-first sites.
- Suggested lesson set per game: (1) What you're doing and how you win, (2) Reading a card, (3) Your turn step by step, (4) Combat / attacking and knockouts, (5) Building your first deck (ratios), (6) Glossary and cheat sheet. Pokémon needs its own sequence: Bench, Energy attach, Evolution, Prize cards, Special Conditions.

### Gaps
- Moxfield, Archidekt, Untapped.gg, TCGplayer Learn and MTGGoldfish pages were not inspected. MTGGoldfish returned 403 to my fetch; TCGplayer's /learn returned an unreadable shell; pokemon.com pages returned a ~1 KB stub.
- Lesson length data, completion rates, and evidence on glossary tooltips or quizzes in this niche: none found.

## Information architecture, routes, SEO, accessibility and static rendering in Next.js

### Takeaway
Use a shallow, typed-content route tree (`/learn`, `/learn/[game]`, `/learn/[game]/[lesson]`, `/learn/[game]/starter-decks`, optionally `/learn/[game]/starter-decks/[slug]` and `/learn/glossary`). Keep it fully static. Do not rely on HowTo or FAQ rich results for traffic; use Article/BreadcrumbList JSON-LD and clean sitemap entries.

### Cited Findings
- Google ended HowTo rich results: restricted to desktop in August 2023, then fully removed on 14 Sept 2023. FAQ rich results since August 2023 show only for well-known authoritative government and health sites. — [Google Search Central blog](https://developers.google.com/search/blog/2023/08/howto-faq-changes); detail via [Search Engine Roundtable](https://www.seroundtable.com/google-faq-howto-rich-results-less-35845.html) and [Search Engine Land](https://searchengineland.com/google-search-stops-showing-how-to-rich-results-desktop-431947) (the Sept 14 date comes from secondary search-summary coverage, not read first-hand)
- The Google blog post says leaving existing structured data in place is harmless and removing it is not urgent (title of the Thai translation of the post: "you can remove this structured data but it is not urgent"). — [Google blog (Thai version)](https://developers.google.cn/search/blog/2023/08/howto-faq-changes?hl=th)
- Next.js (local v16.5.2 docs) recommends rendering JSON-LD as a `<script>` tag in `layout.js` or `page.js`, and sanitising the `JSON.stringify` output (for example replacing `<`). — local doc `node_modules/next/dist/docs/app/guides/json-ld.md`
- `generateStaticParams` statically generates dynamic routes at build time. `dynamicParams` is only available without Cache Components. — local doc `node_modules/next/dist/docs/app/api-reference/functions/generate-static-params.md`
- With Cache Components enabled, an empty `generateStaticParams` array is a build error. Return at least one real param or a placeholder handled with `notFound()`. — local doc `node_modules/next/dist/docs/messages/empty-generate-static-params.md`
- This project has `cacheComponents: true` in `next.config.*` (verified with grep). So `/learn/[game]/[lesson]` must list every game/lesson pair in `generateStaticParams`. Unknown slugs must hit `notFound()`.
- `@next/mdx` supports local MDX and remote MDX, works in Server Components, does not support frontmatter by default (needs remark-frontmatter / remark-mdx-frontmatter), and needs `next.config.mjs/ts` for remark/rehype plugins. — local doc `node_modules/next/dist/docs/app/guides/mdx.md`
- The repo's AGENTS.md warns that a root `loading.tsx` above any route with `notFound()` converts 404s into soft-404s (HTTP 200). That applies to `/learn/[game]/[lesson]`: avoid a `loading.tsx` at `/learn` level. — repo `AGENTS.md`
- Wizards' own How to Play page uses numbered sections, an in-page table of contents and step counters ("1/4"), which map to anchor links and ordered lists. — [Wizards How to Play](https://magic.wizards.com/en/how-to-play)
- The repo already has `app/sitemap.ts`, `app/robots.ts` and `app/affiliate-disclosure/` (checked by listing). New learn routes should be appended to the existing sitemap rather than creating a second system. — local repo listing

### Inferences
- Typed TS content files (objects with `title`, `summary`, `steps[]`, `glossaryTerms[]`, `lastReviewed`) are the lower-risk option for lessons that are structured and reused (steps, quiz questions, cheat sheet, glossary). MDX is better only if lessons are long prose with embedded components. A hybrid is reasonable: typed metadata plus MDX body. This is a judgement call, not a sourced fact.
- Structured data worth shipping: `Article` (or `LearningResource`) plus `BreadcrumbList`. HowTo/FAQ markup yields no rich result for this kind of site, so FAQ content is worth writing for readers and AI answer engines, not for SERP decoration. This is an inference from the Google change.
- Set `<title>`/description per lesson, canonical URLs on the production domain (the repo already moved canonicals to decklint.com per git log), and one H1 per lesson.
- Accessibility basics for a lesson UI: real headings and ordered lists, skip stepper widgets that trap focus, tooltips must be keyboard-reachable and dismissible with Esc (WCAG 1.4.13 content on hover/focus), do not use colour alone for mana/energy types (pair with text or symbol labels), and keep tap targets large for phone play-table use. These are general WCAG practices, not sourced from the pages above.
- Mobile: cheat sheets and step lists should be single-column with sticky "next lesson" navigation; a print stylesheet can serve printable cheat sheets without extra assets.

### Gaps
- I did not fetch Google's current Article / LearningResource structured-data docs, so no first-hand check that `LearningResource` is supported for rich results (treat it as markup-only).
- No sitemap-size or crawl-budget data; the content set is small (tens of pages), so this is unlikely to matter.

## How should starter decks be surfaced and explained to beginners?

### Takeaway
Show each deck as a card grid with a "copy to builder" action, difficulty/budget/playstyle tags and a short "how it plays" blurb. Explain by role (goal card, early drops, removal, lands) and curve rather than by card-by-card text. Evidence here is mostly editorial and by inference.

### Cited Findings
- Editorial guides for new players treat precons / starter kits as the entry point and note they "can grow with you as you learn and collect". Starter Kits are two-player products with two 60-card decks. — [Card Kingdom](https://blog.cardkingdom.com/preconstructed-decks-for-new-magic-players/) (search summary)
- Guides warn that Commander precons are too complex for brand-new players, so tagging difficulty is a useful filter. — [Card Kingdom](https://blog.cardkingdom.com/preconstructed-decks-for-new-magic-players/)
- Moxfield playtest / goldfish (solo play against no opponent) is used to test mana curve, opening hands and draw sequences. Archidekt lets users clone decks. — [Mana Pool guide](https://manapool.com/library/strategy/2024/05/15/mtg-decks-for-new-players.html); [EDHREC](https://edhrec.com/guides/how-to-use-archidekt-the-mtg-deckbuilding-site)
- Wizards' Arena route gives starter decks as rewards for the Color Challenge, implying beginner decks are organised by colour. — [MTG Arena getting started](https://magic.wizards.com/en/mtgarena/getting-started)
- Limitless shows each deck with a representative featured decklist and meta share, a pattern that links a deck name to a concrete list. — [Limitless TCG](https://www.limitlesstcg.com/)

### Inferences
- Deck card fields: name, game, format, colours/types, difficulty (1 to 3), budget band (for example a total price tier, computed from existing price data so it stays honest), play style (aggro/midrange/control), 60-card list, a "goal" sentence, and a 2 to 3 sentence blurb.
- Per-card "role" tags (threat, removal, draw, land, energy, support) let beginners read a list by function. A mana-curve bar chart and land/spell ratio callout teach deckbuilding implicitly. A "how it wins" and "what to play first" opening-turn hint is the highest-value copy.
- CTA wording: "Open in deck builder" (copies list into an editable draft) beats "Copy"; also offer plain-text export. Gate nothing behind sign-in or Pro (see legal section).
- Keep decks small in number (3 to 4 per game) and legal in current formats; add a `lastReviewed` date because Pokémon rotation and MTG Standard rotation make lists stale.

### Gaps
- No usability study found comparing deck-explanation patterns. No first-hand inspection of Moxfield/Archidekt precon pages or Untapped's beginner content.

## Legal and IP: what may a third-party fan site reuse?

### Takeaway
MTG: Wizards' Fan Content Policy permits free-to-access fan sites using card images and art with a required unofficial disclaimer, and prohibits logos/trademarks, verbatim copying of rules content and gating Fan Content behind payments. Pokémon: no fan-content policy was found; treat images and names as fully owned by TPCi/Nintendo and lean on original text, official links and a trademark notice. Write original-wording lessons.

### Cited Findings
- WotC Fan Content Policy (last updated Nov 15, 2017): Fan Content must be free. You cannot require payments, surveys, downloads, subscriptions or email registration to access it. You may subsidise with sponsorships, ad revenue and donations that do not interfere with community access. — [Wizards Fan Content Policy](https://company.wizards.com/en/legal/fancontentpolicy)
- Required disclaimer: "[Title] is unofficial Fan Content permitted under the Fan Content Policy. Not approved/endorsed by Wizards. Portions of the materials used are property of Wizards of the Coast. ©Wizards of the Coast LLC." — [Wizards Fan Content Policy](https://company.wizards.com/en/legal/fancontentpolicy)
- Prohibited: using Wizards' logos and trademarks, removing legal notices from art/IP, using Wizards IP in other games, using Wizards video/music (except authorised embeds), and patents/game mechanics without permission. Sponsors must not be Wizards competitors or imply association. — [Wizards Fan Content Policy](https://company.wizards.com/en/legal/fancontentpolicy)
- FAQ states Fan Content excludes verbatim copying and reposting of Wizards IP (examples: D&D rules content, counterfeit/proxy Magic cards). A fan page about the games using Wizards' art is explicitly allowed ("Yes! We love it!"). Wizards can require takedown at its discretion. — [Wizards Fan Content Policy](https://company.wizards.com/en/legal/fancontentpolicy)
- Policy says Wizards Terms of Use win in a conflict, and that the creator indemnifies Wizards for claims related to their Fan Content. — [Wizards Fan Content Policy](https://company.wizards.com/en/legal/fancontentpolicy)
- Wizards publishes an "Affiliate Program Disclosure" link in its footer; the Fan Content Policy text I read does not mention affiliate links specifically. — [Wizards footer](https://magic.wizards.com/en/how-to-play) and [policy](https://company.wizards.com/en/legal/fancontentpolicy)
- Scryfall: data/images are free "for the primary purpose of creating additional Magic software, performing research, or creating community content". Rules: no Scryfall logos or implied endorsement; no paywalling Scryfall data (end users must be able to access card data anonymously or with free accounts); no use to create new games or imply another game; no simply repackaging/proxying data (must create additional value). — [Scryfall API docs](https://scryfall.com/docs/api)
- Scryfall image rules: do not crop off copyright or artist name, distort, blur/sharpen/desaturate/colour-shift, watermark, or imply someone other than Wizards made the card. When using `art_crop`, show artist name and copyright elsewhere in the same interface. API requests need an accurate `User-Agent` and an `Accept` header, over HTTPS. Repeated misuse can lead to blocking. — [Scryfall API docs](https://scryfall.com/docs/api); [Scryfall card imagery](https://scryfall.com/docs/api/images)
- Scryfall's own footer wording is a usable model: "Portions of Scryfall are unofficial Fan Content permitted under the Wizards of the Coast Fan Content Policy... not produced by or endorsed by Wizards of the Coast". — [Scryfall](https://scryfall.com/docs/api/images)
- TCGdex: terms (effective 2024-07-15) state site content is CC BY-SA 4.0 and "Pokémon card information and images are licensed by The Pokémon Company"; contact terms@tcgdex.net. — [TCGdex terms](https://tcgdex.net/terms-and-conditions)
- TCGdex card database repo is MIT-licensed (code/data), but that does not transfer rights in the card art. Images are served from assets.tcgdex.net in `high`/`low` quality and png/webp/jpg. — [TCGdex search summary](https://tcgdex.dev/faq) and [TCGdex assets](https://tcgdex.dev/assets); MIT detail from [GitHub cards-database](https://www.github.com/tcgdex/cards-database) (search snippet)
- No Pokémon fan content policy was found. Reporting indicates TPCi enforces against fan projects, with commercial use the risk line ("if The Pokémon Company discovers profit"). The published guidelines found (e.g. Pokémon UNITE) apply only to that game. — [Axios](https://www.axios.com/2022/01/24/fan-made-game-escapes-nintendo); [LevelUp](https://www.levelup.com/en/news/779177/Lawyer-Reveals-How-The-Pokemon-Company-Discovers-and-Cancels-Fan-Projects); [Pokémon UNITE guidelines](https://www.pokemonunite.jp/en/?p=216) (secondary reporting, not legal advice)

### Inferences
- Collision to resolve: Decklint has a paid Pro tier (Paddle billing per git history). Under the WotC policy and Scryfall rules, all learn pages, glossary, starter decks and card data/images shown there must be accessible without payment or required sign-in. Do not put lessons or starter-deck copy behind Pro. Ads/affiliate/donations are allowed only if they do not interfere with access. (Whether a freemium app overall qualifies as Fan Content is a legal question; I found no WotC statement either way. Consider asking WotC via their support system or counsel.)
- Original-wording lessons plus links to official pages (Wizards How to Play, Pokémon rulebook/TCG Live) avoids the "verbatim copying" exclusion and avoids pretending to be official. Do not reproduce the Comprehensive Rules or Pokémon rulebook text. Short factual statements of game rules are not the same as copying text, but this is a legal judgement call to confirm.
- Do not use the Magic or Pokémon logos, the Wizards/Pokémon wordmarks as branding, or official tutorial video/music. Use text names only.
- Show the WotC disclaimer in the learn section footer and a Pokémon trademark/non-affiliation line (suggested wording; not found in an official policy): "Pokémon and Pokémon character names are trademarks of Nintendo. This site is not affiliated with or endorsed by The Pokémon Company International." Do not alter card images; keep artist/copyright line visible (full-card images satisfy this).
- Affiliate disclosure: any TCGplayer or similar buy-links near starter decks should carry a visible disclosure next to the links and a link to the existing `/affiliate-disclosure` page. This follows general FTC-style practice and is not sourced above; confirm with counsel.
- Hosting TCGdex images: TCGdex terms point to TPCi for image rights and give no explicit reuse license. Prefer hotlinking to their CDN (as the existing card features presumably do) over rehosting, and avoid committing card images to the repo.

### Gaps
- Official Pokémon / TPCi fan-content or website-use policy: pokemon.com/us/legal and terms pages returned a ~1 KB stub to my fetch; search did not surface the text. Needs manual check.
- Scryfall Terms of Service page was not read, only the API docs. WotC Terms of Use / Code of Conduct not read.
- No source found on affiliate-disclosure obligations specific to WotC or TPCi.
- Not legal advice.

## Which interactive or low-cost engagement features are worth it?

### Takeaway
Cheap, static-friendly features give the most value: glossary with keyword tooltips, a per-lesson "check yourself" quiz stored in localStorage, a printable cheat sheet via print CSS, and "try this in the builder" deep links. Skip server-side progress tracking and full interactive simulators at launch.

### Cited Findings
- Wizards links its keyword glossary prominently from the How to Play page and capitalises terms in the lesson text, showing glossary-linked terms are a standard first-party pattern. — [Wizards How to Play](https://magic.wizards.com/en/how-to-play)
- The official digital experiences (Arena tutorial, TCG Live six-battle tutorial) cover interactive practice, and the Arena tutorial is skippable with rewards kept. — [MTG Arena getting started](https://magic.wizards.com/en/mtgarena/getting-started); [Bulbapedia](https://bulbapedia.bulbagarden.net/wiki/Tutorial_(TCGL))
- Moxfield-style goldfish/playtest is how beginners test opening hands and curve, an engagement pattern already present in competitor deck tools. — [Mana Pool guide](https://manapool.com/library/strategy/2024/05/15/mtg-decks-for-new-players.html)

### Inferences
- Ranking by cost/benefit (my judgement): (1) glossary page plus inline `<abbr>`-style term links that open a keyboard-accessible popover; (2) quick-reference cheat sheet page per game with `@media print` styles; (3) 3 to 5 question quiz per lesson with answers and explanations, client-side only; (4) lesson progress via localStorage ("3 of 6 done") with no account; (5) "try it" links that load a starter deck into the builder; (6) later: opening-hand draw simulator (reuses builder data) to teach mulligans and land counts.
- Avoid features needing accounts or a database for v1; this also avoids any payment/registration gating concern from the WotC policy.
- Glossary definitions must be original wording, not copied from Wizards' keyword glossary or Pokémon's rulebook.

### Gaps
- No engagement metrics (completion, quiz uptake) from comparable sites were found.
- Untapped.gg and TCGplayer Learn feature sets were not inspected.
