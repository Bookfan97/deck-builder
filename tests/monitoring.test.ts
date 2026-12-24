import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { gunzipSync } from "node:zlib";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

// Forced-failure proof for ADR 0006: point the real Sentry SDK at a local
// HTTP sink instead of sentry.io, push a forced error through Next's
// onRequestError hook, and assert the event arrives on the wire.
type SinkEvent = { path: string; body: string };
const sink: SinkEvent[] = [];
let server: Server;
let dsn = "";

const request = { path: "/api/forced", method: "GET", headers: {} };
const context = {
  routerKind: "App Router",
  routePath: "/api/forced",
  routeType: "route",
  revalidateReason: undefined,
} as const;

beforeAll(async () => {
  server = createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk: Buffer) => chunks.push(chunk));
    req.on("end", () => {
      const raw = Buffer.concat(chunks);
      const body =
        req.headers["content-encoding"] === "gzip"
          ? gunzipSync(raw).toString("utf8")
          : raw.toString("utf8");
      sink.push({ path: req.url ?? "", body });
      res.writeHead(200, { "content-type": "application/json" });
      res.end('{"id":"event"}');
    });
  });
  await new Promise<void>((resolve) =>
    server.listen(0, "127.0.0.1", () => resolve()),
  );
  const { port } = server.address() as AddressInfo;
  dsn = `http://00000000000000000000000000000000@127.0.0.1:${port}/1`;
});

afterAll(
  () => new Promise<void>((resolve) => server.close(() => resolve())),
);

afterEach(() => vi.unstubAllEnvs());

describe("monitoring (ADR 0006)", () => {
  it("a forced server failure reaches the error tracker", async () => {
    vi.stubEnv("NEXT_PUBLIC_SENTRY_DSN", dsn);
    vi.stubEnv("NEXT_RUNTIME", "nodejs");
    const { register, onRequestError } = await import("@/instrumentation");
    await register();
    await onRequestError(new Error("forced failure NDA-304"), request, context);
    const Sentry = await import("@sentry/nextjs");
    expect(await Sentry.flush(5000)).toBe(true);
    expect(
      sink.some((event) => event.body.includes("forced failure NDA-304")),
    ).toBe(true);
  });

  it("stays dormant without a DSN", async () => {
    const { onRequestError } = await import("@/instrumentation");
    await onRequestError(new Error("must not be reported"), request, context);
    expect(
      sink.some((event) => event.body.includes("must not be reported")),
    ).toBe(false);
  });
});
