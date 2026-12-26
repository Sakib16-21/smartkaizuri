import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api/response";
import { ApiHttpError } from "@/lib/api/errors";
import { assertUuid } from "@/lib/api/security";
import { getRequestAuth, requireAuth } from "@/lib/auth/session";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const id = assertUuid((await context.params).id, "আবেদন আইডি");
    const { user, supabase } = await getRequestAuth(request);
    requireAuth(user);

    const { data, error } = await supabase
      .from("applications")
      .select(
        "id, tracking_number, service_id, ward_id, applicant_name, status, fee_status, official_note_bn, submitted_at, decided_at, application_updates(id, new_status, note_bn, is_public_note, created_at)"
      )
      .eq("id", id)
      .is("deleted_at", null)
      .maybeSingle();

    if (error || !data) {
      throw new ApiHttpError(
        404,
        "NOT_FOUND",
        "আবেদনটি পাওয়া যায়নি।",
        "Application not found."
      );
    }

    return apiSuccess(data);
  } catch (err) {
    return apiError(err);
  }
}
