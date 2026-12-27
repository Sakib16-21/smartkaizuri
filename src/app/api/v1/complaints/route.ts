import { NextRequest } from "next/server";
import { apiError, apiSuccess, parsePagination } from "@/lib/api/response";
import { ApiHttpError } from "@/lib/api/errors";
import {
  assertIpNotBlocked,
  enforceRateLimit,
  getAuditMeta,
  verifyCsrfOrigin,
  verifyTurnstileIfConfigured,
} from "@/lib/api/security";
import { getRequestAuth, requireAuth } from "@/lib/auth/session";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { complaintCreateSchema } from "@/lib/validation/domain";
import {
  extractLast4Digits,
  generateTrackingNumber,
  hashVerificationSecret,
} from "@/lib/utils/tracking-code";
import { writeAuditLog } from "@/server/services/audit.service";

export async function GET(request: NextRequest) {
  try {
    const { user, supabase } = await getRequestAuth(request);
    const authed = requireAuth(user);
    const { page, limit, from, to } = parsePagination(request.nextUrl.searchParams);

    const { data, count, error } = await supabase
      .from("complaints")
      .select("id, tracking_number, title, category, status, ward_id, created_at, updated_at", {
        count: "exact",
      })
      .eq("citizen_id", authed.id)
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) {
      throw new ApiHttpError(
        500,
        "COMPLAINTS_FETCH_FAILED",
        "অভিযোগের তালিকা আনা যায়নি।",
        "Failed to fetch complaints."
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
    await assertIpNotBlocked(meta.ipAddress);
    const ipKey = meta.ipHash ?? meta.ipAddress ?? "unknown";
    await enforceRateLimit(`complaint_create:${ipKey}`, 5, 900, { lockSeconds: 900 });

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
      ipKey
    );

    const parsed = complaintCreateSchema.parse(rawBody);

    // Optional logged-in citizen identity (never trusted from request body).
    const { user } = await getRequestAuth(request);

    const phoneLast4 = extractLast4Digits(parsed.complainant_phone);
    const admin = createAdminSupabaseClient();

    let data: { id: string; tracking_number: string; status: string; created_at: string } | null = null;
    let trackingNumber = "";
    let lastError: { code?: string } | null = null;

    // Retry up to 3 times on rare tracking_number unique collision (23505).
    for (let attempt = 0; attempt < 3; attempt += 1) {
      trackingNumber = generateTrackingNumber("KJ");
      const verificationHash = hashVerificationSecret(trackingNumber, phoneLast4);

      const inserted = await admin
        .from("complaints")
        .insert({
          tracking_number: trackingNumber,
          verification_hash: verificationHash,
          citizen_id: user?.id ?? null,
          complainant_name: parsed.complainant_name,
          complainant_phone: parsed.complainant_phone,
          title: parsed.title,
          category: parsed.category,
          description: parsed.description,
          ward_id: parsed.ward_id,
          location_description: parsed.location_description,
          status: "SUBMITTED",
        })
        .select("id, tracking_number, status, created_at")
        .single();

      if (!inserted.error && inserted.data) {
        data = inserted.data;
        break;
      }
      lastError = inserted.error;
      if (inserted.error?.code !== "23505") break;
    }

    if (!data) {
      console.error("[complaint_create]", lastError);
      throw new ApiHttpError(
        500,
        "COMPLAINT_CREATE_FAILED",
        "অভিযোগ জমা দেওয়া যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।",
        "Failed to submit complaint."
      );
    }

    await admin.from("complaint_updates").insert({
      complaint_id: data.id,
      old_status: null,
      new_status: "SUBMITTED",
      note_bn: "অভিযোগটি সফলভাবে জমা হয়েছে এবং পর্যালোচনার অপেক্ষায় আছে।",
      is_public_note: true,
      updated_by: user?.id ?? null,
    });

    await writeAuditLog({
      actorId: user?.id ?? null,
      actorRoleCode: user?.role ?? "GUEST",
      action: "COMPLAINT_SUBMITTED",
      entityType: "complaints",
      entityId: data.id,
      newData: { tracking_number: trackingNumber, category: parsed.category, ward_id: parsed.ward_id },
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      requestId: meta.requestId,
    });

    return apiSuccess(
      {
        id: data.id,
        tracking_number: data.tracking_number,
        phone_last4: phoneLast4,
        status: data.status,
        created_at: data.created_at,
      },
      { status: 201 }
    );
  } catch (err) {
    return apiError(err);
  }
}
