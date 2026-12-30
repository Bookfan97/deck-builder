import type { LearnGameContent } from "./types";

export const mtgLearn: LearnGameContent = {
  game: "mtg",
  name: "Magic: The Gathering",
  tagline: "Two players, one goal: bring your opponent's life total to zero.",
  lastReviewed: "2026-12-29",
  starterSlugs: ["boros-tokens", "mono-green-landfall"],
  officialLinks: [
    { label: "Wizards: How to play Magic", href: "https://magic.wizards.com/en/how-to-play" },
    { label: "Free MTG Arena tutorial", href: "https://magic.wizards.com/en/mtg-arena" },
  ],
  glossary: [
    { term: "Battlefield", meaning: "The shared area where permanents such as lands and creatures are in play." },
    { term: "Deathtouch", meaning: "Any damage this creature deals to another creature is enough to destroy it." },
    { term: "First strike", meaning: "Deals combat damage before creatures without it." },
    { term: "Flying", meaning: "Can be blocked only by creatures with flying or reach." },
    { term: "Graveyard", meaning: "Your face-up pile of used spells and destroyed permanents." },
    { term: "Haste", meaning: "Can attack and use tap abilities the turn it enters." },
    { term: "Lifelink", meaning: "Damage dealt by this creature also gains you that much life." },
    { term: "Mana", meaning: "The resource, produced by lands, that pays for spells." },
    { term: "Power and toughness", meaning: "The two numbers on a creature: damage it deals and damage it can take." },
    { term: "Tap", meaning: "Turn a card sideways to use it; it untaps at the start of your turn." },
    { term: "Trample", meaning: "Damage beyond what a blocker needs to be destroyed goes to the player." },
    { term: "Vigilance", meaning: "Attacking does not cause this creature to tap." },
  ],
  lessons: [
    {
      slug: "goal-and-setup",
      title: "The goal and setting up",
      summary: "Know how a game is won and what you need on the table.",
      sections: [
        {
          heading: "How you win",
          body: [
            "Each player starts at 20 life. You win by reducing your opponent to 0 life, usually by attacking with creatures. You also win if your opponent has to draw from an empty library.",
          ],
        },
        {
          heading: "What you need",
          body: ["A deck, 7 cards in your opening hand, and a place for each zone of the game."],
          bullets: [
            "Library: your face-down deck.",
            "Hand: cards only you can see.",
            "Battlefield: cards in play, shared by both players.",
            "Graveyard: where used and destroyed cards go, face up.",
            "Exile: cards removed from the game.",
          ],
        },
      ],
      watchOut: ["Constructed decks usually have at least 60 cards. Check the deck builder's legality chip before you play."],
      quiz: { question: "How much life does each player start with?", options: ["10", "20", "30"], answer: 1, explanation: "Each player starts at 20 life and loses when it reaches 0." },
    },
    {
      slug: "lands-and-mana",
      title: "Lands and mana",
      summary: "Understand how you pay for spells.",
      sections: [
        {
          heading: "Mana",
          body: [
            "Lands produce mana, the resource that pays for spells. You may play one land from your hand each turn. Tap a land (turn it sideways) to add its mana, and it untaps at the start of your next turn.",
            "There are five colors of mana plus colorless. A card's cost shows how much of each you need.",
          ],
        },
      ],
      watchOut: ["Only one land per turn, and only on your own turn."],
      quiz: { question: "How many lands may you normally play in a turn?", options: ["One", "Two", "As many as you have"], answer: 0, explanation: "You get one land drop per turn, on your own turn." },
    },
    {
      slug: "turn-structure",
      title: "The turn",
      summary: "Walk through the phases of a turn in order.",
      sections: [
        {
          heading: "Phases in order",
          body: ["Every turn follows the same sequence."],
          bullets: [
            "Beginning: untap your permanents, then draw a card.",
            "Main phase 1: play a land and cast spells.",
            "Combat: attack with creatures.",
            "Main phase 2: play a land or cast spells you held back.",
            "End: discard down to seven cards if needed.",
          ],
        },
      ],
      watchOut: ["The player who goes first skips their first draw."],
      quiz: { question: "When do you draw your card?", options: ["Beginning of the turn", "After combat", "End of the turn"], answer: 0, explanation: "You untap, then draw, in the beginning phase." },
    },
    {
      slug: "card-types",
      title: "Card types",
      summary: "Tell creatures, spells and permanents apart.",
      sections: [
        {
          heading: "The main types",
          body: ["Most cards you will see fall into a handful of types."],
          bullets: [
            "Creature: stays on the battlefield and can attack and block.",
            "Instant and sorcery: do their effect once, then go to the graveyard. Instants can be cast at almost any time; sorceries only on your main phase.",
            "Enchantment and artifact: stay in play and give ongoing effects.",
            "Planeswalker: a powerful permanent you activate once per turn.",
            "Land: produces mana and is not cast.",
          ],
        },
      ],
      quiz: { question: "Which card type can be cast on your opponent's turn?", options: ["Sorcery", "Instant", "Land"], answer: 1, explanation: "Instants can be cast almost any time; sorceries only on your main phase." },
    },
    {
      slug: "combat",
      title: "Combat",
      summary: "Attack, block and deal damage correctly.",
      sections: [
        {
          heading: "Three steps",
          body: [
            "Declare attackers: tap the creatures you want to attack with. Creatures that came into play this turn cannot attack.",
            "Declare blockers: your opponent chooses which of their untapped creatures block which attackers.",
            "Damage: creatures deal damage equal to their power to each other, or to the player if unblocked. A creature dies when damage equals or exceeds its toughness.",
          ],
        },
      ],
      watchOut: ["Damage wears off at end of turn; it does not accumulate across turns."],
      quiz: { question: "A creature that just entered the battlefield this turn can attack.", options: ["Always", "Never, unless it has haste", "Only if it has flying"], answer: 1, explanation: "Without haste, a creature must wait until your next turn to attack." },
    },
    {
      slug: "keywords",
      title: "Common keywords",
      summary: "Decode the abilities you will see most often.",
      sections: [
        {
          heading: "Keywords",
          body: ["Keywords are shorthand for longer rules. Hover or read the reminder text on the card."],
          bullets: [
            "Flying: can only be blocked by creatures with flying or reach.",
            "Haste: can attack the turn it arrives.",
            "Trample: excess combat damage goes to the player.",
            "First strike: deals combat damage before other creatures.",
            "Deathtouch: any damage it deals is lethal.",
            "Lifelink: damage it deals also gains you that much life.",
            "Vigilance: attacking does not tap it.",
          ],
        },
      ],
      quiz: { question: "What does flying mean for blocking?", options: ["Only fliers and reach creatures can block it", "It cannot be blocked at all", "It can block anything"], answer: 0, explanation: "Flying creatures can be blocked only by creatures with flying or reach." },
    },
    {
      slug: "formats",
      title: "Formats for newcomers",
      summary: "Pick a format and build a legal deck.",
      sections: [
        {
          heading: "Where to start",
          body: [
            "Standard uses the newest sets and rotates once a year; it is what this site's beginner decks target. Pioneer and Modern allow older cards and do not rotate. Check each deck's legality chip in the builder, because the legal set changes when Standard rotates.",
          ],
        },
      ],
      quiz: { question: "Which format rotates older sets out each year?", options: ["Standard", "Modern", "Pioneer"], answer: 0, explanation: "Standard rotates yearly; Pioneer and Modern do not." },
    },
  ],
};
