import Link from "next/link";
import { redirect } from "next/navigation";
import { getRequestAuth } from "@/lib/auth/session";
import { APPLICATION_STATUS_META } from "@/lib/constants/labels";
import { formatBanglaDateTime } from "@/lib/utils";
import type { ApplicationStatus } from "@/types/api";
import { Card } from "@/components/ui/primitives";
import { StatusBadge } from "@/components/shared/status-badge";

export const dynamic = "force-dynamic";

export default async function CitizenApplicationsPage() {
  const { user, supabase } = await getRequestAuth();
  if (!user) redirect("/login?next=/citizen/applications");

  const { data: apps } = await supabase
    .from("applications")
    .select("id, tracking_number, status, submitted_at, services(name_bn)")
    .eq("citizen_id", user.id)
    .is("deleted_at", null)
    .order("submitted_at", { ascending: false });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-[#14211d]">আমার আবেদনসমূহ</h1>
        <Link
          href="/services"
          className="inline-flex min-h-11 items-center rounded-lg border border-[#c5d4ce] bg-white px-4 text-sm font-semibold text-[#14211d]"
        >
          সেবাসমূহ দেখুন
        </Link>
      </div>

      {!apps || apps.length === 0 ? (
        <Card className="text-center text-[#52635d]">
          আপনার কোনো অনলাইন আবেদন এখনো নেই। আইনগতভাবে অনুমোদিত সেবাসমূহে অনলাইন আবেদন চালু হলে এখানে দেখা যাবে।
        </Card>
      ) : (
        <div className="space-y-3">
          {apps.map((app) => {
            const svc = (app as { services?: { name_bn?: string } | { name_bn?: string }[] | null })
              .services;
            const serviceName = Array.isArray(svc) ? svc[0]?.name_bn : svc?.name_bn;
            return (
              <Card key={app.id} className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-xs font-semibold text-[#006a4e]">
                    {app.tracking_number}
                  </p>
                  <p className="text-lg font-bold text-[#14211d]">
                    {serviceName ?? "নাগরিক সেবা আবেদন"}
                  </p>
                  <p className="text-xs text-[#52635d]">
                    {formatBanglaDateTime(app.submitted_at)}
                  </p>
                </div>
                <StatusBadge
                  meta={
                    APPLICATION_STATUS_META[app.status as ApplicationStatus] ??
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
