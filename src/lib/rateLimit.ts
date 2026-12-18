import { HttpError } from "@/lib/guards";

type Bucket = { count: number; reset: number };

const g = globalThis as unknown as { __rl?: Map<string, Bucket> };
const store = (g.__rl ??= new Map<string, Bucket>());

export function clientIp(req: Request) {
  const fwd = req.headers.get("x-forwarded-for");
  const ip = fwd?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "local";
  return ip.trim().slice(0, 64);
}

export function rateLimit(key: string, max: number, windowMs: number) {
  const now = Date.now();

  if (store.size > 5000) {
    for (const [k, b] of store) if (b.reset <= now) store.delete(k);
  }

  const bucket = store.get(key);
  if (!bucket || bucket.reset <= now) {
    store.set(key, { count: 1, reset: now + windowMs });
    return;
  }

  bucket.count++;
  if (bucket.count > max) {
    const wait = Math.ceil((bucket.reset - now) / 1000);
    throw new HttpError(429, "Too many attempts. Try again in " + wait + " seconds");
  }
}
