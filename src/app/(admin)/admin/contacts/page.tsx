import { redirect } from "next/navigation";
import { getRequestAuth } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { Card } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function AdminContactsPage() {
  const { user, supabase } = await getRequestAuth();
  if (!user) redirect("/login?next=/admin/contacts");
  if (
    user.role !== "SUPER_ADMIN" &&
    !user.permissions.includes(PERMISSIONS.CONTACTS_MANAGE)
  ) {
    redirect("/admin");
  }

  const { data: contacts } = await supabase
    .from("emergency_contacts")
    .select("id, title_bn, phone, is_verified, is_public")
    .order("display_order", { ascending: true });

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-[#14211d]">জরুরি যোগাযোগ ব্যবস্থাপনা</h1>
      <div className="space-y-3">
        {(contacts ?? []).map((c) => (
          <Card key={c.id} className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-bold text-[#14211d]">{c.title_bn}</p>
              <p className="text-sm text-[#006a4e]">{c.phone}</p>
            </div>
            <span className="rounded-full bg-[#eef4f1] px-3 py-1 text-xs font-semibold">
              {c.is_verified ? "যাচাইকৃত" : "যাচাই বাকি"}
            </span>
          </Card>
        ))}
      </div>
    </div>
  );
}
