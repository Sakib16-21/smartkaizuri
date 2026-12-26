import { NextRequest } from "next/server";
import { apiError, apiSuccess, parsePagination } from "@/lib/api/response";
import { getRequestAuth, requireAuth } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { ApiHttpError } from "@/lib/api/errors";

export async function GET(request: NextRequest) {
  try {
    const { user, supabase } = await getRequestAuth(request);
    const authed = requireAuth(user);
    const allowed =
      authed.role === "SUPER_ADMIN" ||
      authed.permissions.includes(PERMISSIONS.APPLICATIONS_VIEW_ALL) ||
      authed.permissions.includes(PERMISSIONS.APPLICATIONS_MANAGE);
    if (!allowed) {
      throw new ApiHttpError(403, "FORBIDDEN", "আবেদন দেখার অনুমতি নেই।", "Forbidden.");
    }

    const { page, limit, from, to } = parsePagination(request.nextUrl.searchParams);
    const { data, count, error } = await supabase
      .from("applications")
      .select("id, tracking_number, applicant_name, status, fee_status, submitted_at, services(name_bn)", {
        count: "exact",
      })
      .is("deleted_at", null)
      .order("submitted_at", { ascending: false })
      .range(from, to);

    if (error) {
      throw new ApiHttpError(500, "FETCH_FAILED", "আবেদন তালিকা আনা যায়নি।", "Failed.");
    }
    const total = count ?? 0;
    return apiSuccess(data ?? [], {
      meta: { page, limit, total, hasNextPage: page * limit < total },
    });
  } catch (err) {
    return apiError(err);
  }
}
