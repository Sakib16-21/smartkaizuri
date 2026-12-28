import { ReceiptText } from "lucide-react";
import { lookupHoldingTaxPublic } from "@/server/services/holding-tax.service";
import { HoldingTaxClient } from "@/components/holding-tax/holding-tax-client";

export const dynamic = "force-dynamic";

export default async function HoldingTaxPage({
  searchParams,
}: {
  searchParams: Promise<{
    number?: string;
    payment?: string;
    receipt?: string;
  }>;
}) {
  const sp = await searchParams;
  const rawNumber = (sp.number ?? "").trim();

  const result = rawNumber ? await lookupHoldingTaxPublic(rawNumber) : null;

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-2 py-4 sm:px-4 sm:py-8">
      <div className="print:hidden">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e7f7f0] px-3 py-1 text-xs font-semibold text-[#0f6e4c]">
          <ReceiptText className="h-3.5 w-3.5" aria-hidden="true" />
          <span>অনলাইন কর পরিশোধ</span>
        </span>
        <h1 className="mt-3 text-2xl font-bold text-[#0f2421] sm:text-3xl">
          হোল্ডিং ট্যাক্স অনুসন্ধান ও পরিশোধ
        </h1>
        <p className="mt-1 text-sm text-[#516a65] sm:text-base">
          লগইন ছাড়াই আপনার হোল্ডিং ট্যাক্স নাম্বার দিয়ে বকেয়া দেখুন, bKash এ পরিশোধ করুন এবং রশিদ প্রিন্ট করুন।
        </p>
      </div>

      <HoldingTaxClient
        initialNumber={rawNumber}
        paymentParam={sp.payment}
        receiptParam={sp.receipt}
        result={result}
      />
    </div>
  );
}
