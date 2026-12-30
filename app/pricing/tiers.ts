export interface Tier {
  name: "Starter" | "Pro" | "Advanced";
  description: string;
  features: string[];
  priceId: { month: string; year: string };
}

export function pricingTiers(): Tier[] | null {
  const {
    PADDLE_PRICE_STARTER_MONTHLY: starterMonth,
    PADDLE_PRICE_STARTER_ANNUAL: starterYear,
    PADDLE_PRICE_PRO_MONTHLY: proMonth,
    PADDLE_PRICE_PRO_ANNUAL: proYear,
    PADDLE_PRICE_ADVANCED_MONTHLY: advancedMonth,
    PADDLE_PRICE_ADVANCED_ANNUAL: advancedYear,
  } = process.env;

  if (!starterMonth || !starterYear || !proMonth || !proYear || !advancedMonth || !advancedYear) {
    return null;
  }

  return [
    {
      name: "Starter",
      description: "The entry plan for Decklint.",
      features: ["Everything free stays free", "Supports Decklint's development"],
      priceId: { month: starterMonth, year: starterYear },
    },
    {
      name: "Pro",
      description: "More space for your decks and tools to refine them.",
      features: ["Unlimited cloud-saved decks", "Deck version history and restore", "Deep deck analysis"],
      priceId: { month: proMonth, year: proYear },
    },
    {
      name: "Advanced",
      description: "The top tier of the Decklint catalog.",
      features: ["Everything in Pro"],
      priceId: { month: advancedMonth, year: advancedYear },
    },
  ];
}
