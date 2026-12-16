import { pgTable, text, timestamp, uuid, integer, jsonb } from "drizzle-orm/pg-core";

export const decks = pgTable("decks", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  game: text("game", { enum: ["mtg", "pokemon"] }).notNull(),
  format: text("format").notNull().default("standard"),
  cards: jsonb("cards").notNull().default([]),
  cardCount: integer("card_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
