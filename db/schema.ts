import { pgTable, text, timestamp, uuid, integer, jsonb } from "drizzle-orm/pg-core";

export const decks = pgTable("decks", {
  id: uuid("id").defaultRandom().primaryKey(),
  // Shared in the save-redirect URL (?edit=) — possession grants edit rights
  // until accounts exist. Share links omit it and stay read-only.
  editToken: uuid("edit_token").notNull().defaultRandom(),
  // Clerk user id of the owner; null = unclaimed URL deck
  ownerId: text("owner_id"),
  name: text("name").notNull(),
  game: text("game", { enum: ["mtg", "pokemon"] }).notNull(),
  format: text("format").notNull().default("standard"),
  cards: jsonb("cards").notNull().default([]),
  cardCount: integer("card_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
