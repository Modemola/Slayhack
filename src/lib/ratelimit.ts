import "server-only";

/**
 * Best-effort in-memory limiter to protect the API budget during public judging.
 * (Per server instance; good enough for a hackathon deployment.)
 */
const hits = new Map<string, number[]>();

export function rateLimit(req: Request, bucket: string, max: number, windowMs: number): Response | null {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    return Response.json(
      { error: "Too many requests from this device. Please wait a few minutes.", code: "rate_limit" },
      { status: 429 },
    );
  }
  recent.push(now);
  hits.set(key, recent);
  return null;
}
