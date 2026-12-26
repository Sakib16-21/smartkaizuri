import { redirect } from "next/navigation";
import { getRequestAuth } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { Card } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function AdminWardsPage() {
  const { user, supabase } = await getRequestAuth();
  if (!user) redirect("/login?next=/admin/wards");
  if (
    user.role !== "SUPER_ADMIN" &&
    !user.permissions.includes(PERMISSIONS.WARDS_MANAGE) &&
    !user.permissions.includes(PERMISSIONS.WARDS_EDIT_ASSIGNED)
  ) {
    redirect("/admin");
  }

  const { data: wards } = await supabase
    .from("wards")
    .select("id, ward_number, name_bn, boundary_note_bn")
    .is("deleted_at", null)
    .order("ward_number", { ascending: true });

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-[#14211d]">ওয়ার্ড ব্যবস্থাপনা</h1>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {(wards ?? []).map((w) => (
          <Card key={w.id}>
            <p className="text-lg font-bold text-[#006a4e]">{w.name_bn}</p>
            <p className="mt-1 text-xs text-[#52635d]">{w.boundary_note_bn}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
