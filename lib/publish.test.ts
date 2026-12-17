import { describe, it, expect } from "vitest";
import { canPublish, staysPublished } from "./publish";

describe("canPublish (ADR 0002 AC-5)", () => {
  it("requires a signed in user", () => {
    expect(canPublish(null, null)).toBe(false);
    expect(canPublish("user-a", null)).toBe(false);
  });

  it("allows publishing an unclaimed deck", () => {
    expect(canPublish(null, "user-a")).toBe(true);
  });

  it("allows the owner to publish their own deck", () => {
    expect(canPublish("user-a", "user-a")).toBe(true);
  });

  it("refuses a deck claimed by a different account", () => {
    expect(canPublish("user-b", "user-a")).toBe(false);
  });
});

describe("staysPublished (ADR 0002 AC-6, fail closed)", () => {
  it("unpublished decks stay unpublished", () => {
    expect(staysPublished(false, [])).toBe(false);
  });

  it("published decks stay up when validation passes", () => {
    expect(staysPublished(true, [])).toBe(true);
  });

  it("a save that breaks validation auto unpublishes", () => {
    expect(staysPublished(true, [{ rule: "copies" }])).toBe(false);
  });

  it("fails closed when the validation engine itself errors", () => {
    expect(staysPublished(true, null)).toBe(false);
  });
});
