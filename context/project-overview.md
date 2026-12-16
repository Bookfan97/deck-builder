# Project Overview

## About the Project

A deck builder for trading cards — think PCPartPicker, but for TCG decks. Users search a card catalog, build decks, and get compatibility/validation feedback so the deck is legal and consistent. Launch supports **Magic: The Gathering** and **Pokémon**.

---

## The Problem It Solves

Building a legal, consistent TCG deck by hand is error-prone: deck size limits, copies-per-card rules, format legality, and mana/energy balance are easy to get wrong, and finding cards that synergize with a deck requires deep set knowledge. This site centralizes card search, deck construction, and rule checking in one place.

---

## Target User

TCG players (MTG and Pokémon) who build or tune decks — from casual players checking deck legality to competitive players optimizing card choices.

---

## Pages / Screens

- `/` — home / landing
- `/cards` — card catalog search & browse
- `/cards/[id]` — card detail
- `/decks/new` — deck builder (search + add to deck)
- `/decks/[id]` — saved/shared deck view with analysis
- Deck analysis panel: legality checks, curve/balance, combo suggestions

---

## Key Features

- Card search across MTG and Pokémon catalogs (external APIs)
- Deck builder: fast search, add/remove cards, deck list management
- Standard-format deck validation (deck size, copies per card, format legality)
- Deck analysis: card type balance, mana/energy curve
- Combo suggestions: surface cards that synergize with the current deck
- Shareable decks (URL-based at launch; accounts later)
- Dark mode, mobile-friendly UI
