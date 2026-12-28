import { redirect } from "next/navigation";
import { ReceiptText } from "lucide-react";
import { getRequestAuth } from "@/lib/auth/session";
import { Card } from "@/components/ui/primitives";
import {
  HoldingTaxManager,
  type AdminHoldingRow,
} from "@/components/admin/holding-tax-manager";

export const dynamic = "force-dynamic";

export default async function AdminHoldingTaxPage() {
  const { user, supabase } = await getRequestAuth();
  if (!user) redirect("/login?next=/admin/holding-tax");
  if (!["SUPER_ADMIN", "CHAIRMAN", "SECRETARY"].includes(user.role)) {
    redirect("/admin");
  }

  const [{ data: wards }, { data: holdings, error }] = await Promise.all([
    supabase
      .from("wards")
      .select("id, ward_number")
      .is("deleted_at", null)
      .order("ward_number", { ascending: true }),
    supabase
      .from("holding_tax_accounts")
      .select(
        "id, holding_number, owner_name_bn, phone, village_bn, holding_type, annual_tax_bdt, wards(ward_number), holding_tax_assessments(id, fiscal_year, assessed_amount_bdt, surcharge_bdt, paid_amount_bdt, status, receipt_number, payment_method)"
      )
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  const rows: AdminHoldingRow[] = (holdings ?? []).map((h) => {
    const wardObj = Array.isArray(h.wards) ? h.wards[0] : h.wards;
    return {
      id: h.id,
      holding_number: h.holding_number,
      owner_name_bn: h.owner_name_bn,
      phone: h.phone,
      village_bn: h.village_bn,
      holding_type: h.holding_type,
      annual_tax_bdt: Number(h.annual_tax_bdt ?? 0),
      ward_number: wardObj?.ward_number ?? null,
      assessments: (h.holding_tax_assessments ?? []).map((a) => ({
        id: a.id,
        fiscal_year: a.fiscal_year,
        assessed_amount_bdt: Number(a.assessed_amount_bdt ?? 0),
        surcharge_bdt: Number(a.surcharge_bdt ?? 0),
        paid_amount_bdt: Number(a.paid_amount_bdt ?? 0),
        status: a.status,
        receipt_number: a.receipt_number,
        payment_method: a.payment_method,
      })),
    };
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-[#0f2421]">
          <ReceiptText className="h-6 w-6 text-[#16a36e]" />
          <span>হোল্ডিং ট্যাক্স ব্যবস্থাপনা</span>
        </h1>
        <p className="mt-1 text-sm text-[#516a65]">
          নতুন হোল্ডিং অ্যাকাউন্ট যোগ করুন, অর্থবছরের কর নির্ধারণ করুন এবং অফিসে নগদ পরিশোধ রেকর্ড করুন।
        </p>
      </div>

      {error ? (
        <Card className="border-[#f5d599] bg-[#fff6e5] text-sm text-[#8a5200]">
          হোল্ডিং ট্যাক্স টেবিল এখনো তৈরি হয়নি। অনুগ্রহ করে Supabase SQL Editor-এ{" "}
          <code className="font-mono">
            supabase/migrations/202612290013_holding_tax.sql
          </code>{" "}
          ফাইলটি চালিয়ে নিন।
        </Card>
      ) : (
        <HoldingTaxManager wards={wards ?? []} initialRows={rows} />
      )}
    </div>
  );
}
