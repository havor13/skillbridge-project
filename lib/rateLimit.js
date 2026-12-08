// Simple per-IP limiter kept in memory. It slows down spam and password guessing.
// On serverless hosting each instance keeps its own counts, so treat it as a speed bump,
// not a hard wall. Use a long admin password as the real protection.
const hits = new Map();

export function clientIp(req) {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
}

export function limited(key, max, windowMs) {
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  }
  return recent.length > max;
}
