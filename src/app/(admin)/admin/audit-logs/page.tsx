import { redirect } from "next/navigation";
import { getRequestAuth } from "@/lib/auth/session";
import { formatBanglaDateTime } from "@/lib/utils";
import { Card } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function AdminAuditLogsPage() {
  const { user, supabase } = await getRequestAuth();
  if (!user) redirect("/login?next=/admin/audit-logs");
  if (user.role !== "SUPER_ADMIN") redirect("/admin");

  const { data: logs } = await supabase
    .from("audit_logs")
    .select("id, actor_role_code, action, entity_type, entity_id, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-[#14211d]">অডিট লগ (অপরিবর্তনীয়)</h1>
      {!logs || logs.length === 0 ? (
        <Card className="text-center text-[#52635d]">কোনো অডিট রেকর্ড এখনো নেই।</Card>
      ) : (
        <div className="space-y-2">
          {logs.map((l) => (
            <Card key={l.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
              <div>
                <p className="font-semibold text-[#14211d]">
                  {l.action} — <span className="font-mono text-xs">{l.entity_type}</span>
                </p>
                <p className="text-xs text-[#52635d]">
                  ভূমিকা: {l.actor_role_code ?? "SYSTEM"} · আইডি: {l.entity_id ?? "-"}
                </p>
              </div>
              <span className="text-xs text-[#52635d]">
                {formatBanglaDateTime(l.created_at)}
              </span>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
