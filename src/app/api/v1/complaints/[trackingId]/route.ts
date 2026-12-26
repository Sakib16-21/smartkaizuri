import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api/response";
import { ApiHttpError } from "@/lib/api/errors";
import { getRequestAuth, requireAuth } from "@/lib/auth/session";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ trackingId: string }> }
) {
  try {
    const { trackingId } = await context.params;
    const { user, supabase } = await getRequestAuth(request);
    const authed = requireAuth(user);

    // RLS guarantees citizens can read only their own complaints; staff read per permission.
    const { data: complaint, error } = await supabase
      .from("complaints")
      .select(
        "id, tracking_number, title, category, description, ward_id, location_description, status, priority, created_at, updated_at, complaint_updates(id, new_status, note_bn, is_public_note, created_at)"
      )
      .eq("tracking_number", trackingId.toUpperCase())
      .is("deleted_at", null)
      .maybeSingle();

    if (error || !complaint) {
      throw new ApiHttpError(
        404,
        "NOT_FOUND",
        "অভিযোগটি পাওয়া যায়নি অথবা দেখার অনুমতি নেই।",
        "Complaint not found."
      );
    }

    // Extra defense-in-depth: hide internal notes from citizens.
    const rawUpdates =
      (complaint as { complaint_updates?: { is_public_note: boolean }[] }).complaint_updates ?? [];
    const filteredUpdates =
      authed.role === "CITIZEN"
        ? rawUpdates.filter((u) => u.is_public_note)
        : rawUpdates;

    return apiSuccess({ ...complaint, complaint_updates: filteredUpdates });
  } catch (err) {
    return apiError(err);
  }
}
