import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api/response";
import { getRequestAuth, requirePermission } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";

export async function GET(request: NextRequest) {
  try {
    const { user, supabase } = await getRequestAuth(request);
    requirePermission(user, PERMISSIONS.DASHBOARD_VIEW);

    const [usersRes, totalComp, pendingComp, resolvedComp, noticesRes, servicesRes] =
      await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("complaints").select("id", { count: "exact", head: true }).is("deleted_at", null),
        supabase
          .from("complaints")
          .select("id", { count: "exact", head: true })
          .in("status", ["SUBMITTED", "UNDER_REVIEW", "ASSIGNED", "IN_PROGRESS"])
          .is("deleted_at", null),
        supabase
          .from("complaints")
          .select("id", { count: "exact", head: true })
          .eq("status", "RESOLVED")
          .is("deleted_at", null),
        supabase
          .from("notices")
          .select("id", { count: "exact", head: true })
          .eq("status", "PUBLISHED")
          .is("deleted_at", null),
        supabase
          .from("services")
          .select("id", { count: "exact", head: true })
          .eq("is_active", true)
          .is("deleted_at", null),
      ]);

    return apiSuccess({
      totalUsers: usersRes.count ?? 0,
      totalComplaints: totalComp.count ?? 0,
      pendingComplaints: pendingComp.count ?? 0,
      resolvedComplaints: resolvedComp.count ?? 0,
      publishedNotices: noticesRes.count ?? 0,
      activeServices: servicesRes.count ?? 0,
    });
  } catch (err) {
    return apiError(err);
  }
}
