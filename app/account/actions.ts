"use server";

import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getEntitlement } from "@/lib/billing/entitlement";
import { portalUrlFor } from "@/lib/billing/portal";
import { sandboxPaddle } from "@/lib/billing/paddle-server";

export async function manageBilling() {
  const { userId } = await auth();
  if (!userId) redirect("/account");

  const result = await portalUrlFor({
    userId,
    row: await getEntitlement(userId),
    createSession: async (customerId, subscriptionIds) => {
      const session = await sandboxPaddle().customerPortalSessions.create(customerId, subscriptionIds);
      return session.urls.general.overview;
    },
  });

  redirect("url" in result ? result.url : "/account?billing=unavailable");
}
