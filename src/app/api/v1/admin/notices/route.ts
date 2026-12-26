import { NextRequest } from "next/server";
import { apiError, apiSuccess, parsePagination } from "@/lib/api/response";
import { ApiHttpError } from "@/lib/api/errors";
import { getAuditMeta, verifyCsrfOrigin } from "@/lib/api/security";
import {
  checkStaffMfaIfRequired,
  getRequestAuth,
  requireAuth,
  requirePermission,
} from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { noticeCreateSchema } from "@/lib/validation/domain";
import { writeAuditLog } from "@/server/services/audit.service";

export async function GET(request: NextRequest) {
  try {
    const { user, supabase } = await getRequestAuth(request);
    const authed = requirePermission(user, PERMISSIONS.NOTICES_READ_ALL);
    await checkStaffMfaIfRequired(supabase, authed.role);
    const { page, limit, from, to } = parsePagination(request.nextUrl.searchParams);

    const { data, count, error } = await supabase
      .from("notices")
      .select("id, title_bn, category, status, is_important, published_at, expires_at, created_at", {
        count: "exact",
      })
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) {
      throw new ApiHttpError(500, "FETCH_FAILED", "নোটিশ তালিকা আনা যায়নি।", "Failed to load notices.");
    }
    const total = count ?? 0;
    return apiSuccess(data ?? [], {
      meta: { page, limit, total, hasNextPage: page * limit < total },
    });
  } catch (err) {
    return apiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    verifyCsrfOrigin(request);
    const meta = getAuditMeta(request);
    const { user, supabase } = await getRequestAuth(request);
    const authed = requireAuth(user);
    await checkStaffMfaIfRequired(supabase, authed.role);

    const canCreate =
      authed.role === "SUPER_ADMIN" ||
      authed.permissions.includes(PERMISSIONS.NOTICES_CREATE) ||
      authed.permissions.includes(PERMISSIONS.NOTICES_CREATE_WARD);
    if (!canCreate) {
      throw new ApiHttpError(403, "FORBIDDEN", "নোটিশ তৈরির অনুমতি নেই।", "Forbidden.");
    }

    const parsed = noticeCreateSchema.parse(await request.json());
    const canPublish =
      authed.role === "SUPER_ADMIN" ||
      authed.permissions.includes(PERMISSIONS.NOTICES_PUBLISH);

    const finalStatus =
      parsed.status === "PUBLISHED" && !canPublish ? "PENDING_APPROVAL" : parsed.status;

    const { data, error } = await supabase
      .from("notices")
      .insert({
        ...parsed,
        status: finalStatus,
        author_id: authed.id,
        approved_by: finalStatus === "PUBLISHED" ? authed.id : null,
        published_at: finalStatus === "PUBLISHED" ? new Date().toISOString() : null,
        is_placeholder: false,
      })
      .select("id, title_bn, status, is_important, published_at, created_at")
      .single();

    if (error || !data) {
      throw new ApiHttpError(400, "CREATE_FAILED", "নোটিশ তৈরি করা যায়নি।", "Failed to create notice.");
    }

    await writeAuditLog({
      actorId: authed.id,
      actorRoleCode: authed.role,
      action: "NOTICE_CREATED",
      entityType: "notices",
      entityId: data.id,
      newData: data,
      ...meta,
    });

    return apiSuccess(data, { status: 201 });
  } catch (err) {
    return apiError(err);
  }
}
