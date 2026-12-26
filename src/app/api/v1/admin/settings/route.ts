import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api/response";
import { getAuditMeta, verifyCsrfOrigin } from "@/lib/api/security";
import { checkStaffMfaIfRequired, getRequestAuth, requirePermission } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { settingUpdateSchema } from "@/lib/validation/domain";
import { ApiHttpError } from "@/lib/api/errors";
import { writeAuditLog } from "@/server/services/audit.service";

export async function GET(request: NextRequest) {
  try {
    const { user, supabase } = await getRequestAuth(request);
    const authed = requirePermission(user, PERMISSIONS.SETTINGS_MANAGE);
    await checkStaffMfaIfRequired(supabase, authed.role);

    const { data, error } = await supabase
      .from("system_settings")
      .select("key, value, category, is_public, description_bn, updated_at")
      .order("key", { ascending: true });

    if (error) {
      throw new ApiHttpError(500, "FETCH_FAILED", "সেটিংস আনা যায়নি।", "Failed.");
    }
    return apiSuccess(data ?? []);
  } catch (err) {
    return apiError(err);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    verifyCsrfOrigin(request);
    const meta = getAuditMeta(request);
    const { user, supabase } = await getRequestAuth(request);
    const authed = requirePermission(user, PERMISSIONS.SETTINGS_MANAGE);
    await checkStaffMfaIfRequired(supabase, authed.role);

    const parsed = settingUpdateSchema.parse(await request.json());
    const { data, error } = await supabase
      .from("system_settings")
      .upsert({
        key: parsed.key,
        value: parsed.value,
        ...(parsed.is_public !== undefined ? { is_public: parsed.is_public } : {}),
        ...(parsed.description_bn !== undefined
          ? { description_bn: parsed.description_bn }
          : {}),
        updated_by: authed.id,
      })
      .select("key, value, is_public, updated_at")
      .single();

    if (error || !data) {
      throw new ApiHttpError(400, "UPDATE_FAILED", "সেটিংস সংরক্ষণ হয়নি।", "Failed.");
    }

    await writeAuditLog({
      actorId: authed.id,
      actorRoleCode: authed.role,
      action: "SETTING_UPDATED",
      entityType: "system_settings",
      entityId: parsed.key,
      newData: data,
      ...meta,
    });

    return apiSuccess(data);
  } catch (err) {
    return apiError(err);
  }
}
