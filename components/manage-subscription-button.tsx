"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { openPortalAction } from "@/app/pro/actions";

// Opens Paddle's hosted Customer Portal; cancels and card changes happen there.
export function ManageSubscriptionButton() {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function open() {
    setError(null);
    startTransition(async () => {
      const result = await openPortalAction();
      if ("url" in result) {
        window.location.assign(result.url);
      } else {
        setError("Couldn't open the billing portal — try again.");
      }
    });
  }

  return (
    <div className="space-y-2">
      <Button variant="outline" disabled={pending} onClick={open}>
        Manage subscription
      </Button>
      {error && (
        <p className="text-destructive text-sm" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
