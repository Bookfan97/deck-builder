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
// Paddle deliveries are independent. IDs join the mirrors even when the
// subscription or transaction arrives before its customer event.
export const paddleCustomers = pgTable("paddle_customers", {
  paddleCustomerId: text("paddle_customer_id").primaryKey(),
  email: text("email").notNull(),
  status: text("status").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
});

export const subscriptions = pgTable("subscriptions", {
  // Preserves ownership of subscriptions recorded before transaction tracking.
  userId: text("user_id"),
  paddleCustomerId: text("paddle_customer_id").notNull(),
  paddleSubscriptionId: text("paddle_subscription_id").primaryKey(),
  status: text("status").notNull(),
  interval: text("interval", { enum: ["month", "year"] }),
  priceId: text("price_id"),
  productId: text("product_id"),
  scheduledChangeAction: text("scheduled_change_action"),
  scheduledChangeAt: timestamp("scheduled_change_at", { withTimezone: true }),
  renewsAt: timestamp("renews_at"),
  updatedAt: timestamp("updated_at").notNull(),
}, (table) => [index("subscriptions_user_idx").on(table.userId)]);

export const paddleTransactions = pgTable("paddle_transactions", {
  paddleTransactionId: text("paddle_transaction_id").primaryKey(),
  userId: text("user_id"),
  expectedPriceId: text("expected_price_id"),
  completedPriceId: text("completed_price_id"),
  paddleCustomerId: text("paddle_customer_id"),
  paddleSubscriptionId: text("paddle_subscription_id"),
  status: text("status"),
  completedAt: timestamp("completed_at", { withTimezone: true }),
}, (table) => [index("paddle_transactions_owner_idx").on(table.userId, table.paddleSubscriptionId)]);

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
