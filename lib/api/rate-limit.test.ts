import { describe, it, expect, vi, afterEach } from "vitest";
import { rateLimit, clientIp } from "./rate-limit";

afterEach(() => vi.useRealTimers());

describe("rateLimit", () => {
  it("allows up to the window cap, then blocks", () => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000_000);
    for (let i = 0; i < 30; i++) {
      expect(rateLimit("1.2.3.4")).toBe(true);
    }
    expect(rateLimit("1.2.3.4")).toBe(false);
    // other clients are unaffected
    expect(rateLimit("5.6.7.8")).toBe(true);
  });

  it("slides the window: old hits expire", () => {
    vi.useFakeTimers();
    vi.setSystemTime(2_000_000);
    for (let i = 0; i < 30; i++) rateLimit("9.9.9.9");
    expect(rateLimit("9.9.9.9")).toBe(false);

    vi.setSystemTime(2_000_000 + 10_001); // past the 10s window
    expect(rateLimit("9.9.9.9")).toBe(true);
  });

  it("tracks limits per IP", () => {
    vi.useFakeTimers();
    vi.setSystemTime(3_000_000);
    for (let i = 0; i < 30; i++) rateLimit("a.b.c.d");
    expect(rateLimit("a.b.c.d")).toBe(false);
    expect(rateLimit("e.f.g.h")).toBe(true);
  });
});

describe("clientIp", () => {
  it("prefers the first x-forwarded-for hop", () => {
    const req = new Request("http://x", {
      headers: { "x-forwarded-for": "10.0.0.1, 10.0.0.2" },
    });
    expect(clientIp(req)).toBe("10.0.0.1");
  });

  it("falls back to local", () => {
    expect(clientIp(new Request("http://x"))).toBe("local");
  });
});
