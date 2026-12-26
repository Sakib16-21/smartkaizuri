import { redirect } from "next/navigation";
import { getRequestAuth } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { Card } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function AdminServicesPage() {
  const { user, supabase } = await getRequestAuth();
  if (!user) redirect("/login?next=/admin/services");
  if (
    user.role !== "SUPER_ADMIN" &&
    !user.permissions.includes(PERMISSIONS.SERVICES_MANAGE)
  ) {
    redirect("/admin");
  }

  const { data: services } = await supabase
    .from("services")
    .select("id, name_bn, official_fee_bdt, fee_is_verified, processing_is_verified, is_placeholder")
    .is("deleted_at", null)
    .order("display_order", { ascending: true });

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-[#14211d]">নাগরিক সেবা ব্যবস্থাপনা</h1>
      <div className="space-y-3">
        {(services ?? []).map((s) => (
          <Card key={s.id} className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-bold text-[#14211d]">{s.name_bn}</p>
              <p className="text-xs text-[#52635d]">
                ফি যাচাইকৃত: {s.fee_is_verified ? "হ্যাঁ" : "না (যাচাইয়ের অপেক্ষায়)"} · সময় যাচাইকৃত:{" "}
                {s.processing_is_verified ? "হ্যাঁ" : "না"}
              </p>
            </div>
            <span className="rounded-full bg-[#eef4f1] px-3 py-1 text-xs font-semibold text-[#2d473e]">
              {s.is_placeholder ? "নমুনা তথ্য" : "যাচাইকৃত"}
            </span>
          </Card>
        ))}
      </div>
    </div>
  );
}
