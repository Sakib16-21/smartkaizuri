import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api/response";
import { ApiHttpError } from "@/lib/api/errors";
import { assertUuid, verifyCsrfOrigin } from "@/lib/api/security";
import { getRequestAuth, requireAuth } from "@/lib/auth/session";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    verifyCsrfOrigin(request);
    const id = assertUuid((await context.params).id, "নোটিফিকেশন আইডি");
    const { user, supabase } = await getRequestAuth(request);
    const authed = requireAuth(user);

    const { data, error } = await supabase
      .from("notifications")
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq("id", id)
      .eq("user_id", authed.id)
      .select("id, is_read, read_at")
      .maybeSingle();

    if (error || !data) {
      throw new ApiHttpError(
        404,
        "NOT_FOUND",
        "নোটিফিকেশনটি পাওয়া যায়নি।",
        "Notification not found."
      );
    }

    return apiSuccess(data);
  } catch (err) {
    return apiError(err);
  }
}
