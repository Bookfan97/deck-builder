// Sliding-window rate limit for the card API routes — keeps a single client
// from burning our Scryfall/pokemontcg quota (their terms require responsible
// usage). In-memory and per-instance: fine for a single Next server; on
// Vercel each instance limits independently, which still caps abuse.
//
// shortcut: needs a shared store (Redis/Upstash) if the site scales to
// multiple instances and Scryfall complaints ever appear.

const WINDOW_MS = 10_000;
const MAX_REQUESTS = 30; // 3/s sustained — well under Scryfall's ~10/s
const MAX_TRACKED_IPS = 1000;

const windows = new Map<string, number[]>();

function purge(now: number) {
  if (windows.size <= MAX_TRACKED_IPS) return;
  for (const [ip, hits] of windows) {
    if (hits.every((t) => now - t >= WINDOW_MS)) windows.delete(ip);
  }
}

/** Returns true when the request may proceed. */
export function rateLimit(ip: string): boolean {
  const now = Date.now();
  purge(now);
  const hits = (windows.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= MAX_REQUESTS) {
    windows.set(ip, hits);
    return false;
  }
  hits.push(now);
  windows.set(ip, hits);
  return true;
}

export function clientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local"
  );
}
