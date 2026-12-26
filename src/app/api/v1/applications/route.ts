import { NextRequest } from "next/server";
import { apiError, apiSuccess, parsePagination } from "@/lib/api/response";
import { ApiHttpError } from "@/lib/api/errors";
import { enforceRateLimit, getClientIp, verifyCsrfOrigin } from "@/lib/api/security";
import { getRequestAuth, requireAuth } from "@/lib/auth/session";
import { applicationCreateSchema } from "@/lib/validation/domain";
import { generateTrackingNumber } from "@/lib/utils/tracking-code";

export async function GET(request: NextRequest) {
  try {
    const { user, supabase } = await getRequestAuth(request);
    const authed = requireAuth(user);
    const { page, limit, from, to } = parsePagination(request.nextUrl.searchParams);

    const { data, count, error } = await supabase
      .from("applications")
      .select(
        "id, tracking_number, service_id, ward_id, status, fee_status, submitted_at, decided_at, services(name_bn, slug)",
        { count: "exact" }
      )
      .eq("citizen_id", authed.id)
      .is("deleted_at", null)
      .order("submitted_at", { ascending: false })
      .range(from, to);

    if (error) {
      throw new ApiHttpError(
        500,
        "APPLICATIONS_FETCH_FAILED",
        "আবেদনের তালিকা আনা যায়নি।",
        "Failed to fetch applications."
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
    await enforceRateLimit(`app_create:${getClientIp(request)}`, 10, 900);

    const { user, supabase } = await getRequestAuth(request);
    const authed = requireAuth(user);

    const rawBody = await request.json().catch(() => {
      throw new ApiHttpError(400, "INVALID_JSON", "অনুরোধের তথ্য সঠিক নয়।", "Invalid JSON.");
    });
    const parsed = applicationCreateSchema.parse(rawBody);

    // Ensure service explicitly allows online applications.
    const { data: svc } = await supabase
      .from("services")
      .select("id, supports_online_application")
      .eq("id", parsed.service_id)
      .eq("is_active", true)
      .is("deleted_at", null)
      .maybeSingle();

    if (!svc || !svc.supports_online_application) {
      throw new ApiHttpError(
        400,
        "ONLINE_APP_NOT_ENABLED",
        "এই সেবাটির জন্য অনলাইন আবেদন এখনো চালু হয়নি। অনুগ্রহ করে সরাসরি ইউনিয়ন পরিষদ কার্যালয়ে যোগাযোগ করুন।",
        "Online application is not enabled for this service."
      );
    }

    const trackingNumber = generateTrackingNumber("AP");
    const { data, error } = await supabase
      .from("applications")
      .insert({
        tracking_number: trackingNumber,
        citizen_id: authed.id,
        service_id: parsed.service_id,
        ward_id: parsed.ward_id,
        applicant_name: parsed.applicant_name,
        applicant_phone: parsed.applicant_phone,
        form_data: parsed.form_data,
        status: "SUBMITTED",
      })
      .select("id, tracking_number, status, submitted_at")
      .single();

    if (error || !data) {
      throw new ApiHttpError(
        500,
        "APPLICATION_CREATE_FAILED",
        "আবেদন জমা দেওয়া যায়নি।",
        "Failed to submit application."
      );
    }

    return apiSuccess(data, { status: 201 });
  } catch (err) {
    return apiError(err);
  }
}
