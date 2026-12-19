import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@clerk/nextjs/server", () => ({ auth: async () => ({ userId: null }) }));
vi.mock("@/lib/billing/entitlement", () => ({
  getEntitlement: vi.fn(async () => null),
  isPro: () => false,
}));
// Client component pulls Clerk's React bundle; the page test only needs to know it was rendered.
vi.mock("@/components/checkout-panel", () => ({ CheckoutPanel: () => "CHECKOUT_PANEL" }));

import ProPage from "@/app/pro/page";

afterEach(() => vi.unstubAllEnvs());

const render = async (checkout?: string) =>
  renderToStaticMarkup(await ProPage({ searchParams: Promise.resolve({ checkout }) }));

describe("/pro page", () => {
  it("renders no checkout affordance without Paddle env (AC-4)", async () => {
    const html = await render();
    expect(html).toContain("isn&#x27;t available yet");
    expect(html).not.toContain("CHECKOUT_PANEL");
    expect(html).not.toContain("$2.99 / month or");
  });

  it("renders the checkout panel when fully configured", async () => {
    vi.stubEnv("PADDLE_API_KEY", "k");
    vi.stubEnv("NEXT_PUBLIC_PADDLE_CLIENT_TOKEN", "t");
    vi.stubEnv("PADDLE_PRICE_MONTHLY", "pri_m");
    vi.stubEnv("PADDLE_PRICE_ANNUAL", "pri_y");
    expect(await render()).toContain("CHECKOUT_PANEL");
  });

  it("the success URL only shows a message — it never claims Pro", async () => {
    const html = await render("complete");
    expect(html).toContain("can take a moment");
    expect(html).not.toContain("You have Pro");
  });
});
