import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api/response";
import { enforceRateLimit, getClientIp, verifyCsrfOrigin } from "@/lib/api/security";
import { getRequestAuth, requireAuth } from "@/lib/auth/session";
import { deviceTokenSchema } from "@/lib/validation/auth";
import { ApiHttpError } from "@/lib/api/errors";

/**
 * Push notification token registration endpoint for future React Native / Expo Android app.
 */
export async function POST(request: NextRequest) {
  try {
    verifyCsrfOrigin(request);
    await enforceRateLimit(`device_token:${getClientIp(request)}`, 15, 60);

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

    const parsed = deviceTokenSchema.parse(rawBody);

    const { data, error } = await supabase
      .from("device_tokens")
      .upsert(
        {
          user_id: authed.id,
          platform: parsed.platform,
          push_token: parsed.push_token,
          device_label: parsed.device_label ?? null,
          is_active: true,
          last_seen_at: new Date().toISOString(),
        },
        { onConflict: "push_token" }
      )
      .select("id, platform, is_active, last_seen_at")
      .single();

    if (error) {
      throw new ApiHttpError(
        400,
        "TOKEN_SAVE_FAILED",
        "ডিভাইস তথ্য সংরক্ষণ করা যায়নি।",
        "Failed to save device token."
      );
    }

    return apiSuccess(data, { status: 201 });
  } catch (err) {
    return apiError(err);
  }
}
