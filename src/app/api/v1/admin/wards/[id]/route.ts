import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api/response";
import { assertUuid, getAuditMeta, verifyCsrfOrigin } from "@/lib/api/security";
import { checkStaffMfaIfRequired, getRequestAuth, requirePermission } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { wardUpdateSchema } from "@/lib/validation/domain";
import { ApiHttpError } from "@/lib/api/errors";
import { writeAuditLog } from "@/server/services/audit.service";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    verifyCsrfOrigin(request);
    const meta = getAuditMeta(request);
    const id = assertUuid((await context.params).id, "ওয়ার্ড আইডি");
    const { user, supabase } = await getRequestAuth(request);
    const authed = requirePermission(user, PERMISSIONS.WARDS_MANAGE);
    await checkStaffMfaIfRequired(supabase, authed.role);

    const parsed = wardUpdateSchema.parse(await request.json());
    const { data, error } = await supabase
      .from("wards")
      .update(parsed)
      .eq("id", id)
      .select("id, ward_number, name_bn, boundary_note_bn, updated_at")
      .single();

    if (error || !data) {
      throw new ApiHttpError(400, "UPDATE_FAILED", "ওয়ার্ড তথ্য হালনাগাদ করা যায়নি।", "Failed.");
    }

    await writeAuditLog({
      actorId: authed.id,
      actorRoleCode: authed.role,
      action: "WARD_UPDATED",
      entityType: "wards",
      entityId: id,
      newData: data,
      ...meta,
    });

    return apiSuccess(data);
  } catch (err) {
    return apiError(err);
  }
}
