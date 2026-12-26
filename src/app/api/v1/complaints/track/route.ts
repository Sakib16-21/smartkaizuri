import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api/response";
import { ApiHttpError } from "@/lib/api/errors";
import { enforceRateLimit, getClientIp } from "@/lib/api/security";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { complaintTrackSchema } from "@/lib/validation/domain";
import { verifyTrackingSecret } from "@/lib/utils/tracking-code";

/**
 * Privacy-safe guest complaint tracking lookup.
 * Uses POST so tracking number / last-4 verification digits never enter GET URL logs.
 * NEVER returns complainant name, phone number, or private internal notes.
 */
export async function POST(request: NextRequest) {
  try {
    await enforceRateLimit(`complaint_track:${getClientIp(request)}`, 10, 900);

    if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      throw new ApiHttpError(
        503,
        "SERVICE_UNCONFIGURED",
        "ডাটাবেস সংযোগ এখনো সম্পন্ন হয়নি।",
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
    const parsed = complaintTrackSchema.parse(rawBody);

    const admin = createAdminSupabaseClient();
    const { data: complaint } = await admin
      .from("complaints")
      .select("id, tracking_number, verification_hash, category, status, created_at, updated_at")
      .eq("tracking_number", parsed.tracking_number)
      .is("deleted_at", null)
      .maybeSingle();

    const invalidErr = new ApiHttpError(
      404,
      "TRACKING_NOT_FOUND",
      "অভিযোগের নম্বর বা মোবাইল নম্বরের শেষ ৪ সংখ্যা সঠিক নয়।",
      "Complaint not found or verification failed."
    );

    if (!complaint) throw invalidErr;

    const ok = verifyTrackingSecret(
      parsed.tracking_number,
      parsed.phone_last4,
      complaint.verification_hash
    );
    if (!ok) throw invalidErr;

    const { data: updates } = await admin
      .from("complaint_updates")
      .select("id, new_status, note_bn, created_at")
      .eq("complaint_id", complaint.id)
      .eq("is_public_note", true)
      .order("created_at", { ascending: true });

    return apiSuccess({
      tracking_number: complaint.tracking_number,
      category: complaint.category,
      status: complaint.status,
      created_at: complaint.created_at,
      updated_at: complaint.updated_at,
      updates: updates ?? [],
    });
  } catch (err) {
    return apiError(err);
  }
}
