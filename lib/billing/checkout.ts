// Checkout core (ADR 0004 AC-4/AC-5). Config, validation and the
// sign-in/attribution rules are pure or take their side effects as arguments,
// so tests need neither Paddle nor Clerk. app/pro/actions.ts is the thin wiring.
import { Environment, Paddle } from "@paddle/paddle-node-sdk";
import { createTrackedCheckout } from "./paddle-server";

export type BillingInterval = "month" | "year";

export interface BillingConfig {
  apiKey: string;
  /** Public Paddle.js client token — safe to hand to the browser. */
  clientToken: string;
  environment: "sandbox" | "production";
  prices: Record<BillingInterval, string>;
}

type Env = Record<string, string | undefined>;

/**
 * The live site must never sell through Paddle's sandbox: a test card would
 * buy real paid access. Local dev, CI and previews keep the sandbox.
 */
export function billingHidden(env: Env = process.env): boolean {
  return env.VERCEL_ENV === "production" && env.NEXT_PUBLIC_PADDLE_ENV !== "production";
}

/**
 * The billing surface is on only when every piece exists (AC-4): without all
 * of it the /pro page renders no checkout affordance and the action refuses.
 * Sandbox is the default so a half-configured prod can never charge by accident.
 */
export function billingConfig(env: Env = process.env): BillingConfig | null {
  if (billingHidden(env)) return null;
  const apiKey = env.PADDLE_API_KEY;
  const clientToken = env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN;
  const month = env.PADDLE_PRICE_MONTHLY;
  const year = env.PADDLE_PRICE_ANNUAL;
  if (!apiKey || !clientToken || !month || !year) return null;
  return {
    apiKey,
    clientToken,
    environment: env.NEXT_PUBLIC_PADDLE_ENV === "production" ? "production" : "sandbox",
    prices: { month, year },
  };
}

/** Webhook signing secret; absent → the webhook endpoint is dormant. */
export function webhookSecret(env: Env = process.env): string | null {
  return env.PADDLE_WEBHOOK_SECRET || null;
}

export function parseInterval(value: unknown): BillingInterval | null {
  return value === "month" || value === "year" ? value : null;
}

export type CheckoutResult =
  | { transactionId: string }
  | { error: "signin" | "unavailable" | "invalid" | "already_pro" | "failed" };

export interface CreateTransactionInput {
  priceId: string;
  /** Becomes custom_data.user_id — the webhook's only attribution channel. */
  userId: string;
}

/**
 * Create the Paddle transaction for a signed-in user. `userId` comes only from
 * the authenticated session (never from client input) and is written into
 * custom_data server-side; the webhook trusts exactly that. Nothing here
 * grants Pro — the success URL proves nothing, only the webhook does.
 */
export async function createCheckout(args: {
  userId: string | null;
  interval: unknown;
  config: BillingConfig | null;
  alreadyPro: boolean;
  createTransaction: (input: CreateTransactionInput) => Promise<{ id: string }>;
}): Promise<CheckoutResult> {
  const { userId, config, alreadyPro, createTransaction } = args;
  if (!config) return { error: "unavailable" };
  if (!userId) return { error: "signin" };
  const interval = parseInterval(args.interval);
  if (!interval) return { error: "invalid" };
  if (alreadyPro) return { error: "already_pro" };
  try {
    const txn = await createTransaction({ priceId: config.prices[interval], userId });
    return { transactionId: txn.id };
  } catch {
    return { error: "failed" };
  }
}

function paddleClient(config: BillingConfig): Paddle {
  return new Paddle(config.apiKey, {
    environment: config.environment === "production" ? Environment.production : Environment.sandbox,
  });
}

/** Real Paddle call, bound to a config. Kept separate so tests inject a fake. */
export function paddleTransactionCreator(config: BillingConfig) {
  const paddle = paddleClient(config);
  return ({ priceId, userId }: CreateTransactionInput) =>
    createTrackedCheckout(paddle, priceId, userId);
}

/** Paddle-hosted Customer Portal link for an existing customer. */
export function paddlePortalSessionCreator(config: BillingConfig) {
  const paddle = paddleClient(config);
  return async (customerId: string, subscriptionIds: string[]) =>
    (await paddle.customerPortalSessions.create(customerId, subscriptionIds)).urls.general.overview;
}
