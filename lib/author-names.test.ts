import { describe, it, expect, vi, beforeEach } from "vitest";

const getUserList = vi.fn();
vi.mock("@clerk/nextjs/server", () => ({
  clerkClient: async () => ({ users: { getUserList } }),
}));

import { getAuthorUsernames } from "./author-names";

describe("getAuthorUsernames", () => {
  beforeEach(() => {
    getUserList.mockReset();
    vi.stubEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "pk_test_x");
  });

  it("returns usernames only, never real names", async () => {
    getUserList.mockResolvedValue({
      data: [
        { id: "a", username: "spikefan", firstName: "Sam" },
        { id: "b", username: null, firstName: "Alex" },
      ],
    });
    const names = await getAuthorUsernames(["a", "b", "a", null]);
    expect([...names]).toEqual([["a", "spikefan"]]);
    expect(getUserList).toHaveBeenCalledWith({ userId: ["a", "b"], limit: 2 });
  });

  it("skips the lookup when there are no owners", async () => {
    expect((await getAuthorUsernames([null])).size).toBe(0);
    expect(getUserList).not.toHaveBeenCalled();
  });

  it("returns nothing when Clerk fails", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    getUserList.mockRejectedValue(new Error("down"));
    expect((await getAuthorUsernames(["a"])).size).toBe(0);
  });
});
