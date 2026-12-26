import { NextRequest } from "next/server";
import { ApiHttpError } from "./errors";

/**
 * Simple Origin check for state-changing requests authenticated via cookies.
 * Bearer-token mobile clients do not carry ambient browser cookies, so they skip CSRF checks.
 */
export function verifyCsrfOrigin(request: NextRequest): void {
  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) return;

  const origin = request.headers.get("origin");
  if (!origin) return;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  const requestOrigin = request.nextUrl.origin;

  const allowedOrigins = new Set<string>([requestOrigin]);
  if (appUrl) {
    try {
      allowedOrigins.add(new URL(appUrl).origin);
    } catch {
      // Ignore malformed env value; fallback stays requestOrigin.
    }
  }

  if (!allowedOrigins.has(origin)) {
    throw new ApiHttpError(
      403,
      "CSRF_ORIGIN_DENIED",
      "নিরাপত্তার কারণে অনুরোধটি গ্রহণ করা হয়নি।",
      "Request origin is not allowed."
    );
  }
}

interface Bucket {
  count: number;
  resetAt: number;
}

const memoryBuckets = new Map<string, Bucket>();

/**
 * Rate limiter with optional Upstash Redis REST backend for Vercel production.
 * Falls back to in-memory buckets during local development.
 */
export async function enforceRateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<void> {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (redisUrl && redisToken) {
    try {
      const pipelineRes = await fetch(`${redisUrl}/pipeline`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${redisToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([
          ["INCR", `rl:${key}`],
          ["EXPIRE", `rl:${key}`, String(windowSeconds), "NX"],
        ]),
        cache: "no-store",
      });
      if (pipelineRes.ok) {
        const result = (await pipelineRes.json()) as { result?: number }[];
        const count = Number(result?.[0]?.result ?? 0);
        if (count > limit) {
          throw new ApiHttpError(
            429,
            "RATE_LIMITED",
            "অল্প সময়ে বেশিবার চেষ্টা করা হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।",
            "Too many requests. Please try again later."
          );
        }
        return;
      }
    } catch (err) {
      if (err instanceof ApiHttpError) throw err;
      // Fail open to in-memory fallback if Redis is temporarily unreachable.
    }
  }

  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const existing = memoryBuckets.get(key);

  if (!existing || existing.resetAt <= now) {
    memoryBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }

  if (existing.count >= limit) {
    throw new ApiHttpError(
      429,
      "RATE_LIMITED",
      "অল্প সময়ে বেশিবার চেষ্টা করা হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।",
      "Too many requests. Please try again later."
    );
  }

  existing.count += 1;
}

export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") || "unknown";
}
