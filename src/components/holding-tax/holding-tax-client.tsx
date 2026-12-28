"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  CreditCard,
  Printer,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  X,
  ReceiptText,
} from "lucide-react";
import { formatBanglaDateTime, toBanglaDigits } from "@/lib/utils";
import type {
  HoldingLookupResult,
  PublicHoldingAssessment,
} from "@/server/services/holding-tax.service";

interface HoldingTaxClientProps {
  initialNumber: string;
  paymentParam?: string;
  receiptParam?: string;
  result: HoldingLookupResult | null;
}

const STATUS_STYLES: Record<
  PublicHoldingAssessment["status"],
  { label: string; className: string }
> = {
  PAID: {
    label: "পরিশোধিত",
    className: "border-[#a8dbc3] bg-[#e3f5ec] text-[#00523c]",
  },
  PARTIAL: {
    label: "আংশিক পরিশোধিত",
    className: "border-[#f5d599] bg-[#fff6e5] text-[#8a5200]",
  },
  DUE: {
    label: "বকেয়া",
    className: "border-[#f2c6cc] bg-[#fdf2f4] text-[#8f1024]",
  },
  EXEMPT: {
    label: "মওকুফ",
    className: "border-[#bfd3f5] bg-[#edf3ff] text-[#1e4a8c]",
  },
};

const METHOD_LABELS: Record<string, string> = {
  BKASH: "bKash অনলাইন",
  CASH: "নগদ (অফিস)",
  BANK: "ব্যাংক",
  OTHER: "অন্যান্য",
};

function formatBdt(amount: number): string {
  return `৳ ${toBanglaDigits(amount.toFixed(0))}`;
}

export function HoldingTaxClient({
  initialNumber,
  paymentParam,
  receiptParam,
  result,
}: HoldingTaxClientProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialNumber);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<{
    type: "error" | "info";
    text: string;
  } | null>(null);
  const [receiptAssessment, setReceiptAssessment] =
    useState<PublicHoldingAssessment | null>(null);

  function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleaned = query.trim();
    if (!cleaned) return;
    setActionMsg(null);
    setReceiptAssessment(null);
    router.push(`/holding-tax?number=${encodeURIComponent(cleaned)}`);
  }

  async function handlePayBkash(
    holdingNumber: string,
    assessment: PublicHoldingAssessment,
    bkashEnabled: boolean
  ) {
    setActionMsg(null);
    if (!bkashEnabled) {
      setActionMsg({
        type: "info",
        text: "অনলাইন bKash পেমেন্ট গেটওয়ে এখনো চালু হয়নি। আপাতত ১০নং কৈজুরী ইউনিয়ন পরিষদ কার্যালয়ে এসে হোল্ডিং ট্যাক্স পরিশোধ করুন।",
      });
      return;
    }

    setPayingId(assessment.id);
    try {
      const res = await fetch("/api/v1/holding-tax/pay/bkash/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          holding_number: holdingNumber,
          assessment_id: assessment.id,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success || !json.data?.bkashURL) {
        setActionMsg({
          type: "error",
          text:
            json?.error?.message_bn ??
            "bKash পেমেন্ট শুরু করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।",
        });
        return;
      }
      window.location.href = json.data.bkashURL as string;
    } catch {
      setActionMsg({
        type: "error",
        text: "ইন্টারনেট সংযোগে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
      });
    } finally {
      setPayingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <form
        onSubmit={handleSearch}
        className="print:hidden rounded-2xl border border-[#bce3d1] bg-white p-4 shadow-xs sm:p-5"
      >
        <label
          htmlFor="holding-search-input"
          className="mb-2 block text-sm font-semibold text-[#0f2421]"
        >
          হোল্ডিং ট্যাক্স নাম্বার দিয়ে খুঁজুন
        </label>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-[#516a65]"
              aria-hidden="true"
            />
            <input
              id="holding-search-input"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="যেমন: 0001000616"
              className="min-h-12 w-full rounded-xl border border-[#dceae4] bg-white pl-11 pr-4 text-base text-[#0f2421] focus-visible:border-[#16a36e] focus-visible:outline-none"
            />
          </div>
          <button
            type="submit"
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#16a36e] px-6 text-base font-bold text-white transition-colors hover:bg-[#10865a]"
          >
            <span>বকেয়া দেখুন</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <p className="mt-2 text-xs text-[#516a65]">
          বাংলা বা ইংরেজি সংখ্যায় নাম্বার লিখতে পারবেন। না পেলে ইউনিয়ন পরিষদ অফিসে যোগাযোগ করুন।
        </p>
      </form>

      {/* Callback Payment Status Banner */}
      {paymentParam === "success" && (
        <div
          role="status"
          className="print:hidden flex items-start gap-2.5 rounded-2xl border border-[#a8dbc3] bg-[#e3f5ec] p-4 text-sm text-[#00523c]"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-bold">আপনার হোল্ডিং ট্যাক্স পরিশোধ সফল হয়েছে!</p>
            {receiptParam && (
              <p className="mt-0.5">
                রশিদ নম্বর: <span className="font-mono font-bold">{receiptParam}</span>
              </p>
            )}
          </div>
        </div>
      )}

      {paymentParam === "cancelled" && (
        <div
          role="alert"
          className="print:hidden flex items-start gap-2.5 rounded-2xl border border-[#f5d599] bg-[#fff6e5] p-4 text-sm text-[#8a5200]"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <p>আপনি পেমেন্ট বাতিল করেছেন। চাইলে আবার চেষ্টা করতে পারেন।</p>
        </div>
      )}

      {paymentParam === "failed" && (
        <div
          role="alert"
          className="print:hidden flex items-start gap-2.5 rounded-2xl border border-[#f2c6cc] bg-[#fdf2f4] p-4 text-sm text-[#8f1024]"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <p>দুঃখিত, পেমেন্ট সম্পন্ন করা যায়নি। টাকা কেটে থাকলে ইউনিয়ন অফিসে যোগাযোগ করুন।</p>
        </div>
      )}

      {actionMsg && (
        <div
          role="alert"
          className={`print:hidden flex items-start gap-2.5 rounded-2xl border p-4 text-sm ${
            actionMsg.type === "error"
              ? "border-[#f2c6cc] bg-[#fdf2f4] text-[#8f1024]"
              : "border-[#f5d599] bg-[#fff6e5] text-[#8a5200]"
          }`}
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <p>{actionMsg.text}</p>
        </div>
      )}

      {/* Lookup States */}
      {result?.status === "unconfigured" && (
        <div className="rounded-2xl border border-[#f5d599] bg-[#fff6e5] p-6 text-center text-sm text-[#8a5200]">
          ডাটাবেস সংযোগ এখনো সম্পন্ন হয়নি। অনুগ্রহ করে পরে আবার চেষ্টা করুন।
        </div>
      )}

      {result?.status === "migration_pending" && (
        <div className="rounded-2xl border border-[#f5d599] bg-[#fff6e5] p-6 text-center text-sm text-[#8a5200]">
          <p className="font-bold">হোল্ডিং ট্যাক্স ডাটাবেস টেবিল এখনো চালু হয়নি।</p>
          <p className="mt-1">
            অ্যাডমিনকে Supabase SQL Editor-এ <code className="font-mono">202612290013_holding_tax.sql</code> মাইগ্রেশনটি রান করতে হবে।
          </p>
        </div>
      )}

      {result?.status === "not_found" && (
        <div className="rounded-2xl border border-[#dceae4] bg-white p-8 text-center">
          <ReceiptText className="mx-auto h-10 w-10 text-[#516a65]" />
          <h2 className="mt-3 text-lg font-bold text-[#0f2421]">
            কোনো তথ্য পাওয়া যায়নি
          </h2>
          <p className="mt-1 text-sm text-[#516a65]">
            হোল্ডিং নাম্বার{" "}
            <span className="font-mono font-bold text-[#0f2421]">
              {result.holdingNumber}
            </span>{" "}
            খুঁজে পাওয়া যায়নি। নাম্বারটি পুনরায় যাচাই করুন অথবা ইউনিয়ন পরিষদ কার্যালয়ে যোগাযোগ করুন।
          </p>
        </div>
      )}

      {/* Found Holding Account */}
      {result?.status === "found" && (
        <div className="space-y-6">
          {/* Summary Card */}
          <div className="print:hidden rounded-2xl border border-[#dceae4] bg-white p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#dceae4] pb-4">
              <div>
                <p className="text-xs font-semibold text-[#516a65]">
                  হোল্ডিং ট্যাক্স নাম্বার
                </p>
                <p className="font-mono text-2xl font-bold text-[#0f6e4c]">
                  {result.data.holding_number}
                </p>
              </div>
              <span className="rounded-full bg-[#e7f7f0] px-3 py-1 text-xs font-semibold text-[#0f6e4c]">
                {result.data.holding_type_label_bn}
              </span>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-sm">
              <div>
                <p className="text-xs text-[#516a65]">মালিকের নাম (আংশিক সুরক্ষিত)</p>
                <p className="font-bold text-[#0f2421]">
                  {result.data.owner_name_masked}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#516a65]">ওয়ার্ড</p>
                <p className="font-bold text-[#0f2421]">
                  {result.data.ward_number
                    ? `ওয়ার্ড ${toBanglaDigits(result.data.ward_number)}`
                    : "নির্ধারিত নয়"}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#516a65]">গ্রাম / এলাকা</p>
                <p className="font-bold text-[#0f2421]">
                  {result.data.village_bn ?? "নির্ধারিত নয়"}
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-[#dceae4] bg-[#f8faf9] p-4">
                <p className="text-xs text-[#516a65]">মোট নির্ধারিত কর</p>
                <p className="mt-1 text-xl font-bold text-[#0f2421]">
                  {formatBdt(result.data.total_assessed_bdt)}
                </p>
              </div>
              <div className="rounded-xl border border-[#a8dbc3] bg-[#e3f5ec] p-4">
                <p className="text-xs text-[#00523c]">মোট পরিশোধিত</p>
                <p className="mt-1 text-xl font-bold text-[#00523c]">
                  {formatBdt(result.data.total_paid_bdt)}
                </p>
              </div>
              <div className="rounded-xl border border-[#f2c6cc] bg-[#fdf2f4] p-4">
                <p className="text-xs text-[#8f1024]">মোট বকেয়া</p>
                <p className="mt-1 text-xl font-bold text-[#8f1024]">
                  {formatBdt(result.data.total_due_bdt)}
                </p>
              </div>
            </div>
          </div>

          {!result.bkashEnabled && (
            <div className="print:hidden rounded-xl border border-[#f5d599] bg-[#fff6e5] px-4 py-3 text-xs font-medium text-[#8a5200]">
              নোট: অনলাইন bKash পেমেন্ট গেটওয়ে এখনো সক্রিয় করা হয়নি। মার্চেন্ট তথ্য যুক্ত হলে এখান থেকেই সরাসরি পরিশোধ করা যাবে।
            </div>
          )}

          {/* Year-by-year Assessments */}
          <div className="print:hidden space-y-3">
            <h2 className="text-xl font-bold text-[#0f2421]">
              অর্থবছর অনুযায়ী কর ও অবস্থা
            </h2>
            {result.data.assessments.length === 0 ? (
              <div className="rounded-2xl border border-[#dceae4] bg-white p-6 text-center text-sm text-[#516a65]">
                এই হোল্ডিংয়ের জন্য এখনো কোনো অর্থবছরের কর নির্ধারণ করা হয়নি।
              </div>
            ) : (
              result.data.assessments.map((item) => {
                const badge = STATUS_STYLES[item.status] ?? STATUS_STYLES.DUE;
                const canPay =
                  item.status !== "PAID" &&
                  item.status !== "EXEMPT" &&
                  item.due_amount_bdt > 0;
                const canPrint =
                  item.paid_amount_bdt > 0 && Boolean(item.receipt_number);
                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[#dceae4] bg-white p-5 shadow-xs sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold text-[#0f2421]">
                          অর্থবছর: {item.fiscal_year}
                        </h3>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-[#516a65]">
                        <span>নির্ধারিত: {formatBdt(item.total_payable_bdt)}</span>
                        <span>পরিশোধিত: {formatBdt(item.paid_amount_bdt)}</span>
                        <span className="font-semibold text-[#8f1024]">
                          বকেয়া: {formatBdt(item.due_amount_bdt)}
                        </span>
                      </div>
                      {item.receipt_number && (
                        <p className="text-xs text-[#516a65]">
                          রশিদ নং:{" "}
                          <span className="font-mono font-semibold text-[#0f2421]">
                            {item.receipt_number}
                          </span>
                          {item.payment_method
                            ? ` • ${METHOD_LABELS[item.payment_method] ?? item.payment_method}`
                            : ""}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                      {canPrint && (
                        <button
                          type="button"
                          onClick={() => setReceiptAssessment(item)}
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[#dceae4] bg-white px-4 text-sm font-semibold text-[#0f6e4c] hover:bg-[#e7f7f0]"
                        >
                          <Printer className="h-4 w-4" aria-hidden="true" />
                          <span>রশিদ প্রিন্ট</span>
                        </button>
                      )}
                      {canPay && (
                        <button
                          type="button"
                          disabled={payingId === item.id}
                          onClick={() =>
                            handlePayBkash(
                              result.data.holding_number,
                              item,
                              result.bkashEnabled
                            )
                          }
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[#e2136e] px-4 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                        >
                          <CreditCard className="h-4 w-4" aria-hidden="true" />
                          <span>
                            {payingId === item.id
                              ? "প্রক্রিয়াধীন..."
                              : "bKash এ পরিশোধ"}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Printable Receipt View */}
          {receiptAssessment && (
            <div
              id="holding-tax-receipt"
              className="rounded-2xl border-2 border-[#0d4d41] bg-white p-6 shadow-md"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#dceae4] pb-4">
                <div>
                  <h2 className="text-xl font-bold text-[#0d4d41]">
                    ১০নং কৈজুরী ইউনিয়ন পরিষদ
                  </h2>
                  <p className="text-xs text-[#516a65]">
                    শাহজাদপুর, সিরাজগঞ্জ • হোল্ডিং ট্যাক্স পরিশোধের রশিদ
                  </p>
                </div>
                <div className="print:hidden flex gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[#0d4d41] px-4 text-sm font-semibold text-white"
                  >
                    <Printer className="h-4 w-4" />
                    <span>প্রিন্ট করুন</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setReceiptAssessment(null)}
                    aria-label="রশিদ বন্ধ করুন"
                    className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-[#dceae4] text-[#516a65]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 text-sm">
                <p>
                  <span className="text-[#516a65]">রশিদ নম্বর: </span>
                  <span className="font-mono font-bold text-[#0f2421]">
                    {receiptAssessment.receipt_number}
                  </span>
                </p>
                <p>
                  <span className="text-[#516a65]">হোল্ডিং নাম্বার: </span>
                  <span className="font-mono font-bold text-[#0f2421]">
                    {result.data.holding_number}
                  </span>
                </p>
                <p>
                  <span className="text-[#516a65]">মালিকের নাম: </span>
                  <span className="font-bold text-[#0f2421]">
                    {result.data.owner_name_masked}
                  </span>
                </p>
                <p>
                  <span className="text-[#516a65]">অর্থবছর: </span>
                  <span className="font-bold text-[#0f2421]">
                    {receiptAssessment.fiscal_year}
                  </span>
                </p>
                <p>
                  <span className="text-[#516a65]">পরিশোধের মাধ্যম: </span>
                  <span className="font-bold text-[#0f2421]">
                    {receiptAssessment.payment_method
                      ? METHOD_LABELS[receiptAssessment.payment_method] ??
                        receiptAssessment.payment_method
                      : "অফিস"}
                  </span>
                </p>
                <p>
                  <span className="text-[#516a65]">পরিশোধের সময়: </span>
                  <span className="font-bold text-[#0f2421]">
                    {receiptAssessment.paid_at
                      ? formatBanglaDateTime(receiptAssessment.paid_at)
                      : "—"}
                  </span>
                </p>
              </div>

              <div className="mt-5 rounded-xl border border-[#dceae4] bg-[#f8faf9] p-4">
                <div className="flex justify-between text-sm">
                  <span>নির্ধারিত কর (সারচার্জসহ)</span>
                  <span className="font-bold">
                    {formatBdt(receiptAssessment.total_payable_bdt)}
                  </span>
                </div>
                <div className="mt-1 flex justify-between text-base font-bold text-[#00523c]">
                  <span>মোট পরিশোধিত টাকা</span>
                  <span>{formatBdt(receiptAssessment.paid_amount_bdt)}</span>
                </div>
                <div className="mt-1 flex justify-between text-sm text-[#8f1024]">
                  <span>বকেয়া</span>
                  <span>{formatBdt(receiptAssessment.due_amount_bdt)}</span>
                </div>
              </div>

              <p className="mt-4 text-center text-xs text-[#516a65]">
                এটি স্মার্ট কৈজুরী ডিজিটাল পোর্টাল থেকে প্রস্তুতকৃত কম্পিউটারাইজড রশিদ।
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
