export type PaidTier = "Starter" | "Pro" | "Advanced";

export function catalogTier(priceId: string): PaidTier | null {
  const env = process.env;
  if (priceId === env.PADDLE_PRICE_ADVANCED_MONTHLY || priceId === env.PADDLE_PRICE_ADVANCED_ANNUAL) {
    return "Advanced";
  }
  if ([env.PADDLE_PRICE_PRO_MONTHLY, env.PADDLE_PRICE_PRO_ANNUAL, env.PADDLE_PRICE_MONTHLY, env.PADDLE_PRICE_ANNUAL].includes(priceId)) {
    return "Pro";
  }
  if (priceId === env.PADDLE_PRICE_STARTER_MONTHLY || priceId === env.PADDLE_PRICE_STARTER_ANNUAL) {
    return "Starter";
  }
  return null;
}
