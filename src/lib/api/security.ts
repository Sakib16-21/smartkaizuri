import { NextRequest } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { ApiHttpError } from "./errors";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const uuidSchema = z.string().uuid();

export function assertUuid(value: string, labelBn = "আইডি"): string {
  const res = uuidSchema.safeParse(value);
  if (!res.success) {
    throw new ApiHttpError(
      400,
      "INVALID_ID",
      `সঠিক ${labelBn} প্রদান করা হয়নি।`,
      "Invalid UUID parameter."
    );
  }
  return res.data;
}

export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") || "unknown";
}

export function hashIpAddress(ip: string): string | null {
  if (!ip || ip === "unknown") return null;
  const secret =
    process.env.TRACKING_HASH_SECRET && process.env.TRACKING_HASH_SECRET.length >= 16
      ? process.env.TRACKING_HASH_SECRET
      : "dev-only-ip-hash-secret";
  return crypto.createHmac("sha256", secret).update(ip).digest("hex").slice(0, 32);
}

function cleanHeader(value: string | null, maxLen = 120): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, maxLen) : null;
}

export function getAuditMeta(request: NextRequest) {
  const ip = getClientIp(request);
  return {
    ipAddress: ip !== "unknown" ? ip : null,
    ipHash: hashIpAddress(ip),
    userAgent: cleanHeader(request.headers.get("user-agent"), 300),
    country: cleanHeader(request.headers.get("x-vercel-ip-country"), 16),
    region: cleanHeader(request.headers.get("x-vercel-ip-country-region"), 64),
    city: cleanHeader(request.headers.get("x-vercel-ip-city"), 120),
    referer: cleanHeader(request.headers.get("referer"), 300),
    requestId: `req_${crypto.randomUUID().slice(0, 12)}`,
  };
}

/**
 * Checks whether the requester's IP is currently banned in `public.blocked_ips`.
 * Gracefully skips if migration 0012 has not been applied yet.
 */
export async function assertIpNotBlocked(ip: string | null): Promise<void> {
  if (!ip) return;
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return;
  }

  try {
    const admin = createAdminSupabaseClient();
    const { data, error } = await admin
      .from("blocked_ips")
      .select("ip_address, expires_at")
      .eq("ip_address", ip)
      .maybeSingle();

    if (error || !data) return;

    if (!data.expires_at || new Date(data.expires_at).getTime() > Date.now()) {
      throw new ApiHttpError(
        403,
        "IP_BLOCKED",
        "অপব্যবহারের কারণে আপনার সংযোগ থেকে এই ফর্ম জমা দেওয়া সাময়িকভাবে বন্ধ রাখা হয়েছে।",
        "Your IP address is blocked from submitting requests."
      );
    }
  } catch (err) {
    if (err instanceof ApiHttpError) throw err;
  }
}

/**
 * Strict OWASP CSRF Origin/Referer verification for cookie-authenticated mutations.
 */
export function verifyCsrfOrigin(request: NextRequest): void {
  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) return;

  if (request.cookies.size === 0) return;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  const allowedOrigins = new Set<string>([request.nextUrl.origin]);
  if (appUrl) {
    try {
      allowedOrigins.add(new URL(appUrl).origin);
    } catch {
      // Ignore malformed env value; fallback stays requestOrigin.
    }
  }

  let candidateOrigin = request.headers.get("origin");
  if (!candidateOrigin) {
    const referer = request.headers.get("referer");
    if (referer) {
      try {
        candidateOrigin = new URL(referer).origin;
      } catch {
        candidateOrigin = null;
      }
    }
  }

  if (!candidateOrigin || !allowedOrigins.has(candidateOrigin)) {
    throw new ApiHttpError(
      403,
      "CSRF_ORIGIN_DENIED",
      "নিরাপত্তার কারণে অনুরোধটি গ্রহণ করা হয়নি।",
      "Request origin missing or not allowed."
    );
  }
}

interface Bucket {
  count: number;
  resetAt: number;
  lockedUntil?: number;
}

const memoryBuckets = new Map<string, Bucket>();

/**
 * Multi-tier distributed rate limiter & lockout guard:
 *  1) Upstash Redis REST (fastest, when configured)
 *  2) Atomic PostgreSQL RPC `public.check_rate_limit` (survives Vercel cold starts!)
 *  3) In-memory fallback (local unconfigured dev only)
 */
export async function enforceRateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
  options?: { lockSeconds?: number; lockedMessageBn?: string }
): Promise<void> {
  const lockSeconds = options?.lockSeconds ?? 0;
  const lockedMsg =
    options?.lockedMessageBn ??
    "অল্প সময়ে বেশিবার চেষ্টা করা হয়েছে। নিরাপত্তার কারণে কিছুক্ষণ পর আবার চেষ্টা করুন।";

  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (redisUrl && redisToken) {
    try {
      const lockKey = `rl_lock:${key}`;
      const hitKey = `rl:${key}`;
      const checkLock = await fetch(`${redisUrl}/get/${encodeURIComponent(lockKey)}`, {
        headers: { Authorization: `Bearer ${redisToken}` },
        cache: "no-store",
      });
      if (checkLock.ok) {
        const lockJson = (await checkLock.json()) as { result?: string | null };
        if (lockJson.result) {
          throw new ApiHttpError(429, "RATE_LIMITED", lockedMsg, "Too many requests (locked).");
        }
      }

      const pipelineRes = await fetch(`${redisUrl}/pipeline`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${redisToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([
          ["INCR", hitKey],
          ["EXPIRE", hitKey, String(windowSeconds), "NX"],
        ]),
        cache: "no-store",
      });
      if (pipelineRes.ok) {
        const result = (await pipelineRes.json()) as { result?: number }[];
        const count = Number(result?.[0]?.result ?? 0);
        if (count >= limit && lockSeconds > 0) {
          await fetch(`${redisUrl}/set/${encodeURIComponent(lockKey)}/1/EX/${lockSeconds}`, {
            headers: { Authorization: `Bearer ${redisToken}` },
            cache: "no-store",
          });
        }
        if (count > limit) {
          throw new ApiHttpError(429, "RATE_LIMITED", lockedMsg, "Too many requests.");
        }
        return;
      }
    } catch (err) {
      if (err instanceof ApiHttpError) throw err;
    }
  }

  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const admin = createAdminSupabaseClient();
      const { data, error } = await admin.rpc("check_rate_limit", {
        p_key: key,
        p_limit: limit,
        p_window_seconds: windowSeconds,
        p_lock_seconds: lockSeconds,
      });
      if (!error && Array.isArray(data) && data[0]) {
        if (!data[0].allowed) {
          throw new ApiHttpError(429, "RATE_LIMITED", lockedMsg, "Too many requests.");
        }
        return;
      }
    } catch (err) {
      if (err instanceof ApiHttpError) throw err;
    }
  }

  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const existing = memoryBuckets.get(key);

  if (existing?.lockedUntil && existing.lockedUntil > now) {
    throw new ApiHttpError(429, "RATE_LIMITED", lockedMsg, "Too many requests (locked).");
  }

  if (!existing || existing.resetAt <= now) {
    memoryBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }

  existing.count += 1;
  if (existing.count >= limit && lockSeconds > 0) {
    existing.lockedUntil = now + lockSeconds * 1000;
  }

  if (existing.count > limit) {
    throw new ApiHttpError(429, "RATE_LIMITED", lockedMsg, "Too many requests.");
  }
}

export async function verifyTurnstileIfConfigured(
  token: string | undefined | null,
  ip: string
): Promise<void> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return;

  if (!token || token.length < 10) {
    throw new ApiHttpError(
      400,
      "CAPTCHA_REQUIRED",
      "নিরাপত্তা যাচাই সম্পন্ন করে আবার চেষ্টা করুন।",
      "CAPTCHA token required."
    );
  }

  const form = new URLSearchParams();
  form.set("secret", secret);
  form.set("response", token);
  if (ip && ip !== "unknown") form.set("remoteip", ip);

  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: form.toString(),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new ApiHttpError(
      502,
      "CAPTCHA_VERIFY_FAILED",
      "নিরাপত্তা যাচাই করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।",
      "CAPTCHA verification service unavailable."
    );
  }

  const json = (await res.json()) as { success?: boolean };
  if (!json.success) {
    throw new ApiHttpError(
      403,
      "CAPTCHA_INVALID",
      "নিরাপত্তা যাচাই ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
      "Invalid CAPTCHA token."
    );
  }
}
