# Deck Builder

The deck-builder product context: building, validating, and sharing Magic: The Gathering and Pokémon decks, and how the product sustains itself.

## Language

**Deck**:
A user's saved collection of card entries with counts, belonging to one game and format.
_Avoid_: list, build

**Free-tier guarantee**:
The hard rule that deck building, card search, validation, analysis, and deck sharing are permanently free and never paywalled.
_Avoid_: free plan (implies a paid plan replaces it)

**Pro**:
The paid subscription tier; it holds conveniences beyond the free-tier guarantee, never core deck building itself.
_Avoid_: premium, premium tier, paid tier

**Primary model**:
The revenue line the monetization strategy treats as its center of gravity; currently Pro subscriptions, with affiliate links secondary and ads a traffic-gated fallback.
_Avoid_: main monetization

**Affiliate CTA**:
A "buy this card" link to an official partner program that earns a commission, shown alongside card data without gating any feature.
_Avoid_: referral link, shop link

**Registered user**:
A visitor who has created an account; the metric that drives subscription revenue projections, not pageviews.
_Avoid_: member

**Community deck**:
A published, owner controlled deck that appears in the public `/decks/community` directory; distinct from a curated gallery deck, which is static repo content. Owner can unpublish at any time.
_Avoid_: user submission, post

**Published**:
The state of a community deck that is visible in the directory; only validation-passing decks can reach it, and only the owner (edit-link holder) can change it.
_Avoid_: public (too broad: every deck's share link is also public)
