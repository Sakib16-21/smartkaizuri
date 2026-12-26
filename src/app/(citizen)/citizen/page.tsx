import Link from "next/link";
import { redirect } from "next/navigation";
import { getRequestAuth } from "@/lib/auth/session";
import { toBanglaDigits } from "@/lib/utils";
import { Card } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function CitizenHomePage() {
  const { user, supabase } = await getRequestAuth();
  if (!user) redirect("/login?next=/citizen");

  const [complaintsRes, appsRes, notifRes] = await Promise.all([
    supabase
      .from("complaints")
      .select("id", { count: "exact", head: true })
      .eq("citizen_id", user.id)
      .is("deleted_at", null),
    supabase
      .from("applications")
      .select("id", { count: "exact", head: true })
      .eq("citizen_id", user.id)
      .is("deleted_at", null),
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("is_read", false),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#14211d]">
          স্বাগতম, {user.fullNameBn || "সম্মানিত নাগরিক"}
        </h1>
        <p className="text-sm text-[#52635d]">
          আপনার অভিযোগ, আবেদন ও গুরুত্বপূর্ণ নোটিফিকেশন এখান থেকে সহজেই দেখুন।
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Link href="/citizen/complaints">
          <Card className="hover:border-[#006a4e]">
            <p className="text-sm text-[#52635d]">আমার অভিযোগ</p>
            <p className="mt-1 text-3xl font-bold text-[#006a4e]">
              {toBanglaDigits(complaintsRes.count ?? 0)}
            </p>
          </Card>
        </Link>
        <Link href="/citizen/applications">
          <Card className="hover:border-[#006a4e]">
            <p className="text-sm text-[#52635d]">আমার আবেদন</p>
            <p className="mt-1 text-3xl font-bold text-[#006a4e]">
              {toBanglaDigits(appsRes.count ?? 0)}
            </p>
          </Card>
        </Link>
        <Link href="/citizen/notifications">
          <Card className="hover:border-[#006a4e]">
            <p className="text-sm text-[#52635d]">অপঠিত নোটিফিকেশন</p>
            <p className="mt-1 text-3xl font-bold text-[#c8102e]">
              {toBanglaDigits(notifRes.count ?? 0)}
            </p>
          </Card>
        </Link>
      </div>

      <Card className="flex flex-wrap gap-3">
        <Link
          href="/complaints"
          className="inline-flex min-h-12 items-center rounded-lg bg-[#006a4e] px-5 text-sm font-semibold text-white hover:bg-[#00523c]"
        >
          নতুন অভিযোগ জানান
        </Link>
        <Link
          href="/complaints/track"
          className="inline-flex min-h-12 items-center rounded-lg border border-[#c5d4ce] bg-white px-5 text-sm font-semibold text-[#14211d] hover:bg-[#eef4f1]"
        >
          ট্র্যাকিং নম্বর দিয়ে খুঁজুন
        </Link>
        <Link
          href="/services"
          className="inline-flex min-h-12 items-center rounded-lg border border-[#c5d4ce] bg-white px-5 text-sm font-semibold text-[#14211d] hover:bg-[#eef4f1]"
        >
          নাগরিক সেবা দেখুন
        </Link>
      </Card>
    </div>
  );
}
