# MTG "Learn to play" research: rules, resources, licensing, formats (as of 2026-12-29)

Method note: I fetched pages from magic.wizards.com, company.wizards.com, scryfall.com and starcitygames.com. Fetches of the official Pioneer, Modern and Commander format pages timed out, so those formats rest on secondary sources. Statements marked "(background knowledge, not verified this session)" have no cited source and should be checked before shipping.

## (a) Core rules as a lesson sequence, shortest correct turn and combat, beginner confusions

### Takeaway
WotC's own beginner page teaches in this order: setup, casting spells, the five-phase turn, then combat. A site can build 7-8 lessons from that backbone and add keywords and stack/priority basics. The official page does not cover the stack or priority, so those lessons need the Comprehensive Rules or the quick-start material.

### Cited Findings
- Win condition and setup: each player shuffles, draws a 7-card hand from their library, and may take a mulligan. Players track life, and the player going first skips their first draw. You win by reducing the opponent's life to zero. — [WotC How to Play](https://magic.wizards.com/en/how-to-play)
- Official page section order: How to Read a Card, Card Types, Setting Up Your Play Area, Mulligans, Casting a Spell, Taking Your Turn, Combat, Keyword Abilities, Other Abilities, Counters, Tokens, Wrapping Up. — [WotC How to Play](https://magic.wizards.com/en/how-to-play)
- Casting: pay mana equal to the symbols in the top-right of the card. A generic cost is a number. Mana comes from tapping lands. Lands are not spells, and you may play one land per turn for free. — [WotC How to Play](https://magic.wizards.com/en/how-to-play)
- Permanents (creatures, artifacts, enchantments) stay on the battlefield. Instants and sorceries go to the graveyard after resolving. — [WotC How to Play](https://magic.wizards.com/en/how-to-play)
- Turn, five phases:
  - Beginning phase: untap, upkeep, draw.
  - First main phase: play a land and cast spells.
  - Combat phase.
  - Second main phase: same as the first; if you already played a land you cannot play another.
  - End step: damage is removed from creatures, end-of-turn effects resolve, and the turn passes.
  — [WotC How to Play](https://magic.wizards.com/en/how-to-play)
- Combat, three steps in fixed order:
  - Declare attackers: choose attackers and tap them.
  - Declare blockers: the defender may block with any number of untapped creatures.
  - Calculate damage: attackers and blockers damage each other, and unblocked creatures damage the player. Creatures with damage at or above their toughness die and go to the graveyard.
  — [WotC How to Play](https://magic.wizards.com/en/how-to-play)
- Keyword definitions from the official glossary, usable nearly verbatim for lessons:
  - Flying: can be blocked only by creatures with flying or reach. — [Glossary](https://magic.wizards.com/en/keyword-glossary)
  - Reach: can block a creature with flying, and can be blocked by any creature. — [Glossary](https://magic.wizards.com/en/keyword-glossary)
  - Trample: excess combat damage beyond lethal to blockers goes to the player. If the blocker is removed, all damage goes to the player. — [Glossary](https://magic.wizards.com/en/keyword-glossary)
  - Haste: not affected by summoning sickness, so it can attack at once. — [Glossary](https://magic.wizards.com/en/keyword-glossary)
  - First strike: deals combat damage in an extra earlier damage step. — [Glossary](https://magic.wizards.com/en/keyword-glossary)
  - Double strike: deals combat damage twice. — [Glossary](https://magic.wizards.com/en/keyword-glossary)
  - Deathtouch: any damage from it destroys a creature, with no effect on players or planeswalkers. — [Glossary](https://magic.wizards.com/en/keyword-glossary)
  - Lifelink: damage dealt by the creature simultaneously gains you that much life. — [Glossary](https://magic.wizards.com/en/keyword-glossary)
  - Vigilance: does not tap to attack. It does not let a tapped creature or one that entered this turn attack. — [Glossary](https://magic.wizards.com/en/keyword-glossary)
  - Flash: can be cast any time you could cast an instant. — [Glossary](https://magic.wizards.com/en/keyword-glossary)
  - Hexproof: a permanent or player cannot be targeted by opponents' spells or abilities. — [Glossary](https://magic.wizards.com/en/keyword-glossary)
  - Menace: cannot be blocked except by two or more creatures. — [Glossary](https://magic.wizards.com/en/keyword-glossary)
  - Defender: cannot attack. — [Glossary](https://magic.wizards.com/en/keyword-glossary)
- Foundations rules change: the Foundations release removed "damage assignment order" for multiple blockers. The attacker now assigns combat damage as it desires among the blockers during the combat damage step. Older guides may still describe the ordering. — [SCG Standard guide 2026](https://articles.starcitygames.com/magic-the-gathering/mtg-standard-rotation-guide-2026/) (secondary; the quote attributes the change to WotC)
- The Comprehensive Rules is the reference document, "NOT meant to be read beginning to end". The current file is dated 2026-11-06 (filename `MagicCompRules 20261106`): [PDF](https://media.wizards.com/2026/downloads/MagicCompRules%2020261106.pdf), [TXT](https://media.wizards.com/2026/downloads/MagicCompRules%2020261106.txt), [DOCX](https://media.wizards.com/2026/downloads/MagicCompRules%2020261106.docx). Landing page: [WotC Rules](https://magic.wizards.com/en/rules)

### Draft teaching outline (8 lessons; the bullets are my synthesis of the cited facts)
1. Goal and setup: 20 life is the usual starting total (background knowledge, not verified this session; the official page only says "reduce to zero"). 60-card deck (the Standard page says 60 minimum), 7-card hand, mulligan, who goes first and skips the first draw.
2. Reading a card: name, mana cost (top right), type line, text box, power/toughness on creatures. The official page has a "How to read a card" section.
3. Zones and card types: library, hand, battlefield, graveyard (exile is also a zone: background knowledge). Types: land, creature, instant, sorcery, artifact, enchantment, planeswalker (background knowledge for the complete list; the official page has a Card Types section).
4. Lands and mana: one land drop per turn, tap lands for colored mana, generic versus colored costs.
5. The turn: untap, upkeep, draw, main 1, combat, main 2, end. Sorcery-speed things (lands, creatures, sorceries) happen in a main phase.
6. Combat: declare attackers (tap), declare blockers, damage. Damage wears off at end of turn; toughness is the threshold for dying.
7. Spells and the stack (background knowledge, not verified this session): instants can be cast in response, the stack resolves last-in first-out, and priority passes between players. The official beginner page does not cover this.
8. Keywords cheat sheet: flying, reach, trample, haste, first strike, deathtouch, lifelink, vigilance, flash, hexproof, menace, with one-line definitions from the glossary.

### Inferences
- The official page is deliberately thin on interaction (stack, priority, triggered abilities). A beginner lesson should treat "instants can be cast in response" as an advanced note and link out to the Comprehensive Rules or Arena for depth.
- Common beginner mistakes to flag (background knowledge, consistent with the cited rules, not verified against a source this session):
  - Tapping creatures to attack and then forgetting they stay tapped until your next untap.
  - Trying to play a second land.
  - Summoning sickness: a creature cannot attack the turn it enters unless it has haste.
  - Thinking damage carries over between turns (it is removed at end of turn).
  - Confusing power and toughness.
  - Thinking vigilance allows attacking with a tapped creature.
  - Thinking lifelink or deathtouch affects only creature combat.
  - Misreading "destroy" versus "exile" or "sacrifice".
  - Casting sorcery-speed spells on the opponent's turn.
  - Thinking mana pools persist across phases (mana empties between steps and phases).
  - Having too few lands (a common deck-building guideline is roughly 24 of 60, background knowledge).

### Gaps
- No source fetched for stack and priority, the full card-type list, the starting life total, or mana-pool emptying. These need confirmation against the Comprehensive Rules text file above.
- The beginner-mistake list is not backed by a cited beginner guide.

## (b) Official and high-quality free learning resources

### Takeaway
The official hub is magic.wizards.com/en/how-to-play, which links to the keyword glossary, Foundations (the beginner product) and the MTG Arena tutorial. Arena is the free interactive path. I could not verify third-party YouTube channels or the PDF quick-start in this session.

### Cited Findings
- Official learn-to-play page (setup, casting, turn, combat in text and slides): [WotC How to Play](https://magic.wizards.com/en/how-to-play)
- Keyword glossary: [WotC Keyword Glossary](https://magic.wizards.com/keyword-glossary) (the page is also served at `/en/keyword-glossary`).
- Foundations is pitched as the product for first games: "covers Magic's greatest hits... the perfect way to get the essentials for your first games". Page: [Foundations](https://magic.wizards.com/products/foundations), linked from [How to Play](https://magic.wizards.com/en/how-to-play)
- MTG Arena is described as free, playable on any device, "starting with a helpful tutorial". Page: [Arena Getting Started](https://magic.wizards.com/mtgarena/getting-started), linked from [How to Play](https://magic.wizards.com/en/how-to-play)
- Rules documents (Comprehensive Rules in DOCX, PDF and TXT): [WotC Rules](https://magic.wizards.com/en/rules)

### Inferences
- A "Learn to play" page should link out to the WotC pages above and not copy their text.

### Gaps
- I did not verify a WotC quick-start rules PDF or a standalone rulebook PDF URL. The rules landing page may list them, but I only extracted the Comprehensive Rules links.
- I did not verify any YouTube channel. I have no source for channel recommendations and did not make any.
- I did not fetch the Arena tutorial itself, so I cannot describe its contents.

## (c) Fan Content Policy and image/symbol reuse

### Takeaway
The Fan Content Policy (last updated 2017-11-15) allows free fan sites but requires the entire fan content to be free to access. That conflicts with any paywall or required sign-up, and this project has a Paddle payment link (per repo context), so the licensing posture needs a decision. It also requires an "unofficial" disclaimer and bans use of Wizards logos and trademarks.

### Cited Findings
- Policy last updated November 15, 2017. — [Fan Content Policy](https://company.wizards.com/en/legal/fancontentpolicy)
- Rule 1, "F-R-E-E": you cannot require payments, surveys, downloads, subscriptions or email registration to access the Fan Content. You cannot sell or license it. It must be free for others, including Wizards, to view and use. Sponsorships, ad revenue and donations are allowed so long as they do not interfere with community access. — [Fan Content Policy](https://company.wizards.com/en/legal/fancontentpolicy)
- Rule 2, required disclaimer text: "[Title of your Fan Content] is unofficial Fan Content permitted under the Fan Content Policy. Not approved/endorsed by Wizards. Portions of the materials used are property of Wizards of the Coast. ©Wizards of the Coast LLC." — [Fan Content Policy](https://company.wizards.com/en/legal/fancontentpolicy)
- Rule 4: do not use Wizards' logos and trademarks, do not remove existing legal notices, and do not use Wizards IP in other games. Wizards video and music may not be used (embedding authorized third-party video such as YouTube is fine). — [Fan Content Policy](https://company.wizards.com/en/legal/fancontentpolicy)
- The FAQ says a fan page about the games using Wizards' art is allowed if the policy is followed. Art that already contains logos or trademarks should not be altered. Fan Content does not include verbatim copying and reposting of Wizards IP (counterfeits or proxies are the stated example). You cannot sell Fan Content. Wizards can require takedown at any time. — [Fan Content Policy](https://company.wizards.com/en/legal/fancontentpolicy)
- The policy says Fan Content cannot incorporate Wizards "game mechanics" without written permission, except D&D under the OGL. This is potentially relevant to rules explanations, although WotC itself publishes rules text freely. — [Fan Content Policy](https://company.wizards.com/en/legal/fancontentpolicy)
- Scryfall image rules (API terms), as retrieved: do not crop or clip the copyright or artist name. Do not distort, blur, recolor or watermark card images. Do not imply someone other than Wizards created the card. When using `art_crop`, show artist and copyright elsewhere in the same interface or show the full card image. — [Scryfall Images](https://scryfall.com/docs/api/images)
- Scryfall serves symbol SVGs through the `/symbology` endpoint (`GET https://api.scryfall.com/symbology`). — [Scryfall Card Symbols](https://scryfall.com/docs/api/card-symbols)

### Inferences
- The F-R-E-E rule means a "Learn to play" section should be free, ungated and not behind a subscription or sign-up, which is separate from whether the deck builder as a whole is paid. Whether a paid site can rely on the Fan Content Policy at all is a legal question I cannot resolve; it should go to the project owner or counsel.
- Mana symbols: the trademark table in the FAQ rendered empty in my fetch, so I could not confirm whether mana symbols are listed. Treat symbols as Wizards IP and use Scryfall's symbology (or the project's existing approach) with the unofficial disclaimer.
- Paraphrased rules text appears safer than copying the Wizards beginner page verbatim.

### Gaps
- The Scryfall page I fetched did not clearly state symbol-specific licensing terms. I did not fetch the main Scryfall API terms page.
- The FAQ trademark list was blank in the fetched markdown, so I have no confirmed list of Wizards trademarks.
- The current Fan Content Policy might have been superseded in 2026. The fetched page says 2017, and I found no newer version.

## (d) Formats: Standard, Pioneer, Modern and what newcomers meet

### Takeaway
Standard rotates once a year, and the next rotation is imminent: it happens after the first premier set Prerelease of 2027 (Prerelease January 29, 2027, with the Arena change on February 2, 2027, per secondary sources). Pioneer and Modern do not rotate. Commander and Limited (draft) are the usual beginner entry points, though I could not verify that from an official source.

### Cited Findings
- Standard: two players, 60-card minimum main deck, up to 15-card sideboard, best-of-one or best-of-three, about 20 minutes per game. Once per year, after the first premier set Prerelease of the year, the six oldest sets rotate out. — [WotC Standard](https://magic.wizards.com/en/formats/standard)
- WotC's Standard page lists these as legal: Star Trek, Reality Fracture, The Hobbit, Marvel Super Heroes, Secrets of Strixhaven, Teenage Mutant Ninja Turtles, Lorwyn Eclipsed, Avatar: The Last Airbender, Through the Omenpaths (digital only), Marvel's Spider-Man, Edge of Eternities, FINAL FANTASY, Tarkir: Dragonstorm, Aetherdrift, Foundations, Duskmourn, Bloomburrow, Outlaws of Thunder Junction (including The Big Score), Murders at Karlov Manor and further sets truncated in my retrieval. — [WotC Standard](https://magic.wizards.com/en/formats/standard)
- Next rotation, per Star City Games (published 2026-11-19): January 29, 2027 removes six sets before the Nauctis: The Sunken Realm release on February 5, 2027. The six are Wilds of Eldraine, The Lost Caverns of Ixalan, Murders at Karlov Manor, Outlaws of Thunder Junction, Bloomburrow and Duskmourn. — [SCG Standard guide 2026](https://articles.starcitygames.com/magic-the-gathering/mtg-standard-rotation-guide-2026/)
- Change since 2025: Wizards moved rotation to once per year after the first premier set Prerelease, so there was no rotation in 2026 apart from the July 25, 2025 rotation (The Brothers' War left Standard on that date). — [SCG Standard guide 2026](https://articles.starcitygames.com/magic-the-gathering/mtg-standard-rotation-guide-2026/)
- Foundations "will be Standard legal through at least 2029." — [SCG Standard guide 2026](https://articles.starcitygames.com/magic-the-gathering/mtg-standard-rotation-guide-2026/) (quoted from WotC by SCG)
- Any tournament-legal printing of a card from a Standard-legal set is legal in Standard. — [SCG Standard guide 2026](https://articles.starcitygames.com/magic-the-gathering/mtg-standard-rotation-guide-2026/)
- Pioneer, Modern and Commander are non-rotating formats. — [SCG Standard guide 2026](https://articles.starcitygames.com/magic-the-gathering/mtg-standard-rotation-guide-2026/)
- Pioneer: all regular core sets and expansions since Return to Ravnica, plus Welcome Deck 2016 and 2017 exclusives. It sits between Standard and Modern in power, and its banned list is longer than Standard's. — [mtg.wiki Pioneer](https://mtg.wiki/page/Pioneer); official page [WotC Pioneer](https://magic.wizards.com/en/formats/pioneer) was not retrievable here
- Modern: Eighth Edition forward plus specific exceptions. — [mtg.wiki Modern](https://mtg.wiki/page/Modern), [Draftsim Modern](https://draftsim.com/mtg-modern/); official page [WotC Modern](https://magic.wizards.com/en/formats/modern) was not retrievable here. Sources differ slightly on the start point (Eighth Edition versus Mirrodin).
- Standard discrepancy: one search summary said Standard has 20 sets and Draftsim says 18. This is an aggregator comparison, unverified. — [SCG](https://articles.starcitygames.com/magic-the-gathering/mtg-standard-rotation-guide-2026/) versus [Draftsim rotation](https://draftsim.com/mtg-standard-rotation/)

### One-line format descriptions (my wording; background knowledge, not verified this session unless cited above)
- Standard: rotating, newest sets only; the best place to follow "what's in the current packs", and Foundations makes it beginner-friendly.
- Pioneer: non-rotating, Return to Ravnica (2012) forward; more powerful than Standard, with a bigger card pool to learn.
- Modern: non-rotating, Eighth Edition forward; the most powerful of the three and the costliest to build.
- Commander: 100-card singleton multiplayer with a legendary commander and 40 life (background knowledge, not verified).
- Limited/draft: build a deck from opened packs; a common beginner-friendly format with no deck-construction cost (background knowledge, not verified).
- For newcomers: Standard (or a Foundations-based deck) is the natural fit for a deck-builder that validates Standard, Pioneer and Modern, with Pioneer and Modern flagged as "bigger card pool, harder to learn".

### Inferences
- The site needs Standard legality data refreshed at rotation (January 29, 2027 / February 2, 2027 on Arena). Hard-coded legal-set lists will go stale, so prefer data-driven legality (for example Scryfall legalities).
- Copy that says "Standard has N sets" will go stale at rotation (the post-rotation count is stated by one source as fifteen, which I did not verify).

### Gaps
- I did not retrieve the official Pioneer, Modern or Commander pages (timeouts), so banned lists and sets are not confirmed from Wizards.
- I could not confirm the full current Standard set list beyond the truncated WotC list and the SCG excerpts.
- I did not verify deck-size rules for Pioneer and Modern (60-card minimum, 15-card sideboard is conventional but unverified).
- Whether the Foundations rules change (damage assignment order removal) is reflected in the November 2026 Comprehensive Rules was not checked.
