"use client";

import Script from "next/script";
import { useState, useTransition } from "react";
import { SignInButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { startCheckoutAction } from "@/app/pro/actions";

// Minimal slice of Paddle.js we use (loaded from Paddle's CDN, no npm dep).
interface PaddleJs {
  Environment: { set(env: "sandbox" | "production"): void };
  Initialize(opts: { token: string }): void;
  Checkout: {
    open(opts: { transaction_id: string; settings?: { successUrl?: string } }): void;
  };
}
declare global {
  interface Window {
    Paddle?: PaddleJs;
  }
}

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
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  function init() {
    const paddle = window.Paddle;
    if (!paddle) return;
    paddle.Environment.set(environment);
    paddle.Initialize({ token: clientToken });
    setReady(true);
  }

  function choose(interval: "month" | "year") {
    setError(null);
    startTransition(async () => {
      const result = await startCheckoutAction(interval);
      if ("error" in result) {
        setError(ERRORS[result.error] ?? ERRORS.failed);
        return;
      }
      // The success URL only shows a message — Pro is granted by the webhook.
      window.Paddle?.Checkout.open({
        transaction_id: result.transactionId,
        settings: { successUrl: `${window.location.origin}/pro?checkout=complete` },
      });
    });
  }

  return (
    <div className="space-y-3">
      <Script
        src="https://cdn.paddle.com/paddle/v2/paddle.js"
        strategy="lazyOnload"
        onReady={init}
      />
      {signedIn ? (
        <div className="flex flex-wrap gap-3">
          <Button disabled={!ready || pending} onClick={() => choose("month")}>
            $2.99 / month
          </Button>
          <Button variant="outline" disabled={!ready || pending} onClick={() => choose("year")}>
            $24.99 / year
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
      {error && (
        <p className="text-destructive text-sm" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
