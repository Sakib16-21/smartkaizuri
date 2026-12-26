import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api/response";
import { getAuditMeta, verifyCsrfOrigin } from "@/lib/api/security";
import { checkStaffMfaIfRequired, getRequestAuth, requirePermission } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { userRoleUpdateSchema } from "@/lib/validation/domain";
import { ApiHttpError } from "@/lib/api/errors";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { writeAuditLog } from "@/server/services/audit.service";

export async function GET(request: NextRequest) {
  try {
    const { user, supabase } = await getRequestAuth(request);
    const authed = requirePermission(user, PERMISSIONS.USERS_MANAGE);
    await checkStaffMfaIfRequired(supabase, authed.role);

    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name_bn, designation_bn, ward_id, is_active, created_at, roles(code, name_bn)")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      throw new ApiHttpError(500, "FETCH_FAILED", "ব্যবহারকারী তালিকা আনা যায়নি।", "Failed.");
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
    const authed = requirePermission(user, PERMISSIONS.USERS_MANAGE);
    await checkStaffMfaIfRequired(supabase, authed.role);

    const parsed = userRoleUpdateSchema.parse(await request.json());
    const admin = createAdminSupabaseClient();

    const { data: role } = await admin
      .from("roles")
      .select("id")
      .eq("code", parsed.role_code)
      .single();

    if (!role) {
      throw new ApiHttpError(400, "INVALID_ROLE", "রোল পাওয়া যায়নি।", "Role not found.");
    }

    const patch: Record<string, unknown> = { role_id: role.id };
    if (parsed.ward_id !== undefined) patch.ward_id = parsed.ward_id;
    if (parsed.designation_bn !== undefined) patch.designation_bn = parsed.designation_bn;
    if (parsed.is_active !== undefined) patch.is_active = parsed.is_active;

    const { data, error } = await admin
      .from("profiles")
      .update(patch)
      .eq("id", parsed.user_id)
      .select("id, role_id, ward_id, designation_bn, is_active, updated_at")
      .single();

    if (error || !data) {
      throw new ApiHttpError(400, "UPDATE_FAILED", "ব্যবহারকারীর ভূমিকা পরিবর্তন করা যায়নি।", "Failed.");
    }

    await writeAuditLog({
      actorId: authed.id,
      actorRoleCode: authed.role,
      action: "USER_ROLE_UPDATED",
      entityType: "profiles",
      entityId: parsed.user_id,
      newData: { role_code: parsed.role_code, ward_id: parsed.ward_id, is_active: parsed.is_active },
      ...meta,
    });

    return apiSuccess(data);
  } catch (err) {
    return apiError(err);
  }
}
