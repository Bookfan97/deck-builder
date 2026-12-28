// @vitest-environment jsdom
import { createElement } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PricingPlans } from "@/app/pricing/pricing-plans";
import type { Tier } from "@/app/pricing/tiers";

const { pricePreview, open } = vi.hoisted(() => ({ pricePreview: vi.fn(), open: vi.fn() }));

vi.mock("@/app/pricing/actions", () => ({
  startPricingCheckout: async (priceId: string) => ({ transactionId: `txn_${priceId}` }),
}));

vi.mock("@paddle/paddle-js", () => ({
  CheckoutEventNames: { CHECKOUT_ERROR: "checkout.error" },
  initializePaddle: async () => ({ PricePreview: pricePreview, Checkout: { open } }),
}));

const tiers: Tier[] = [
  { name: "Starter", description: "", features: [], priceId: { month: "pri_s_month", year: "pri_s_year" } },
  { name: "Pro", description: "", features: [], priceId: { month: "pri_p_month", year: "pri_p_year" } },
  { name: "Advanced", description: "", features: [], priceId: { month: "pri_a_month", year: "pri_a_year" } },
];
const totals = ["€9,00", "€90,00", "€36,00", "€360,00", "€108,00", "€1.080,00"];
const items = tiers.flatMap(({ priceId }) =>
  [priceId.month, priceId.year].map((id) => ({ priceId: id, quantity: 1 })),
);

function renderPlans(props: { countryCode?: string; email?: string } = {}) {
  pricePreview.mockResolvedValue({
    data: {
      details: {
        lineItems: items.map(({ priceId }, index) => ({
          price: { id: priceId },
          formattedTotals: { total: totals[index] },
        })),
      },
    },
  });
  render(createElement(PricingPlans, { environment: "sandbox", token: "test_example", tiers, signedIn: true, ...props }));
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("localized Paddle checkout", () => {
  it("uses Paddle totals verbatim and opens each exact yearly price after switching", async () => {
    renderPlans({ countryCode: "IE", email: "buyer@example.com" });
    expect(await screen.findByText("€9,00")).toBeTruthy();
    expect(pricePreview).toHaveBeenCalledWith({ items, address: { countryCode: "IE" } });

    fireEvent.click(screen.getByRole("button", { name: "Yearly" }));
    expect(screen.getByText("€1.080,00")).toBeTruthy();
    for (const tier of tiers) {
      fireEvent.click(screen.getByRole("button", { name: `Subscribe to ${tier.name}` }));
      await waitFor(() => expect(open).toHaveBeenLastCalledWith({
        transactionId: `txn_${tier.priceId.year}`,
        customer: { email: "buyer@example.com", address: { countryCode: "IE" } },
        settings: {
          displayMode: "overlay",
          variant: "one-page",
          successUrl: new URL("/welcome", window.location.origin).href,
        },
      }));
    }
  });

  it("omits location and customer overrides when unavailable", async () => {
    renderPlans();
    expect(await screen.findByText("€9,00")).toBeTruthy();
    expect(pricePreview).toHaveBeenCalledWith({ items });
    fireEvent.click(screen.getByRole("button", { name: "Subscribe to Starter" }));
    await waitFor(() => expect(open).toHaveBeenCalledTimes(1));
    const checkout = open.mock.calls[0][0];
    expect(checkout.transactionId).toBe("txn_pri_s_month");
    expect(checkout).not.toHaveProperty("customer");
  });
});
