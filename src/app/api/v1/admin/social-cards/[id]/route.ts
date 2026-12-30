import { NextRequest } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api/response";
import { ApiHttpError } from "@/lib/api/errors";
import { assertUuid, getAuditMeta, verifyCsrfOrigin } from "@/lib/api/security";
import {
  checkStaffMfaIfRequired,
  getRequestAuth,
  requireRole,
} from "@/lib/auth/session";
import { writeAuditLog } from "@/server/services/audit.service";

const patchSchema = z.object({
  status: z.enum(["ACTIVE", "PENDING", "SUSPENDED"]).optional(),
  is_public: z.boolean().optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    verifyCsrfOrigin(request);
    const meta = getAuditMeta(request);
    const { id } = await context.params;
    assertUuid(id, "কার্ডধারী আইডি");

    const { user, supabase } = await getRequestAuth(request);
    const authed = requireRole(user, ["SUPER_ADMIN", "CHAIRMAN", "SECRETARY"]);
    await checkStaffMfaIfRequired(supabase, authed.role);

    const parsed = patchSchema.parse(await request.json());

    const { data, error } = await supabase
      .from("social_card_beneficiaries")
      .update(parsed)
      .eq("id", id)
      .select("id, status, is_public")
      .single();

    if (error || !data) {
      throw new ApiHttpError(
        404,
        "NOT_FOUND",
        "কার্ডধারীর তথ্য পাওয়া যায়নি।",
        "Beneficiary not found."
      );
    }

    await writeAuditLog({
      actorId: authed.id,
      actorRoleCode: authed.role,
      action: "SOCIAL_CARD_BENEFICIARY_UPDATED",
      entityType: "social_card_beneficiaries",
      entityId: id,
      newData: parsed,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      requestId: meta.requestId,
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
    const { id } = await context.params;
    assertUuid(id, "কার্ডধারী আইডি");

    const { user, supabase } = await getRequestAuth(request);
    const authed = requireRole(user, ["SUPER_ADMIN", "CHAIRMAN", "SECRETARY"]);
    await checkStaffMfaIfRequired(supabase, authed.role);

    const { error } = await supabase
      .from("social_card_beneficiaries")
      .delete()
      .eq("id", id);

    if (error) {
      throw new ApiHttpError(
        500,
        "DELETE_FAILED",
        "তথ্যটি মুছে ফেলা যায়নি।",
        "Failed to delete beneficiary."
      );
    }

    await writeAuditLog({
      actorId: authed.id,
      actorRoleCode: authed.role,
      action: "SOCIAL_CARD_BENEFICIARY_DELETED",
      entityType: "social_card_beneficiaries",
      entityId: id,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      requestId: meta.requestId,
    });

    return apiSuccess({ deleted: true });
  } catch (err) {
    return apiError(err);
  }
}
