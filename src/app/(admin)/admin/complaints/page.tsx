import { redirect } from "next/navigation";
import { getRequestAuth } from "@/lib/auth/session";
import { isStaffRole, PERMISSIONS } from "@/lib/auth/permissions";
import {
  COMPLAINT_CATEGORY_LABELS,
  COMPLAINT_STATUS_META,
} from "@/lib/constants/labels";
import { formatBanglaDateTime } from "@/lib/utils";
import type { ComplaintStatus } from "@/types/api";
import { Card } from "@/components/ui/primitives";
import { StatusBadge } from "@/components/shared/status-badge";

export const dynamic = "force-dynamic";

export default async function AdminComplaintsPage() {
  const { user, supabase } = await getRequestAuth();
  if (!user) redirect("/login?next=/admin/complaints");
  if (!isStaffRole(user.role)) redirect("/citizen");

  const canAll =
    user.role === "SUPER_ADMIN" ||
    user.permissions.includes(PERMISSIONS.COMPLAINTS_VIEW_ALL);
  const canAssigned = user.permissions.includes(PERMISSIONS.COMPLAINTS_VIEW_ASSIGNED);
  if (!canAll && !canAssigned) redirect("/admin");

  let query = supabase
    .from("complaints")
    .select("id, tracking_number, title, category, status, priority, location_description, created_at")
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(50);

  if (!canAll && canAssigned) {
    query = query.eq("assigned_to", user.id);
  }

  const { data: complaints } = await query;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-[#14211d]">অভিযোগ ব্যবস্থাপনা</h1>
      <p className="text-sm text-[#52635d]">
        অভিযোগের অবস্থা পরিবর্তন ও দায়িত্ব বণ্টন করতে <code className="font-mono">PATCH /api/v1/admin/complaints/:id</code> এন্ডপয়েন্ট সক্রিয় আছে।
      </p>

      {!complaints || complaints.length === 0 ? (
        <Card className="text-center text-[#52635d]">কোনো অভিযোগ পাওয়া যায়নি।</Card>
      ) : (
        <div className="space-y-3">
          {complaints.map((c) => (
            <Card key={c.id} className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-xs font-semibold text-[#006a4e]">
                  {c.tracking_number}
                </p>
                <p className="text-lg font-bold text-[#14211d]">{c.title}</p>
                <p className="text-xs text-[#52635d]">
                  {COMPLAINT_CATEGORY_LABELS[c.category] ?? "অন্যান্য"} ·{" "}
                  {c.location_description} · {formatBanglaDateTime(c.created_at)}
                </p>
              </div>
              <StatusBadge
                meta={
                  COMPLAINT_STATUS_META[c.status as ComplaintStatus] ??
                  COMPLAINT_STATUS_META.SUBMITTED
                }
              />
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
