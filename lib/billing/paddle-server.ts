import { Environment, Paddle } from "@paddle/paddle-node-sdk";
import { recordCheckout } from "./paddle-mirror";

export function sandboxPaddle(): Paddle {
  const apiKey = process.env.PADDLE_API_KEY;
  if (process.env.NEXT_PUBLIC_PADDLE_ENV !== "sandbox" || !apiKey?.startsWith("pdl_sdbx_")) {
    throw new Error("An explicit Paddle sandbox environment and sandbox API key are required.");
  }
  return new Paddle(apiKey, { environment: Environment.sandbox });
}

export async function createTrackedCheckout(paddle: Paddle, priceId: string, userId: string) {
  const transaction = await paddle.transactions.create({ items: [{ priceId, quantity: 1 }] });
  await recordCheckout(transaction.id, userId, priceId);
  return transaction;
}
