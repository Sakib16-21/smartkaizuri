import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api/response";
import { ApiHttpError } from "@/lib/api/errors";
import { assertUuid, getAuditMeta, verifyCsrfOrigin } from "@/lib/api/security";
import { checkStaffMfaIfRequired, getRequestAuth, requireAuth } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { noticeUpdateSchema } from "@/lib/validation/domain";
import { writeAuditLog } from "@/server/services/audit.service";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    verifyCsrfOrigin(request);
    const meta = getAuditMeta(request);
    const id = assertUuid((await context.params).id, "নোটিশ আইডি");
    const { user, supabase } = await getRequestAuth(request);
    const authed = requireAuth(user);
    await checkStaffMfaIfRequired(supabase, authed.role);

    const parsed = noticeUpdateSchema.parse(await request.json());
    const canPublish =
      authed.role === "SUPER_ADMIN" ||
      authed.permissions.includes(PERMISSIONS.NOTICES_PUBLISH);

    if (parsed.status === "PUBLISHED" && !canPublish) {
      throw new ApiHttpError(
        403,
        "FORBIDDEN",
        "নোটিশ প্রকাশ করার অনুমতি আপনার নেই। অনুমোদনের জন্য পাঠান।",
        "Publish permission required."
      );
    }

    const patch: Record<string, unknown> = { ...parsed };
    if (parsed.status === "PUBLISHED") {
      patch.approved_by = authed.id;
      patch.published_at = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from("notices")
      .update(patch)
      .eq("id", id)
      .select("id, title_bn, status, is_important, published_at, updated_at")
      .single();

    if (error || !data) {
      throw new ApiHttpError(400, "UPDATE_FAILED", "নোটিশ হালনাগাদ করা যায়নি।", "Failed to update notice.");
    }

    await writeAuditLog({
      actorId: authed.id,
      actorRoleCode: authed.role,
      action: "NOTICE_UPDATED",
      entityType: "notices",
      entityId: id,
      newData: data,
      ...meta,
    });

    return apiSuccess(data);
  } catch (err) {
    return apiError(err);
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    verifyCsrfOrigin(request);
    const meta = getAuditMeta(request);
    const id = assertUuid((await context.params).id, "নোটিশ আইডি");
    const { user, supabase } = await getRequestAuth(request);
    const authed = requireAuth(user);
    await checkStaffMfaIfRequired(supabase, authed.role);

    if (
      authed.role !== "SUPER_ADMIN" &&
      !authed.permissions.includes(PERMISSIONS.NOTICES_PUBLISH)
    ) {
      throw new ApiHttpError(403, "FORBIDDEN", "নোটিশ মুছে ফেলার অনুমতি নেই।", "Forbidden.");
    }

    const { error } = await supabase
      .from("notices")
      .update({ deleted_at: new Date().toISOString(), status: "ARCHIVED" })
      .eq("id", id);

    if (error) {
      throw new ApiHttpError(400, "DELETE_FAILED", "নোটিশ সরানো যায়নি।", "Failed to archive notice.");
    }

    await writeAuditLog({
      actorId: authed.id,
      actorRoleCode: authed.role,
      action: "NOTICE_SOFT_DELETED",
      entityType: "notices",
      entityId: id,
      ...meta,
    });

    return apiSuccess({ id, deleted: true });
  } catch (err) {
    return apiError(err);
  }
}
