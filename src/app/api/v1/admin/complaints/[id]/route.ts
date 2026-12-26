import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api/response";
import { ApiHttpError } from "@/lib/api/errors";
import { assertUuid, getAuditMeta, verifyCsrfOrigin } from "@/lib/api/security";
import { checkStaffMfaIfRequired, getRequestAuth, requireAuth } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { complaintAdminUpdateSchema } from "@/lib/validation/domain";
import { writeAuditLog } from "@/server/services/audit.service";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    verifyCsrfOrigin(request);
    const meta = getAuditMeta(request);
    const id = assertUuid((await context.params).id, "অভিযোগ আইডি");
    const { user, supabase } = await getRequestAuth(request);
    const authed = requireAuth(user);
    await checkStaffMfaIfRequired(supabase, authed.role);

    const canUpdateAny =
      authed.role === "SUPER_ADMIN" ||
      authed.permissions.includes(PERMISSIONS.COMPLAINTS_UPDATE_ALL) ||
      authed.permissions.includes(PERMISSIONS.COMPLAINTS_ASSIGN);
    const canUpdateAssigned = authed.permissions.includes(
      PERMISSIONS.COMPLAINTS_UPDATE_ASSIGNED
    );

    if (!canUpdateAny && !canUpdateAssigned) {
      throw new ApiHttpError(403, "FORBIDDEN", "অভিযোগ হালনাগাদের অনুমতি নেই।", "Forbidden.");
    }

    const parsed = complaintAdminUpdateSchema.parse(await request.json());

    const { data: existing } = await supabase
      .from("complaints")
      .select("id, status")
      .eq("id", id)
      .is("deleted_at", null)
      .maybeSingle();

    if (!existing) {
      throw new ApiHttpError(404, "NOT_FOUND", "অভিযোগটি পাওয়া যায়নি।", "Not found.");
    }

    const patch: Record<string, unknown> = {};
    if (parsed.status) patch.status = parsed.status;
    if (parsed.priority && canUpdateAny) patch.priority = parsed.priority;
    if (
      parsed.assigned_to !== undefined &&
      (authed.role === "SUPER_ADMIN" || authed.permissions.includes(PERMISSIONS.COMPLAINTS_ASSIGN))
    ) {
      patch.assigned_to = parsed.assigned_to;
    }
    if (
      parsed.assigned_ward_id !== undefined &&
      (authed.role === "SUPER_ADMIN" || authed.permissions.includes(PERMISSIONS.COMPLAINTS_ASSIGN))
    ) {
      patch.assigned_ward_id = parsed.assigned_ward_id;
    }
    if (parsed.rejected_reason_bn !== undefined) {
      patch.rejected_reason_bn = parsed.rejected_reason_bn;
    }
    if (parsed.status === "RESOLVED") {
      patch.resolved_at = new Date().toISOString();
    }

    const { data: updated, error } = await supabase
      .from("complaints")
      .update(patch)
      .eq("id", id)
      .select("id, tracking_number, status, priority, assigned_to, updated_at")
      .single();

    if (error || !updated) {
      throw new ApiHttpError(400, "UPDATE_FAILED", "অভিযোগ হালনাগাদ করা যায়নি।", "Failed.");
    }

    if (parsed.note_bn) {
      await supabase.from("complaint_updates").insert({
        complaint_id: id,
        old_status: existing.status,
        new_status: parsed.status ?? existing.status,
        note_bn: parsed.note_bn,
        is_public_note: parsed.is_public_note,
        updated_by: authed.id,
      });
    }

    await writeAuditLog({
      actorId: authed.id,
      actorRoleCode: authed.role,
      action: "COMPLAINT_UPDATED",
      entityType: "complaints",
      entityId: id,
      oldData: { status: existing.status },
      newData: updated,
      ...meta,
    });

    return apiSuccess(updated);
  } catch (err) {
    return apiError(err);
  }
}
