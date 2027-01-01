import "server-only";

// A small in-memory limiter. It resets when the server restarts and is meant
// for a single container; use a shared store if the app runs on several.
const buckets = new Map<string, number[]>();

export function clientKey(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown";
}

export function isRateLimited(scope: string, key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const bucketKey = `${scope}:${key}`;
  const recent = (buckets.get(bucketKey) ?? []).filter((time) => now - time < windowMs);
  if (recent.length >= limit) {
    buckets.set(bucketKey, recent);
    return true;
  }
  recent.push(now);
  buckets.set(bucketKey, recent);
  return false;
}
