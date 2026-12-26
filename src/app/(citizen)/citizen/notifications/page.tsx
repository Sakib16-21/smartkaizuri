import { redirect } from "next/navigation";
import { Bell } from "lucide-react";
import { getRequestAuth } from "@/lib/auth/session";
import { formatBanglaDateTime } from "@/lib/utils";
import { Card } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function CitizenNotificationsPage() {
  const { user, supabase } = await getRequestAuth();
  if (!user) redirect("/login?next=/citizen/notifications");

  const { data: items } = await supabase
    .from("notifications")
    .select("id, title_bn, body_bn, is_read, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="space-y-5">
      <h1 className="flex items-center gap-2 text-2xl font-bold text-[#14211d]">
        <Bell className="h-6 w-6 text-[#006a4e]" /> নোটিফিকেশন
      </h1>
      {!items || items.length === 0 ? (
        <Card className="text-center text-[#52635d]">
          আপনার কোনো নতুন নোটিফিকেশন নেই।
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <Card
              key={n.id}
              className={n.is_read ? "" : "border-[#006a4e] bg-[#f4fbf7]"}
            >
              <p className="font-bold text-[#14211d]">{n.title_bn}</p>
              <p className="mt-1 text-sm text-[#354842]">{n.body_bn}</p>
              <p className="mt-2 text-xs text-[#52635d]">
                {formatBanglaDateTime(n.created_at)}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
