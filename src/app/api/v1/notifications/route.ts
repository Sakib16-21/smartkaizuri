import { NextRequest } from "next/server";
import { apiError, apiSuccess, parsePagination } from "@/lib/api/response";
import { ApiHttpError } from "@/lib/api/errors";
import { getRequestAuth, requireAuth } from "@/lib/auth/session";

export async function GET(request: NextRequest) {
  try {
    const { user, supabase } = await getRequestAuth(request);
    const authed = requireAuth(user);
    const { page, limit, from, to } = parsePagination(request.nextUrl.searchParams);

    const { data, count, error } = await supabase
      .from("notifications")
      .select("id, type, title_bn, body_bn, resource_type, resource_id, is_read, read_at, created_at", {
        count: "exact",
      })
      .eq("user_id", authed.id)
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) {
      throw new ApiHttpError(
        500,
        "NOTIFICATIONS_FAILED",
        "নোটিফিকেশন আনা যায়নি।",
        "Failed to load notifications."
      );
    }

    const total = count ?? 0;
    return apiSuccess(data ?? [], {
      meta: { page, limit, total, hasNextPage: page * limit < total },
    });
  } catch (err) {
    return apiError(err);
  }
}
