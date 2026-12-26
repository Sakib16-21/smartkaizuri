import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api/response";
import { assertUuid, getAuditMeta, verifyCsrfOrigin } from "@/lib/api/security";
import { checkStaffMfaIfRequired, getRequestAuth, requirePermission } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { projectUpdateSchema } from "@/lib/validation/domain";
import { ApiHttpError } from "@/lib/api/errors";
import { writeAuditLog } from "@/server/services/audit.service";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    verifyCsrfOrigin(request);
    const meta = getAuditMeta(request);
    const id = assertUuid((await context.params).id, "প্রকল্প আইডি");
    const { user, supabase } = await getRequestAuth(request);
    const authed = requirePermission(user, PERMISSIONS.PROJECTS_MANAGE);
    await checkStaffMfaIfRequired(supabase, authed.role);

    const parsed = projectUpdateSchema.parse(await request.json());
    const { data, error } = await supabase
      .from("development_projects")
      .update({ ...parsed, updated_by: authed.id })
      .eq("id", id)
      .select("id, title_bn, status, progress_percent, budget_is_verified, budget_approved_for_public, updated_at")
      .single();

    if (error || !data) {
      throw new ApiHttpError(400, "UPDATE_FAILED", "প্রকল্প হালনাগাদ করা যায়নি।", "Failed.");
    }

    await writeAuditLog({
      actorId: authed.id,
      actorRoleCode: authed.role,
      action: "PROJECT_UPDATED",
      entityType: "development_projects",
      entityId: id,
      newData: data,
      ...meta,
    });

    return apiSuccess(data);
  } catch (err) {
    return apiError(err);
  }
}
