import {
  pgTable,
  text,
  timestamp,
  uuid,
  integer,
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const decks = pgTable("decks", {
  id: uuid("id").defaultRandom().primaryKey(),
  // Shared in the save-redirect URL (?edit=) — possession grants edit rights
  // until accounts exist. Share links omit it and stay read-only.
  editToken: uuid("edit_token").notNull().defaultRandom(),
  // Clerk user id of the owner; null = unclaimed URL deck
  ownerId: text("owner_id"),
  // Community publishing (ADR 0002): null = unpublished, set = published at
  // that time; the directory queries published rows newest first.
  publishedAt: timestamp("published_at"),
  name: text("name").notNull(),
  game: text("game", { enum: ["mtg", "pokemon"] }).notNull(),
  format: text("format").notNull().default("standard"),
  cards: jsonb("cards").notNull().default([]),
  cardCount: integer("card_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Partial index backing the community directory query (ADR 0002):
// newest published first, only published rows.
export const decksPublishedIdx = index("decks_published_idx")
  .on(sql`published_at`)
  .where(sql`published_at is not null`);
