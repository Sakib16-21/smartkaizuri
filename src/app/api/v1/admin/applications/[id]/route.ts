import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api/response";
import { assertUuid, getAuditMeta, verifyCsrfOrigin } from "@/lib/api/security";
import { checkStaffMfaIfRequired, getRequestAuth, requirePermission } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { applicationAdminUpdateSchema } from "@/lib/validation/domain";
import { ApiHttpError } from "@/lib/api/errors";
import { writeAuditLog } from "@/server/services/audit.service";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    verifyCsrfOrigin(request);
    const meta = getAuditMeta(request);
    const id = assertUuid((await context.params).id, "আবেদন আইডি");
    const { user, supabase } = await getRequestAuth(request);
    const authed = requirePermission(user, PERMISSIONS.APPLICATIONS_MANAGE);
    await checkStaffMfaIfRequired(supabase, authed.role);

    const parsed = applicationAdminUpdateSchema.parse(await request.json());

    const { data: existing } = await supabase
      .from("applications")
      .select("id, status")
      .eq("id", id)
      .is("deleted_at", null)
      .maybeSingle();

    if (!existing) {
      throw new ApiHttpError(404, "NOT_FOUND", "আবেদনটি পাওয়া যায়নি।", "Not found.");
    }

    const patch: Record<string, unknown> = {
      status: parsed.status,
      official_note_bn: parsed.note_bn,
    };
    if (parsed.fee_status) patch.fee_status = parsed.fee_status;
    if (["APPROVED", "READY_FOR_COLLECTION", "REJECTED"].includes(parsed.status)) {
      patch.decided_at = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from("applications")
      .update(patch)
      .eq("id", id)
      .select("id, tracking_number, status, fee_status, updated_at")
      .single();

    if (error || !data) {
      throw new ApiHttpError(400, "UPDATE_FAILED", "আবেদন হালনাগাদ করা যায়নি।", "Failed.");
    }

    await supabase.from("application_updates").insert({
      application_id: id,
      old_status: existing.status,
      new_status: parsed.status,
      note_bn: parsed.note_bn,
      is_public_note: parsed.is_public_note,
      updated_by: authed.id,
    });

    await writeAuditLog({
      actorId: authed.id,
      actorRoleCode: authed.role,
      action: "APPLICATION_UPDATED",
      entityType: "applications",
      entityId: id,
      oldData: { status: existing.status },
      newData: data,
      ...meta,
    });

    return apiSuccess(data);
  } catch (err) {
    return apiError(err);
  }
}
