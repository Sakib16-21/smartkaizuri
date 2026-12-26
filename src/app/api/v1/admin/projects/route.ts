import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api/response";
import { getAuditMeta, verifyCsrfOrigin } from "@/lib/api/security";
import { checkStaffMfaIfRequired, getRequestAuth, requirePermission } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { projectCreateSchema } from "@/lib/validation/domain";
import { ApiHttpError } from "@/lib/api/errors";
import { writeAuditLog } from "@/server/services/audit.service";

export async function POST(request: NextRequest) {
  try {
    verifyCsrfOrigin(request);
    const meta = getAuditMeta(request);
    const { user, supabase } = await getRequestAuth(request);
    const authed = requirePermission(user, PERMISSIONS.PROJECTS_MANAGE);
    await checkStaffMfaIfRequired(supabase, authed.role);

    const parsed = projectCreateSchema.parse(await request.json());
    const { data, error } = await supabase
      .from("development_projects")
      .insert({
        ...parsed,
        created_by: authed.id,
        updated_by: authed.id,
      })
      .select("id, title_bn, status, progress_percent, budget_is_verified, budget_approved_for_public, created_at")
      .single();

    if (error || !data) {
      throw new ApiHttpError(400, "CREATE_FAILED", "প্রকল্প যোগ করা যায়নি।", "Failed.");
    }

    await writeAuditLog({
      actorId: authed.id,
      actorRoleCode: authed.role,
      action: "PROJECT_CREATED",
      entityType: "development_projects",
      entityId: data.id,
      newData: data,
      ...meta,
    });

    return apiSuccess(data, { status: 201 });
  } catch (err) {
    return apiError(err);
  }
}
