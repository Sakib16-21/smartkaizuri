import { NextRequest } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess, parsePagination } from "@/lib/api/response";
import { ApiHttpError } from "@/lib/api/errors";
import {
  assertIpNotBlocked,
  enforceRateLimit,
  getAuditMeta,
  verifyCsrfOrigin,
  verifyTurnstileIfConfigured,
} from "@/lib/api/security";
import { getRequestAuth, requireRole } from "@/lib/auth/session";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { writeAuditLog } from "@/server/services/audit.service";

const suggestionCreateSchema = z.object({
  suggester_name: z.string().trim().max(120).optional().or(z.literal("")),
  suggester_phone: z
    .string()
    .trim()
    .regex(/^(?:\+88)?01[3-9]\d{8}$/, "সঠিক ১১ সংখ্যার মোবাইল নম্বর লিখুন (যেমন: 017XXXXXXXX)।")
    .optional()
    .or(z.literal("")),
  category: z
    .enum([
      "NEW_FEATURE",
      "DESIGN",
      "INFORMATION",
      "BUG_FIX",
      "MOBILE_EXPERIENCE",
      "OTHER",
    ])
    .default("NEW_FEATURE"),
  title: z
    .string()
    .trim()
    .min(3, "পরামর্শের সংক্ষিপ্ত শিরোনাম লিখুন।")
    .max(180),
  suggestion_text: z
    .string()
    .trim()
    .min(8, "আপনার পরামর্শটি অন্তত ৮ অক্ষরে লিখুন।")
    .max(2000),
  // Hidden honeypot field — real users leave it blank; bots auto-fill it.
  website_url: z.string().max(300).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const { user, supabase } = await getRequestAuth(request);
    const authed = requireRole(user, ["SUPER_ADMIN", "CHAIRMAN", "SECRETARY"]);
    const { page, limit, from, to } = parsePagination(request.nextUrl.searchParams);

    const columns =
      authed.role === "SUPER_ADMIN"
        ? "id, suggester_name, category, title, suggestion_text, status, admin_note_bn, ip_address, country, region, city, user_agent, is_spam, created_at"
        : "id, suggester_name, category, title, suggestion_text, status, admin_note_bn, created_at";

    const { data, count, error } = await supabase
      .from("website_suggestions")
      .select(columns, { count: "exact" })
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) {
      throw new ApiHttpError(
        500,
        "FETCH_FAILED",
        "পরামর্শের তালিকা আনা যায়নি।",
        "Failed to load suggestions."
      );
    }

    const total = count ?? 0;
    return apiSuccess(data ?? [], {
      meta: { page, limit, total, hasNextPage: page * limit < total },
    });
  } catch (err) {
    return apiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    verifyCsrfOrigin(request);
    const meta = getAuditMeta(request);

    // 1) Block banned IPs immediately before doing any heavy work.
    await assertIpNotBlocked(meta.ipAddress);

    const ipKey = meta.ipHash ?? meta.ipAddress ?? "unknown";
    // 2) Strict anti-flood rate limits: 3 per 15m (1h lockout) + 10 per 24h.
    await enforceRateLimit(`website_suggestion_15m:${ipKey}`, 3, 900, {
      lockSeconds: 3600,
      lockedMessageBn:
        "অল্প সময়ে বেশিবার পরামর্শ পাঠানো হয়েছে। নিরাপত্তার কারণে ১ ঘণ্টা পর আবার চেষ্টা করুন।",
    });
    await enforceRateLimit(`website_suggestion_24h:${ipKey}`, 10, 86400, {
      lockSeconds: 86400,
      lockedMessageBn: "আজকের পরামর্শ পাঠানোর সীমা শেষ হয়েছে। আগামীকাল আবার চেষ্টা করুন।",
    });

    if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      throw new ApiHttpError(
        503,
        "SERVICE_UNCONFIGURED",
        "ডাটাবেস সংযোগ এখনো সম্পন্ন হয়নি। অনুগ্রহ করে পরে চেষ্টা করুন।",
        "Supabase backend is not configured yet."
      );
    }

    const rawBody = await request.json().catch(() => {
      throw new ApiHttpError(
        400,
        "INVALID_JSON",
        "অনুরোধের তথ্য সঠিক নয়।",
        "Invalid JSON payload."
      );
    });

    await verifyTurnstileIfConfigured(
      typeof rawBody?.turnstile_token === "string" ? rawBody.turnstile_token : null,
      meta.ipAddress ?? "unknown"
    );

    const parsed = suggestionCreateSchema.parse(rawBody);

    // 3) Honeypot bot trap: log abuser & return quiet fake 201 so bots don't adapt.
    if (parsed.website_url && parsed.website_url.trim().length > 0) {
      await writeAuditLog({
        actorId: null,
        actorRoleCode: "GUEST",
        action: "SUGGESTION_BOT_BLOCKED",
        entityType: "website_suggestions",
        newData: { reason: "honeypot_triggered", ip_hash: meta.ipHash },
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        requestId: meta.requestId,
      });
      return apiSuccess(
        { id: "received", status: "NEW", created_at: new Date().toISOString() },
        { status: 201 }
      );
    }

    const admin = createAdminSupabaseClient();

    // 4) Duplicate spam prevention inside 1 hour from same IP.
    if (meta.ipHash) {
      const oneHourAgo = new Date(Date.now() - 3600 * 1000).toISOString();
      const { data: dup } = await admin
        .from("website_suggestions")
        .select("id")
        .eq("ip_hash", meta.ipHash)
        .eq("suggestion_text", parsed.suggestion_text)
        .gte("created_at", oneHourAgo)
        .limit(1);

      if (dup && dup.length > 0) {
        throw new ApiHttpError(
          429,
          "DUPLICATE_SUGGESTION",
          "এই একই পরামর্শ আপনি একটু আগেই পাঠিয়েছেন।",
          "Duplicate suggestion detected."
        );
      }
    }

    const { data, error } = await admin
      .from("website_suggestions")
      .insert({
        suggester_name: parsed.suggester_name || null,
        suggester_phone: parsed.suggester_phone || null,
        category: parsed.category,
        title: parsed.title,
        suggestion_text: parsed.suggestion_text,
        status: "NEW",
        ip_address: meta.ipAddress,
        ip_hash: meta.ipHash,
        user_agent: meta.userAgent,
        country: meta.country,
        region: meta.region,
        city: meta.city,
        referer: meta.referer,
      })
      .select("id, category, status, created_at")
      .single();

    if (error || !data) {
      throw new ApiHttpError(
        500,
        "SUGGESTION_SAVE_FAILED",
        "পরামর্শ জমা দেওয়া যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।",
        "Failed to save suggestion."
      );
    }

    await writeAuditLog({
      actorId: null,
      actorRoleCode: "GUEST",
      action: "WEBSITE_SUGGESTION_SUBMITTED",
      entityType: "website_suggestions",
      entityId: data.id,
      newData: {
        category: parsed.category,
        title: parsed.title,
        country: meta.country,
        city: meta.city,
      },
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      requestId: meta.requestId,
    });

    return apiSuccess(data, { status: 201 });
  } catch (err) {
    return apiError(err);
  }
}
