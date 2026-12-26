import Link from "next/link";
import { redirect } from "next/navigation";
import { getRequestAuth } from "@/lib/auth/session";
import {
  COMPLAINT_CATEGORY_LABELS,
  COMPLAINT_STATUS_META,
} from "@/lib/constants/labels";
import { formatBanglaDateTime } from "@/lib/utils";
import type { ComplaintStatus } from "@/types/api";
import { Card } from "@/components/ui/primitives";
import { StatusBadge } from "@/components/shared/status-badge";

export const dynamic = "force-dynamic";

export default async function CitizenComplaintsPage() {
  const { user, supabase } = await getRequestAuth();
  if (!user) redirect("/login?next=/citizen/complaints");

  const { data: complaints } = await supabase
    .from("complaints")
    .select("id, tracking_number, title, category, status, created_at")
    .eq("citizen_id", user.id)
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-[#14211d]">আমার অভিযোগসমূহ</h1>
        <Link
          href="/complaints"
          className="inline-flex min-h-11 items-center rounded-lg bg-[#006a4e] px-4 text-sm font-semibold text-white"
        >
          নতুন অভিযোগ জানান
        </Link>
      </div>

      {!complaints || complaints.length === 0 ? (
        <Card className="text-center text-[#52635d]">
          আপনি এখনো কোনো অভিযোগ জমা দেননি।
        </Card>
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
                  {formatBanglaDateTime(c.created_at)}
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
