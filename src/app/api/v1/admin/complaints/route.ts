import { NextRequest } from "next/server";
import { apiError, apiSuccess, parsePagination } from "@/lib/api/response";
import { ApiHttpError } from "@/lib/api/errors";
import { getRequestAuth, requireAuth } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";

export async function GET(request: NextRequest) {
  try {
    const { user, supabase } = await getRequestAuth(request);
    const authed = requireAuth(user);

    const canAll =
      authed.role === "SUPER_ADMIN" ||
      authed.permissions.includes(PERMISSIONS.COMPLAINTS_VIEW_ALL);
    const canAssigned = authed.permissions.includes(PERMISSIONS.COMPLAINTS_VIEW_ASSIGNED);
    if (!canAll && !canAssigned) {
      throw new ApiHttpError(403, "FORBIDDEN", "অভিযোগ দেখার অনুমতি নেই।", "Forbidden.");
    }

    const { page, limit, from, to } = parsePagination(request.nextUrl.searchParams);
    let query = supabase
      .from("complaints")
      .select(
        "id, tracking_number, title, category, ward_id, location_description, status, priority, assigned_to, created_at, updated_at",
        { count: "exact" }
      )
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .range(from, to);

    if (!canAll && canAssigned) {
      query = query.eq("assigned_to", authed.id);
    }

    const { data, count, error } = await query;
    if (error) {
      throw new ApiHttpError(500, "FETCH_FAILED", "অভিযোগ তালিকা আনা যায়নি।", "Failed.");
    }

    const total = count ?? 0;
    return apiSuccess(data ?? [], {
      meta: { page, limit, total, hasNextPage: page * limit < total },
    });
  } catch (err) {
    return apiError(err);
  }
}
