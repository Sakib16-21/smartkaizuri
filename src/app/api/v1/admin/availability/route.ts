import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api/response";
import { ApiHttpError } from "@/lib/api/errors";
import { getAuditMeta, verifyCsrfOrigin } from "@/lib/api/security";
import { checkStaffMfaIfRequired, getRequestAuth, requireAuth } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { availabilityUpdateSchema } from "@/lib/validation/domain";
import { writeAuditLog } from "@/server/services/audit.service";

export async function PATCH(request: NextRequest) {
  try {
    verifyCsrfOrigin(request);
    const meta = getAuditMeta(request);
    const { user, supabase } = await getRequestAuth(request);
    const authed = requireAuth(user);
    await checkStaffMfaIfRequired(supabase, authed.role);

    const canAny =
      authed.role === "SUPER_ADMIN" ||
      authed.permissions.includes(PERMISSIONS.AVAILABILITY_UPDATE_ANY);
    const canOwn = authed.permissions.includes(PERMISSIONS.AVAILABILITY_UPDATE_OWN);
    if (!canAny && !canOwn) {
      throw new ApiHttpError(403, "FORBIDDEN", "উপস্থিতি হালনাগাদের অনুমতি নেই।", "Forbidden.");
    }

    const parsed = availabilityUpdateSchema.parse(await request.json());

    const { data, error } = await supabase
      .from("availability")
      .update({
        status: parsed.status,
        status_note_bn: parsed.status_note_bn ?? null,
        expected_return_at: parsed.expected_return_at ?? null,
        updated_by: authed.id,
      })
      .eq("representative_id", parsed.representative_id)
      .select("id, representative_id, status, status_note_bn, expected_return_at, updated_at")
      .single();

    if (error || !data) {
      throw new ApiHttpError(
        403,
        "AVAILABILITY_UPDATE_FAILED",
        "উপস্থিতি হালনাগাদ করা যায়নি।",
        "Failed to update availability."
      );
    }

    await writeAuditLog({
      actorId: authed.id,
      actorRoleCode: authed.role,
      action: "AVAILABILITY_UPDATED",
      entityType: "availability",
      entityId: data.id,
      newData: data,
      ...meta,
    });

    return apiSuccess(data);
  } catch (err) {
    return apiError(err);
  }
}
