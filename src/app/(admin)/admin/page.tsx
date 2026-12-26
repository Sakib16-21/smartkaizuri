import Link from "next/link";
import { redirect } from "next/navigation";
import { getRequestAuth } from "@/lib/auth/session";
import { isStaffRole } from "@/lib/auth/permissions";
import { toBanglaDigits } from "@/lib/utils";
import { Card } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const { user, supabase } = await getRequestAuth();
  if (!user) redirect("/login?next=/admin");
  if (!isStaffRole(user.role)) redirect("/citizen");

  const [
    citizensRes,
    totalComplaintsRes,
    pendingComplaintsRes,
    resolvedComplaintsRes,
    publishedNoticesRes,
    activeServicesRes,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true }),
    supabase
      .from("complaints")
      .select("id", { count: "exact", head: true })
      .is("deleted_at", null),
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

  const stats = [
    { label: "মোট নিবন্ধিত ব্যবহারকারী", value: citizensRes.count ?? 0, href: "/admin/users" },
    { label: "মোট অভিযোগ", value: totalComplaintsRes.count ?? 0, href: "/admin/complaints" },
    { label: "অপেক্ষমাণ / চলমান অভিযোগ", value: pendingComplaintsRes.count ?? 0, href: "/admin/complaints" },
    { label: "সমাধানকৃত অভিযোগ", value: resolvedComplaintsRes.count ?? 0, href: "/admin/complaints" },
    { label: "প্রকাশিত নোটিশ", value: publishedNoticesRes.count ?? 0, href: "/admin/notices" },
    { label: "সক্রিয় নাগরিক সেবা", value: activeServicesRes.count ?? 0, href: "/admin/services" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#14211d]">
          {user.roleNameBn} ড্যাশবোর্ড
        </h1>
        <p className="text-sm text-[#52635d]">
          কৈজুরী ইউনিয়ন পরিষদ ব্যবস্থাপনার বর্তমান সারাংশ।
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((s) => (
          <Link key={s.label} href={s.href}>
            <Card className="transition-colors hover:border-[#006a4e]">
              <p className="text-sm text-[#52635d]">{s.label}</p>
              <p className="mt-1 text-3xl font-bold text-[#006a4e]">
                {toBanglaDigits(s.value)}
              </p>
            </Card>
          </Link>
        ))}
      </div>

      <Card className="space-y-2">
        <h2 className="text-lg font-bold text-[#14211d]">দ্রুত কাজ</h2>
        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href="/admin/notices"
            className="rounded-lg bg-[#006a4e] px-4 py-2.5 text-sm font-semibold text-white"
          >
            নোটিশ পরিচালনা
          </Link>
          <Link
            href="/admin/availability"
            className="rounded-lg border border-[#c5d4ce] bg-white px-4 py-2.5 text-sm font-semibold text-[#14211d]"
          >
            উপস্থিতি হালনাগাদ
          </Link>
          <Link
            href="/admin/complaints"
            className="rounded-lg border border-[#c5d4ce] bg-white px-4 py-2.5 text-sm font-semibold text-[#14211d]"
          >
            অভিযোগ পর্যালোচনা
          </Link>
        </div>
      </Card>
    </div>
  );
}
