CREATE TABLE "subscriptions" (
	"user_id" text PRIMARY KEY NOT NULL,
	"paddle_customer_id" text NOT NULL,
	"paddle_subscription_id" text NOT NULL,
	"status" text NOT NULL,
	"interval" text,
	"renews_at" timestamp,
	"updated_at" timestamp NOT NULL,
	CONSTRAINT "subscriptions_paddle_subscription_id_unique" UNIQUE("paddle_subscription_id")
);
