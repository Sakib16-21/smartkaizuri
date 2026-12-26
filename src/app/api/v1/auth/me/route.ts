import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api/response";
import { enforceRateLimit, getClientIp, verifyCsrfOrigin } from "@/lib/api/security";
import { getRequestAuth, requireAuth } from "@/lib/auth/session";
import { profileUpdateSchema } from "@/lib/validation/auth";
import { ApiHttpError } from "@/lib/api/errors";

export async function GET(request: NextRequest) {
  try {
    const { user } = await getRequestAuth(request);
    const authed = requireAuth(user);
    return apiSuccess(authed);
  } catch (err) {
    return apiError(err);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    verifyCsrfOrigin(request);
    await enforceRateLimit(`profile_update:${getClientIp(request)}`, 20, 60);

    const { user, supabase } = await getRequestAuth(request);
    const authed = requireAuth(user);

    const rawBody = await request.json().catch(() => {
      throw new ApiHttpError(
        400,
        "INVALID_JSON",
        "অনুরোধের তথ্য সঠিক নয়।",
        "Invalid JSON payload."
      );
    });

    const parsed = profileUpdateSchema.parse(rawBody);

    const { data, error } = await supabase
      .from("profiles")
      .update(parsed)
      .eq("id", authed.id)
      .select(
        "id, ward_id, full_name_bn, full_name_en, phone, designation_bn, preferred_locale, updated_at"
      )
      .single();

    if (error) {
      throw new ApiHttpError(
        400,
        "PROFILE_UPDATE_FAILED",
        "প্রোফাইল হালনাগাদ করা যায়নি।",
        "Failed to update profile."
      );
    }

    return apiSuccess(data);
  } catch (err) {
    return apiError(err);
  }
}
