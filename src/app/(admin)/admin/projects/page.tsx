import { redirect } from "next/navigation";
import { getRequestAuth } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { PROJECT_STATUS_META } from "@/lib/constants/labels";
import type { ProjectStatus } from "@/types/api";
import { Card } from "@/components/ui/primitives";
import { StatusBadge } from "@/components/shared/status-badge";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const { user, supabase } = await getRequestAuth();
  if (!user) redirect("/login?next=/admin/projects");
  if (
    user.role !== "SUPER_ADMIN" &&
    !user.permissions.includes(PERMISSIONS.PROJECTS_MANAGE)
  ) {
    redirect("/admin");
  }

  const { data: projects } = await supabase
    .from("development_projects")
    .select("id, title_bn, status, progress_percent, budget_is_verified, budget_approved_for_public")
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-[#14211d]">উন্নয়ন প্রকল্প ব্যবস্থাপনা</h1>
      {!projects || projects.length === 0 ? (
        <Card className="text-center text-[#52635d]">কোনো প্রকল্প এখনো যুক্ত হয়নি।</Card>
      ) : (
        <div className="space-y-3">
          {projects.map((p) => (
            <Card key={p.id} className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-bold text-[#14211d]">{p.title_bn}</p>
                <p className="text-xs text-[#52635d]">
                  বাজেট প্রকাশ অনুমোদিত:{" "}
                  {p.budget_is_verified && p.budget_approved_for_public ? "হ্যাঁ" : "না"}
                </p>
              </div>
              <StatusBadge
                meta={PROJECT_STATUS_META[p.status as ProjectStatus] ?? PROJECT_STATUS_META.PLANNED}
              />
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
