import { clerkClient } from "@clerk/nextjs/server";

// Public author names for the community directory (ADR 0002). Username only:
// it is the one name a player picks to be seen. Real names and emails are
// never read into the page.
export async function getAuthorUsernames(
  ownerIds: Array<string | null>,
): Promise<Map<string, string>> {
  const ids = [...new Set(ownerIds.filter((id): id is string => Boolean(id)))];
  if (!ids.length || !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    return new Map();
  }
  try {
    const client = await clerkClient();
    const { data } = await client.users.getUserList({
      userId: ids,
      limit: ids.length,
    });
    return new Map(
      data.flatMap((u) => (u.username ? [[u.id, u.username] as const] : [])),
    );
  } catch (error) {
    // An author line is optional; a Clerk outage must not take down the list.
    console.warn("Author lookup failed", error);
    return new Map();
  }
}
