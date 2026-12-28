import type { Metadata } from "next";
import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { Button } from "@/components/ui/button";
import { ErrorState, EmptyState } from "@/components/ui/feedback";
import { Skeleton } from "@/components/ui/skeleton";
import { getEntitlement, grantsPaidAccess } from "@/lib/billing/entitlement";
import { manageBilling } from "./actions";

export const metadata: Metadata = {
  title: "Account | Deck Builder",
  robots: { index: false },
};

type SearchParams = Promise<{ billing?: string }>;

async function AccountBilling({ searchParams }: { searchParams: SearchParams }) {
  const { billing } = await searchParams;
  const session = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? await auth() : null;
  if (!session?.userId) return <EmptyState message="Sign in to manage your subscription." />;
  if (process.env.NEXT_PUBLIC_PADDLE_ENV !== "sandbox") {
    return <ErrorState message="Sandbox billing is unavailable." />;
  }

  const subscription = await getEntitlement(session.userId);
  if (!subscription) return <EmptyState message="There’s no Paddle subscription linked to your account yet." />;

  return (
    <>
      {billing === "unavailable" && <ErrorState message="Paddle couldn’t open the customer portal." />}
      <p className="text-sm text-muted-foreground">
        {subscription.tier ?? "Subscription"} · {subscription.status.replaceAll("_", " ")}
        {grantsPaidAccess(subscription) && " · Paid access available"}
      </p>
      <form action={manageBilling}>
        <Button type="submit" className="mt-4 min-h-10">Manage billing</Button>
      </form>
    </>
  );
}

export default function AccountPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-4 text-2xl font-semibold">Account</h1>
      <Suspense fallback={<Skeleton className="h-10 w-52" />}>
        <AccountBilling searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
