import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { currentUser } from "@clerk/nextjs/server";
import { ErrorState } from "@/components/ui/feedback";
import { Skeleton } from "@/components/ui/skeleton";
import { billingHidden } from "@/lib/billing/checkout";
import { PricingPlans } from "./pricing-plans";
import { pricingTiers } from "./tiers";

export const metadata: Metadata = {
  title: "Pricing | Decklint",
  description: "Compare Starter, Pro, and Advanced plans for Decklint.",
};

async function LocalizedPlans() {
  const requestHeaders = await headers();
  const environment = process.env.NEXT_PUBLIC_PADDLE_ENV;
  const token = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN;
  const tiers = pricingTiers();

  // Config causes stay in server logs; visitors get copy they can act on.
  if (environment !== "sandbox") {
    console.warn("pricing: NEXT_PUBLIC_PADDLE_ENV is not sandbox", environment);
    return (
      <ErrorState
        announcement="status"
        message="Pricing isn't available right now — check back soon."
      />
    );
  }
  if (!token?.startsWith("test_")) {
    console.warn("pricing: missing test_ Paddle client token");
    return (
      <ErrorState
        announcement="status"
        message="Pricing isn't available right now — check back soon."
      />
    );
  }
  if (!tiers) {
    console.warn("pricing: fewer than six Paddle price IDs configured");
    return (
      <ErrorState
        announcement="status"
        message="Pricing isn't available right now — check back soon."
      />
    );
  }

  const country = requestHeaders.get("x-vercel-ip-country")?.trim().toUpperCase();
  const countryCode = country && /^[A-Z]{2}$/.test(country) && country !== "XX" ? country : undefined;
  const user = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? await currentUser() : null;

  return (
    <>
      <p className="mb-6 text-muted-foreground">
        Choose monthly or annual billing. Every plan starts with a 7-day free
        trial.
      </p>
      <PricingPlans
        environment={environment}
        token={token}
        tiers={tiers}
        countryCode={countryCode}
        signedIn={Boolean(user)}
        email={user?.primaryEmailAddress?.emailAddress}
      />
    </>
  );
}

export default function PricingPage() {
  if (billingHidden()) notFound();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
      <header className="mb-8 max-w-2xl">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Decklint pricing</h1>
      </header>
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <LocalizedPlans />
      </Suspense>
    </div>
  );
}
