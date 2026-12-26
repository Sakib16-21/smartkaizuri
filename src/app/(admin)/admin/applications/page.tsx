import { redirect } from "next/navigation";
import { getRequestAuth } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { APPLICATION_STATUS_META } from "@/lib/constants/labels";
import { formatBanglaDateTime } from "@/lib/utils";
import type { ApplicationStatus } from "@/types/api";
import { Card } from "@/components/ui/primitives";
import { StatusBadge } from "@/components/shared/status-badge";

export const dynamic = "force-dynamic";

export default async function AdminApplicationsPage() {
  const { user, supabase } = await getRequestAuth();
  if (!user) redirect("/login?next=/admin/applications");
  if (
    user.role !== "SUPER_ADMIN" &&
    !user.permissions.includes(PERMISSIONS.APPLICATIONS_VIEW_ALL) &&
    !user.permissions.includes(PERMISSIONS.APPLICATIONS_MANAGE)
  ) {
    redirect("/admin");
  }

  const { data: apps } = await supabase
    .from("applications")
    .select("id, tracking_number, applicant_name, status, submitted_at, services(name_bn)")
    .is("deleted_at", null)
    .order("submitted_at", { ascending: false })
    .limit(50);

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-[#14211d]">আবেদন ব্যবস্থাপনা</h1>
      {!apps || apps.length === 0 ? (
        <Card className="text-center text-[#52635d]">কোনো আবেদন জমা হয়নি।</Card>
      ) : (
        <div className="space-y-3">
          {apps.map((a) => {
            const svc = (a as { services?: { name_bn?: string } | { name_bn?: string }[] | null })
              .services;
            const serviceName = Array.isArray(svc) ? svc[0]?.name_bn : svc?.name_bn;
            return (
              <Card key={a.id} className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-xs font-semibold text-[#006a4e]">
                    {a.tracking_number}
                  </p>
                  <p className="font-bold text-[#14211d]">
                    {serviceName ?? "নাগরিক সেবা"} — {a.applicant_name}
                  </p>
                  <p className="text-xs text-[#52635d]">
                    {formatBanglaDateTime(a.submitted_at)}
                  </p>
                </div>
                <StatusBadge
                  meta={
                    APPLICATION_STATUS_META[a.status as ApplicationStatus] ??
                    APPLICATION_STATUS_META.SUBMITTED
                  }
                />
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
