"use client";

import { useEffect, useState, useTransition } from "react";
import { initializePaddle, type Paddle } from "@paddle/paddle-js";
import { SignInButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/feedback";
import { startCheckoutAction } from "@/app/pro/actions";

const ERRORS: Record<string, string> = {
  signin: "Sign in first, then choose a plan.",
  already_pro: "You already have Pro.",
  invalid: "Pick monthly or annual.",
  unavailable: "Checkout isn't available right now.",
  failed: "Couldn't start checkout — try again.",
};

export function CheckoutPanel({
  clientToken,
  environment,
  signedIn,
}: {
  clientToken: string;
  environment: "sandbox" | "production";
  signedIn: boolean;
}) {
  const [paddle, setPaddle] = useState<Paddle>();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  useEffect(() => {
    let active = true;
    void initializePaddle({ environment, token: clientToken })
      .then((instance) => {
        if (active) {
          setPaddle(instance);
          if (!instance) setError(ERRORS.unavailable);
        }
      })
      .catch(() => {
        if (active) setError(ERRORS.unavailable);
      });
    return () => {
      active = false;
    };
  }, [clientToken, environment]);

  function choose(interval: "month" | "year") {
    setError(null);
    startTransition(async () => {
      const result = await startCheckoutAction(interval);
      if ("error" in result) {
        setError(ERRORS[result.error] ?? ERRORS.failed);
        return;
      }
      // The success URL only shows a message — Pro is granted by the webhook.
      paddle?.Checkout.open({
        transactionId: result.transactionId,
        settings: { successUrl: `${window.location.origin}/pro?checkout=complete` },
      });
    });
  }

  return (
    <div className="space-y-3">
      {signedIn ? (
        <div className="flex flex-wrap gap-3">
          <Button disabled={!paddle || pending} onClick={() => choose("month")}>
            Monthly
          </Button>
          <Button variant="outline" disabled={!paddle || pending} onClick={() => choose("year")}>
            Yearly
          </Button>
        </div>
      ) : clerkEnabled ? (
        <SignInButton mode="modal">
          <Button>Sign in to upgrade</Button>
        </SignInButton>
      ) : (
        <p className="text-muted-foreground text-sm">
          Accounts aren&apos;t set up yet, so Pro can&apos;t be purchased.
        </p>
      )}
      {error && <ErrorState message={error} />}
    </div>
  );
}
