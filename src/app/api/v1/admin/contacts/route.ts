import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api/response";
import { getAuditMeta, verifyCsrfOrigin } from "@/lib/api/security";
import { checkStaffMfaIfRequired, getRequestAuth, requirePermission } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { contactCreateSchema } from "@/lib/validation/domain";
import { ApiHttpError } from "@/lib/api/errors";
import { writeAuditLog } from "@/server/services/audit.service";

export async function POST(request: NextRequest) {
  try {
    verifyCsrfOrigin(request);
    const meta = getAuditMeta(request);
    const { user, supabase } = await getRequestAuth(request);
    const authed = requirePermission(user, PERMISSIONS.CONTACTS_MANAGE);
    await checkStaffMfaIfRequired(supabase, authed.role);

    const parsed = contactCreateSchema.parse(await request.json());
    const { data, error } = await supabase
      .from("emergency_contacts")
      .insert({ ...parsed, updated_by: authed.id })
      .select("id, title_bn, phone, is_verified, is_public")
      .single();

    if (error || !data) {
      throw new ApiHttpError(400, "CREATE_FAILED", "জরুরি নম্বর সংরক্ষণ হয়নি।", "Failed.");
    }

    await writeAuditLog({
      actorId: authed.id,
      actorRoleCode: authed.role,
      action: "CONTACT_CREATED",
      entityType: "emergency_contacts",
      entityId: data.id,
      newData: data,
      ...meta,
    });

    return apiSuccess(data, { status: 201 });
  } catch (err) {
    return apiError(err);
  }
}
