import { isNull, lt, or } from "drizzle-orm";
import type {
  CustomerCreatedEvent, CustomerUpdatedEvent, SubscriptionCreatedEvent,
  SubscriptionUpdatedEvent, TransactionCompletedEvent,
} from "@paddle/paddle-node-sdk";
import { getDb } from "@/db";
import { paddleCustomers, paddleTransactions, subscriptions } from "@/db/schema";
import { catalogTier } from "./catalog";

export async function recordCustomer({ data, occurredAt }: CustomerCreatedEvent | CustomerUpdatedEvent) {
  const updatedAt = new Date(occurredAt);
  const values = { email: data.email, status: data.status, updatedAt };
  await getDb().insert(paddleCustomers).values({
    paddleCustomerId: data.id,
    createdAt: new Date(data.createdAt),
    ...values,
  }).onConflictDoUpdate({
    target: paddleCustomers.paddleCustomerId,
    set: values,
    setWhere: lt(paddleCustomers.updatedAt, updatedAt),
  });
}

export async function recordSubscription(data: SubscriptionCreatedEvent["data"] | SubscriptionUpdatedEvent["data"], occurredAt: string) {
  const recurring = data.items.filter((item) => item.recurring);
  const plan = recurring.find((item) => item.price && catalogTier(item.price.id)) ?? recurring[0];
  const interval = data.billingCycle?.interval;
  const renewsAt = data.nextBilledAt ?? data.currentBillingPeriod?.endsAt;
  const scheduledAt = data.scheduledChange?.effectiveAt;
  const updatedAt = new Date(occurredAt);
  const values = {
    paddleCustomerId: data.customerId,
    status: data.status,
    priceId: plan?.price?.id ?? null,
    productId: plan?.price?.productId ?? plan?.product?.id ?? null,
    interval: interval === "month" || interval === "year" ? interval : null,
    renewsAt: renewsAt ? new Date(renewsAt) : null,
    scheduledChangeAction: data.scheduledChange?.action ?? null,
    scheduledChangeAt: scheduledAt ? new Date(scheduledAt) : null,
    updatedAt,
  } satisfies Partial<typeof subscriptions.$inferInsert>;
  await getDb().insert(subscriptions).values({
    paddleSubscriptionId: data.id,
    ...values,
  }).onConflictDoUpdate({
    target: subscriptions.paddleSubscriptionId,
    set: values,
    setWhere: lt(subscriptions.updatedAt, updatedAt),
  });
}

export async function recordCompletedTransaction({ data, occurredAt }: TransactionCompletedEvent) {
  const completedAt = new Date(occurredAt);
  const values = {
    // Only a single plan item can match a checkout created by this app.
    completedPriceId: data.items.length === 1 && data.items[0].quantity === 1
      ? data.items[0].price?.id ?? null
      : null,
    paddleCustomerId: data.customerId,
    paddleSubscriptionId: data.subscriptionId,
    status: data.status,
    completedAt,
  };
  await getDb().insert(paddleTransactions).values({
    paddleTransactionId: data.id,
    ...values,
  }).onConflictDoUpdate({
    target: paddleTransactions.paddleTransactionId,
    set: values,
    setWhere: or(isNull(paddleTransactions.completedAt), lt(paddleTransactions.completedAt, completedAt)),
  });
}

export async function recordCheckout(paddleTransactionId: string, userId: string, expectedPriceId: string) {
  await getDb().insert(paddleTransactions).values({ paddleTransactionId, userId, expectedPriceId })
    .onConflictDoUpdate({
      target: paddleTransactions.paddleTransactionId,
      set: { userId, expectedPriceId },
      setWhere: isNull(paddleTransactions.userId),
    });
}
