import { redirect } from "next/navigation";
import { CreditCard } from "lucide-react";
import { getRequestAuth } from "@/lib/auth/session";
import { Card } from "@/components/ui/primitives";
import {
  SocialCardsManager,
  type AdminSocialCardRow,
} from "@/components/admin/social-cards-manager";
import { isValidSocialCardCode } from "@/lib/constants/social-cards";

export const dynamic = "force-dynamic";

export default async function AdminSocialCardsPage() {
  const { user, supabase } = await getRequestAuth();
  if (!user) redirect("/login?next=/admin/social-cards");
  if (!["SUPER_ADMIN", "CHAIRMAN", "SECRETARY"].includes(user.role)) {
    redirect("/admin");
  }

  const [{ data: wards }, { data: rowsRaw, error }] = await Promise.all([
    supabase
      .from("wards")
      .select("id, ward_number")
      .is("deleted_at", null)
      .order("ward_number", { ascending: true }),
    supabase
      .from("social_card_beneficiaries")
      .select(
        "id, card_type, beneficiary_name_bn, guardian_name_bn, village_bn, card_number, private_phone, status, is_public, wards(ward_number)"
      )
      .order("created_at", { ascending: false })
      .limit(500),
  ]);

  const rows: AdminSocialCardRow[] = (rowsRaw ?? [])
    .map((row) => {
      const wardObj = Array.isArray(row.wards) ? row.wards[0] : row.wards;
      if (!wardObj || !isValidSocialCardCode(row.card_type)) return null;
      return {
        id: row.id,
        card_type: row.card_type,
        ward_number: wardObj.ward_number,
        beneficiary_name_bn: row.beneficiary_name_bn,
        guardian_name_bn: row.guardian_name_bn,
        village_bn: row.village_bn,
        card_number: row.card_number,
        private_phone: row.private_phone,
        status: row.status,
        is_public: row.is_public,
      } satisfies AdminSocialCardRow;
    })
    .filter((item): item is AdminSocialCardRow => Boolean(item));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-[#0f2421]">
          <CreditCard className="h-6 w-6 text-[#16a36e]" />
          <span>সরকারি কার্ড ও ভাতা ব্যবস্থাপনা</span>
        </h1>
        <p className="mt-1 text-sm text-[#516a65]">
          ওয়ার্ড ভিত্তিক (১–৯) সকল কার্ডধারীর তথ্য যুক্ত করুন। মোবাইল নম্বর শুধু অফিসের জন্য গোপন থাকবে।
        </p>
      </div>

      {error ? (
        <Card className="border-[#f5d599] bg-[#fff6e5] text-sm text-[#8a5200]">
          উপকারভোগী টেবিল এখনো তৈরি হয়নি। অনুগ্রহ করে Supabase SQL Editor-এ{" "}
          <code className="font-mono">
            supabase/migrations/202612300014_social_card_beneficiaries.sql
          </code>{" "}
          ফাইলটি চালিয়ে নিন।
        </Card>
      ) : (
        <SocialCardsManager wards={wards ?? []} initialRows={rows} />
      )}
    </div>
  );
}
