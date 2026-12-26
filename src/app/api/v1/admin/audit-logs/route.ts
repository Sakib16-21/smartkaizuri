import { NextRequest } from "next/server";
import { apiError, apiSuccess, parsePagination } from "@/lib/api/response";
import { getRequestAuth, requirePermission } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { ApiHttpError } from "@/lib/api/errors";

export async function GET(request: NextRequest) {
  try {
    const { user, supabase } = await getRequestAuth(request);
    requirePermission(user, PERMISSIONS.AUDIT_VIEW);
    const { page, limit, from, to } = parsePagination(request.nextUrl.searchParams);

    const { data, count, error } = await supabase
      .from("audit_logs")
      .select("id, actor_id, actor_role_code, action, entity_type, entity_id, old_data, new_data, ip_address, created_at", {
        count: "exact",
      })
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) {
      throw new ApiHttpError(500, "FETCH_FAILED", "অডিট লগ আনা যায়নি।", "Failed.");
    }
    const total = count ?? 0;
    return apiSuccess(data ?? [], {
      meta: { page, limit, total, hasNextPage: page * limit < total },
    });
  } catch (err) {
    return apiError(err);
  }
}
