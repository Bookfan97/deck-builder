import type { LearnGameContent } from "./types";

export const pokemonLearn: LearnGameContent = {
  game: "pokemon",
  name: "Pokémon TCG",
  tagline: "Knock out your opponent's Pokémon to take all six Prize cards.",
  lastReviewed: "2026-12-29",
  starterSlugs: ["festival-lead", "basic-box"],
  officialLinks: [
    { label: "Pokémon: Learn to play", href: "https://www.pokemon.com/us/pokemon-tcg/how-to-play" },
    { label: "Pokémon TCG Live (free tutorial)", href: "https://tcg.pokemon.com/en-us/tcg-live/" },
  ],
  glossary: [
    { term: "Active Pokémon", meaning: "The one Pokémon in the front spot that attacks and takes attacks." },
    { term: "Bench", meaning: "Up to five Pokémon waiting behind your Active Pokémon." },
    { term: "Evolve", meaning: "Play a Stage 1 or Stage 2 card on the matching lower-stage Pokémon." },
    { term: "Knock Out", meaning: "A Pokémon with damage at or above its HP; its owner's opponent takes a Prize card." },
    { term: "Prize cards", meaning: "Six face-down cards set aside at setup; take them to win." },
    { term: "Regulation mark", meaning: "The letter printed on a card that decides whether it is legal in Standard." },
    { term: "Retreat", meaning: "Pay the retreat cost to swap your Active Pokémon with a Benched one." },
    { term: "Special Condition", meaning: "Asleep, Burned, Confused, Paralyzed or Poisoned, affecting the Active Pokémon." },
    { term: "Supporter", meaning: "A powerful Trainer card; you may play only one per turn." },
    { term: "Weakness", meaning: "A type that makes the Pokémon take extra damage, usually doubled." },
  ],
  lessons: [
    {
      slug: "goal-and-setup",
      title: "The goal and setting up",
      summary: "Know how you win and how a game starts.",
      sections: [
        {
          heading: "How you win",
          body: [
            "Take your last Prize card, knock out your opponent's last Pokémon in play, or make them unable to draw at the start of their turn.",
          ],
        },
        {
          heading: "Setup",
          body: ["Shuffle your 60-card deck and draw 7 cards."],
          bullets: [
            "Put one Basic Pokémon face down as your Active Pokémon.",
            "Put up to five more Basics on your Bench.",
            "Set aside six Prize cards.",
            "No Basic Pokémon in your hand? Reshuffle and draw again (a mulligan).",
          ],
        },
      ],
      quiz: { question: "How many Prize cards do you set aside at the start?", options: ["Three", "Six", "Ten"], answer: 1, explanation: "You set aside six Prize cards and take one each time you Knock Out a Pokémon (more for bigger ones)." },
    },
    {
      slug: "card-types",
      title: "Card types",
      summary: "Tell Pokémon, Trainers and Energy apart.",
      sections: [
        {
          heading: "Three kinds",
          body: ["Every card in your deck is a Pokémon, a Trainer or an Energy."],
          bullets: [
            "Pokémon: Basic, Stage 1 and Stage 2. Higher stages evolve from lower ones.",
            "Trainer: Items, Supporters, Pokémon Tools and Stadiums.",
            "Energy: pays the cost of attacks.",
          ],
        },
      ],
      quiz: { question: "Which of these is NOT one of the three card kinds?", options: ["Pokémon", "Trainer", "Stadium deck"], answer: 2, explanation: "Cards are Pokémon, Trainer or Energy. Stadium is a kind of Trainer." },
    },
    {
      slug: "turn-structure",
      title: "The turn",
      summary: "Know what you may do each turn.",
      sections: [
        {
          heading: "In order",
          body: ["Draw a card, then take any of these actions, then attack."],
          bullets: [
            "Bench any number of Basic Pokémon.",
            "Evolve Pokémon (not on a Pokémon's first turn in play, and not on either player's first turn).",
            "Attach one Energy card from your hand.",
            "Play any number of Items, but only one Supporter and one Stadium.",
            "Retreat your Active Pokémon once by paying its retreat cost.",
          ],
        },
      ],
      watchOut: ["Attacking ends your turn. The player who goes first cannot attack or play a Supporter on that first turn."],
      quiz: { question: "How many Energy cards can you attach from your hand each turn?", options: ["One", "Two", "Unlimited"], answer: 0, explanation: "You may attach one Energy card from your hand per turn." },
    },
    {
      slug: "attacking",
      title: "Attacking and Knock Outs",
      summary: "Work out damage, Weakness and Prize cards.",
      sections: [
        {
          heading: "Damage",
          body: [
            "Pay the attack's Energy cost, name the attack, and put damage counters on the defender. A Pokémon is Knocked Out when its damage equals or exceeds its HP.",
            "Weakness usually doubles damage from the matching type. Resistance subtracts damage.",
            "When you Knock Out a Pokémon, take a Prize card. Bigger Pokémon (such as ex) give up more Prizes.",
          ],
        },
      ],
      watchOut: ["After a Knock Out, the owner promotes a Benched Pokémon to Active; with none left, they lose."],
      quiz: { question: "What happens when a Pokémon's damage equals or exceeds its HP?", options: ["It is Knocked Out", "It is Confused", "Nothing yet"], answer: 0, explanation: "It is Knocked Out and its owner's opponent takes a Prize card." },
    },
    {
      slug: "special-conditions",
      title: "Special Conditions",
      summary: "Handle Asleep, Burned, Confused, Paralyzed and Poisoned.",
      sections: [
        {
          heading: "Quick guide",
          body: ["Special Conditions affect only the Active Pokémon and clear when it moves to the Bench."],
          bullets: [
            "Asleep: cannot attack or retreat; flip at checkup to wake.",
            "Burned: damage at checkup; flip to heal.",
            "Confused: flip to attack; tails means damage to itself.",
            "Paralyzed: cannot attack or retreat until your next turn ends.",
            "Poisoned: damage at every checkup.",
          ],
        },
      ],
      quiz: { question: "When do Special Conditions end?", options: ["Never", "When the Pokémon moves to the Bench", "After one turn always"], answer: 1, explanation: "Moving to the Bench clears Special Conditions." },
    },
    {
      slug: "building-a-deck",
      title: "Building your first deck",
      summary: "Meet the deck rules the builder checks for you.",
      sections: [
        {
          heading: "The rules",
          body: [
            "Decks have exactly 60 cards, at least one Basic Pokémon, and no more than four cards with the same name (Basic Energy excepted). Only one ACE SPEC card and one Radiant Pokémon are allowed.",
            "Standard rotates by regulation mark, printed at the bottom of each card. The last rotation was April 10, 2026; the builder shows legality for the current mark set.",
          ],
        },
      ],
      quiz: { question: "What is the deck size?", options: ["40 cards", "60 cards", "Any size"], answer: 1, explanation: "Standard decks are exactly 60 cards." },
    },
  ],
};
