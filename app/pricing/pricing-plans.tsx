"use client";

import { useEffect, useState, useTransition } from "react";
import { CheckoutEventNames, initializePaddle, type Paddle } from "@paddle/paddle-js";
import { SignInButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/feedback";
import { Skeleton } from "@/components/ui/skeleton";
import type { Tier } from "./tiers";
import { startPricingCheckout } from "./actions";

type Props = {
  environment: "sandbox";
  token: string;
  tiers: Tier[];
  countryCode?: string;
  email?: string;
  signedIn: boolean;
};

type Preview =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; paddle: Paddle; totals: Map<string, string> };

const billingOptions = [
  { interval: "month", label: "Monthly" },
  { interval: "year", label: "Yearly" },
] as const;

export function PricingPlans({ environment, token, tiers, countryCode, email, signedIn }: Props) {
  const [interval, setInterval] = useState<"month" | "year">("month");
  const [preview, setPreview] = useState<Preview>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [checkoutError, setCheckoutError] = useState<string>();
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    let active = true;

    async function load() {
      const paddle = await initializePaddle({
        environment,
        token,
        checkout: {
          settings: {
            displayMode: "overlay",
            variant: "one-page",
            successUrl: new URL("/welcome", window.location.origin).href,
          },
        },
        eventCallback(event) {
          if (active && event.name === CheckoutEventNames.CHECKOUT_ERROR) {
            setCheckoutError("Paddle couldn’t open checkout. Please try again.");
          }
        },
      });
      if (!paddle) throw new Error("Paddle initialization failed.");

      const items = tiers.flatMap(({ priceId }) => [
        { priceId: priceId.month, quantity: 1 },
        { priceId: priceId.year, quantity: 1 },
      ]);
      const response = await paddle.PricePreview({
        items,
        ...(countryCode ? { address: { countryCode } } : {}),
      });
      const totals = new Map(
        response.data.details.lineItems.map((item) => [item.price.id, item.formattedTotals.total]),
      );
      if (items.some(({ priceId }) => !totals.get(priceId))) {
        throw new Error("Paddle did not return all prices.");
      }
      if (active) setPreview({ status: "ready", paddle, totals });
    }

    void load().catch(() => {
      if (active) setPreview({ status: "error" });
    });

    return () => {
      active = false;
    };
  }, [attempt, countryCode, environment, tiers, token]);

  function subscribe(priceId: string) {
    if (preview.status !== "ready" || !preview.totals.has(priceId)) return;
    setCheckoutError(undefined);

    const { paddle } = preview;
    startTransition(async () => {
      try {
        const result = await startPricingCheckout(priceId);
        if (!result.transactionId) {
          setCheckoutError(result.error);
          return;
        }
        paddle.Checkout.open({
          transactionId: result.transactionId,
          settings: {
            displayMode: "overlay",
            variant: "one-page",
            successUrl: new URL("/welcome", window.location.origin).href,
          },
          ...(email
            ? { customer: { email, ...(countryCode ? { address: { countryCode } } : {}) } }
            : {}),
        });
      } catch {
        setCheckoutError("Paddle couldn’t open checkout. Please try again.");
      }
    });
  }

  return (
    <>
      <div role="group" aria-label="Billing interval" className="mb-6 inline-flex gap-1 rounded-lg border bg-muted p-1">
        {billingOptions.map((option) => (
          <Button
            key={option.interval}
            type="button"
            aria-pressed={interval === option.interval}
            variant={interval === option.interval ? "default" : "ghost"}
            onClick={() => setInterval(option.interval)}
            className="min-h-10 px-4"
          >
            {option.label}
          </Button>
        ))}
      </div>
      {preview.status === "error" && (
        <ErrorState message="Paddle couldn’t load prices." className="mb-6" onRetry={() => {
          setPreview({ status: "loading" });
          setAttempt((previous) => previous + 1);
        }} />
      )}
      {checkoutError && <ErrorState message={checkoutError} className="mb-6" />}
      {!signedIn &&
        Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) && (
          <SignInButton mode="modal">
            <Button variant="outline" className="mb-6">
              Sign in to subscribe
            </Button>
          </SignInButton>
        )}
      <div className="grid gap-4 md:grid-cols-3">
        {tiers.map((tier) => {
          const priceId = tier.priceId[interval];
          const total = preview.status === "ready" ? preview.totals.get(priceId) : undefined;
          return (
            <section key={tier.name} className="flex flex-col rounded-xl border bg-card p-6 text-card-foreground">
              <h2 className="text-xl font-semibold">{tier.name}</h2>
              <p className="mt-2 min-h-10 text-sm text-muted-foreground">{tier.description}</p>
              <div className="mt-6 min-h-10" aria-live="polite">
                {total ? (
                  <p>
                    <span className="text-3xl font-semibold tracking-tight tabular-nums">{total}</span>
                    <span className="ml-1 text-sm text-muted-foreground">/ {interval}</span>
                  </p>
                ) : preview.status === "loading" ? (
                  <Skeleton className="h-9 w-28" />
                ) : null}
              </div>
              <Button
                type="button"
                disabled={!total || !signedIn || pending}
                aria-label={`Subscribe to ${tier.name}`}
                onClick={() => subscribe(priceId)}
                className="mt-4 min-h-11 w-full"
              >
                Subscribe to {tier.name}
              </Button>
              {tier.features.length > 0 && (
                <ul className="mt-5 list-disc space-y-2 border-t pt-5 pl-5 text-sm">
                  {tier.features.map((feature) => <li key={feature}>{feature}</li>)}
                </ul>
              )}
            </section>
          );
        })}
      </div>
      <p className="mt-6 text-xs text-muted-foreground">
        Subscriptions renew automatically at the interval you choose until you
        cancel. The 7-day free trial converts to a paid subscription if you
        don&apos;t cancel first. Manage or cancel anytime from your account
        page.
      </p>
    </>
  );
}
