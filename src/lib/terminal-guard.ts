import { checkRateLimit } from "@vercel/firewall";
import { isIP } from "node:net";

export const TERMINAL_RATE_LIMIT_ID = "terminal-questions";

export function normalizeNetwork(ip: string): string | null {
  if (isIP(ip) === 4) return ip;
  if (isIP(ip) !== 6) return null;
  const canonical = new URL(`http://[${ip}]/`).hostname.slice(1, -1);
  const [left, right] = canonical.split("::");
  const a = left ? left.split(":") : [];
  const b = right ? right.split(":") : [];
  const groups =
    right !== undefined
      ? [...a, ...Array(8 - a.length - b.length).fill("0"), ...b]
      : a;
  const words = groups.map((word) => parseInt(word, 16));
  if (words.slice(0, 5).every((word) => word === 0) && words[5] === 65535)
    return `${words[6] >> 8}.${words[6] & 255}.${words[7] >> 8}.${words[7] & 255}`;
  // Rotating IPv6 privacy addresses within a /64 share a quota.
  return (
    words
      .slice(0, 4)
      .map((word) => word.toString(16))
      .join(":") + "::/64"
  );
}

export function clientNetwork(request: Request): string | null {
  if (process.env.VERCEL === "1")
    return normalizeNetwork(
      request.headers.get("x-vercel-forwarded-for")?.trim() ?? "",
    );
  return null;
}

type Permit =
  { allowed: true } | { allowed: false; status: 429 | 503; retryAfter: number };

export async function reserveQuestion(request: Request): Promise<Permit> {
  const unavailable = { allowed: false, status: 503, retryAfter: 60 } as const;
  const network = clientNetwork(request);
  // The SDK otherwise silently bypasses rate limiting in development.
  if (process.env.NODE_ENV !== "production" || !network) return unavailable;
  // Never use a caller-controlled Host header for the SDK's outbound request.
  const host =
    process.env.VERCEL_ENV === "production"
      ? process.env.VERCEL_PROJECT_PRODUCTION_URL
      : process.env.VERCEL_URL;
  if (!host || !/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(host))
    return unavailable;
  try {
    const result = await checkRateLimit(TERMINAL_RATE_LIMIT_ID, {
      // Only the firewall needs the network bucket. No question, cookie or
      // caller headers are forwarded by the SDK.
      headers: new Headers({ host }),
      rateLimitKey: `${process.env.VERCEL_ENV === "production" ? "production" : "preview"}:${network}`,
      timeout: 2000,
    });
    // The SDK returns rateLimited:false for a missing rule: explicitly reject it.
    if (result.error || typeof result.rateLimited !== "boolean")
      return unavailable;
    if (result.rateLimited)
      return { allowed: false, status: 429, retryAfter: 60 };
    return { allowed: true };
  } catch {
    return unavailable;
  }
}
