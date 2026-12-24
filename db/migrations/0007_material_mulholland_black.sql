CREATE TABLE "collection_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" text NOT NULL,
	"name" text NOT NULL,
	"set_code" text DEFAULT '' NOT NULL,
	"collector_number" text DEFAULT '' NOT NULL,
	"quantity" integer DEFAULT 1 NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "collection_items_owner_idx" ON "collection_items" USING btree ("owner_id");--> statement-breakpoint
CREATE UNIQUE INDEX "collection_items_owner_card_idx" ON "collection_items" USING btree ("owner_id","name","set_code","collector_number");