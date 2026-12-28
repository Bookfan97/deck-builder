import { EventName, NodeRuntime, Webhooks, type EventEntity } from "@paddle/paddle-node-sdk";
import { recordCompletedTransaction, recordCustomer, recordSubscription } from "./paddle-mirror";

NodeRuntime.initialize();

export async function processPaddleEvent(event: EventEntity): Promise<"applied" | "ignored"> {
  switch (event.eventType) {
    case EventName.CustomerCreated:
    case EventName.CustomerUpdated:
      await recordCustomer(event);
      return "applied";
    case EventName.SubscriptionCreated:
    case EventName.SubscriptionUpdated:
    case EventName.SubscriptionCanceled:
    case EventName.SubscriptionActivated:
    case EventName.SubscriptionTrialing:
    case EventName.SubscriptionPaused:
    case EventName.SubscriptionResumed:
    case EventName.SubscriptionPastDue:
      await recordSubscription(event.data, event.occurredAt);
      return "applied";
    case EventName.TransactionCompleted:
      await recordCompletedTransaction(event);
      return "applied";
    default:
      return "ignored";
  }
}

export async function handlePaddleWebhook({
  body, signature, secret, apply = processPaddleEvent,
}: {
  body: string;
  signature: string | null;
  secret: string;
  apply?: typeof processPaddleEvent;
}) {
  if (!signature) {
    return { status: 400, body: { ok: false, error: "Missing signature" } };
  }

  let event: EventEntity;
  try {
    event = await new Webhooks().unmarshal(body, secret, signature);
  } catch {
    return { status: 400, body: { ok: false, error: "Invalid Paddle signature or payload" } };
  }

  try {
    return { status: 200, body: { ok: true, result: await apply(event) } };
  } catch (error) {
    console.error("Paddle webhook processing failed", {
      eventId: event.eventId,
      eventType: event.eventType,
      errorName: error instanceof Error ? error.name : "UnknownError",
    });
    return { status: 500, body: { ok: false, error: "Could not record event" } };
  }
}
