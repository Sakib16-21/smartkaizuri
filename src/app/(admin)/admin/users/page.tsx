import { redirect } from "next/navigation";
import { getRequestAuth } from "@/lib/auth/session";
import { Card } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const { user, supabase } = await getRequestAuth();
  if (!user) redirect("/login?next=/admin/users");
  if (user.role !== "SUPER_ADMIN") redirect("/admin");

  const { data: users } = await supabase
    .from("profiles")
    .select("id, full_name_bn, is_active, roles(code, name_bn)")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-[#14211d]">ব্যবহারকারী ও রোল ব্যবস্থাপনা</h1>
      <div className="space-y-3">
        {(users ?? []).map((u) => {
          const r = (u as { roles?: { name_bn?: string; code?: string } | { name_bn?: string; code?: string }[] | null }).roles;
          const roleLabel = Array.isArray(r) ? r[0]?.name_bn : r?.name_bn;
          return (
            <Card key={u.id} className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-bold text-[#14211d]">
                  {u.full_name_bn || "নাম দেওয়া হয়নি"}
                </p>
                <p className="font-mono text-xs text-[#52635d]">{u.id}</p>
              </div>
              <span className="rounded-full bg-[#e3f5ec] px-3 py-1 text-xs font-semibold text-[#00523c]">
                {roleLabel ?? "নাগরিক"}
              </span>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
