import { redirect } from "next/navigation";
import { getRequestAuth } from "@/lib/auth/session";
import { Card } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const { user, supabase } = await getRequestAuth();
  if (!user) redirect("/login?next=/admin/settings");
  if (user.role !== "SUPER_ADMIN") redirect("/admin");

  const { data: settings } = await supabase
    .from("system_settings")
    .select("key, description_bn, is_public, value")
    .order("key", { ascending: true });

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-[#14211d]">সিস্টেম সেটিংস</h1>
      <div className="space-y-3">
        {(settings ?? []).map((s) => (
          <Card key={s.key} className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="font-mono text-sm font-bold text-[#006a4e]">{s.key}</p>
              <span className="text-xs text-[#52635d]">
                {s.is_public ? "সবার জন্য উন্মুক্ত" : "অভ্যন্তরীণ"}
              </span>
            </div>
            {s.description_bn && (
              <p className="text-sm text-[#52635d]">{s.description_bn}</p>
            )}
            <pre className="overflow-x-auto rounded-lg bg-[#f4f7f5] p-3 text-xs">
              {JSON.stringify(s.value, null, 2)}
            </pre>
          </Card>
        ))}
      </div>
    </div>
  );
}
