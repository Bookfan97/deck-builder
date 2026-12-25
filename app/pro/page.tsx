import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { ManageSubscriptionButton } from "@/components/manage-subscription-button";
import { CheckoutPanel } from "@/components/checkout-panel";
import { billingConfig } from "@/lib/billing/checkout";
import { getEntitlement, isPro } from "@/lib/billing/entitlement";

export const metadata: Metadata = {
  title: "Pro",
  description: "Unlimited cloud-saved decks for $2.99/month or $24.99/year.",
};

// auth() is request-bound (same as /decks).
export const instant = false;

type SearchParams = Promise<{ checkout?: string }>;

async function currentUserId(): Promise<string | null> {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) return null;
  try {
    return (await auth()).userId;
  } catch {
    return null;
  }
}

export default async function ProPage({ searchParams }: { searchParams: SearchParams }) {
  const { checkout } = await searchParams;
  const config = billingConfig();
  const userId = await currentUserId();

  let pro = false;
  if (config && userId) {
    try {
      pro = isPro(await getEntitlement(userId));
    } catch {
      // Treat a lookup failure as "not shown as Pro"; the page stays usable.
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-semibold">Deck Builder Pro</h1>
      <p className="text-muted-foreground mb-6 text-sm">
        Everything free stays free — building, searching, sharing, importing and exporting.
        Pro adds capacity and extras on top.
      </p>

      <ul className="mb-6 space-y-2 text-sm">
        <li>
          <strong>Unlimited cloud-saved decks</strong> — free accounts keep 5 at a time.
        </li>
        <li>
          <strong>Ad-free</strong> — a standing entitlement, for if ads ever appear.
        </li>
        <li className="text-muted-foreground">
          Deck history: the last 30 versions of each deck, with restore.
        </li>
        <li className="text-muted-foreground">
          Deep analysis: meta comparison, upgrade suggestions, and
          win-condition and curve-health scores.
        </li>
      </ul>

      {checkout === "complete" && (
        <p className="text-success mb-4 text-sm" role="status">
          Thanks! Payment is confirmed by Paddle, so Pro can take a moment to switch on.
          Refresh in a few seconds.
        </p>
      )}

      {!config ? (
        <p className="text-muted-foreground text-sm">
          Pro isn&apos;t available yet — check back soon.
        </p>
      ) : pro ? (
        <div className="space-y-3">
          <p className="text-success text-sm" role="status">
            You have Pro. Thank you!
          </p>
          <ManageSubscriptionButton />
        </div>
      ) : (
        <>
          <p className="mb-3 text-sm">$2.99 / month or $24.99 / year (about 30% off).</p>
          <CheckoutPanel
            clientToken={config.clientToken}
            environment={config.environment}
            signedIn={Boolean(userId)}
          />
        </>
      )}
    </div>
  );
}
