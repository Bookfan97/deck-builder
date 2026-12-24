import {
  pgTable,
  text,
  timestamp,
  uuid,
  integer,
  jsonb,
  index,
  uniqueIndex,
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

// Pro entitlement (ADR 0004): one row per user, written only by the Paddle
// webhook (webhook-as-truth). userId is the PK — an event can never create a
// second entitlement for one account, and updates keep the row's userId
// immutable. paddleSubscriptionId is unique so webhook events resolve to a
// row. status stays plain text: Paddle may add statuses without a migration.
export const subscriptions = pgTable("subscriptions", {
  userId: text("user_id").primaryKey(),
  paddleCustomerId: text("paddle_customer_id").notNull(),
  paddleSubscriptionId: text("paddle_subscription_id").notNull().unique(),
  status: text("status").notNull(),
  interval: text("interval", { enum: ["month", "year"] }),
  renewsAt: timestamp("renews_at"),
  updatedAt: timestamp("updated_at").notNull(),
});

// Card collection (NDA-319, strategy §4 "born inside Pro"): one row per
// owner + card printing; `quantity` is the owned count. set_code and
// collector_number are '' rather than NULL so the merge key is a plain
// unique index — Postgres treats NULLs as distinct and would allow dupes.
export const collectionItems = pgTable(
  "collection_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    ownerId: text("owner_id").notNull(),
    name: text("name").notNull(),
    setCode: text("set_code").notNull().default(""),
    collectorNumber: text("collector_number").notNull().default(""),
    quantity: integer("quantity").notNull().default(1),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    index("collection_items_owner_idx").on(t.ownerId),
    uniqueIndex("collection_items_owner_card_idx").on(
      t.ownerId,
      t.name,
      t.setCode,
      t.collectorNumber,
    ),
  ],
);

// Pro deck history (ADR 0005): the previous contents of an account-owned deck,
// stored in the same transaction as each edit. Capped per deck by the update
// path; cascades away with the deck. `game` is not copied — it never changes.
export const deckVersions = pgTable(
  "deck_versions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    deckId: uuid("deck_id")
      .notNull()
      .references(() => decks.id, { onDelete: "cascade" }),
    ownerId: text("owner_id").notNull(),
    name: text("name").notNull(),
    format: text("format").notNull(),
    cards: jsonb("cards").notNull(),
    cardCount: integer("card_count").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("deck_versions_deck_idx").on(t.deckId, t.createdAt.desc())],
);
