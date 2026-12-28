"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus, CheckCircle2, AlertCircle, Banknote } from "lucide-react";
import { toBanglaDigits } from "@/lib/utils";
import { Card } from "@/components/ui/primitives";

export interface AdminWardOption {
  id: string;
  ward_number: number;
}

export interface AdminHoldingRow {
  id: string;
  holding_number: string;
  owner_name_bn: string;
  phone: string | null;
  village_bn: string | null;
  holding_type: string;
  annual_tax_bdt: number;
  ward_number: number | null;
  assessments: {
    id: string;
    fiscal_year: string;
    assessed_amount_bdt: number;
    surcharge_bdt: number;
    paid_amount_bdt: number;
    status: string;
    receipt_number: string | null;
    payment_method: string | null;
  }[];
}

export function HoldingTaxManager({
  wards,
  initialRows,
}: {
  wards: AdminWardOption[];
  initialRows: AdminHoldingRow[];
}) {
  const router = useRouter();
  const [holdingNumber, setHoldingNumber] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [phone, setPhone] = useState("");
  const [wardId, setWardId] = useState("");
  const [village, setVillage] = useState("");
  const [holdingType, setHoldingType] = useState("RESIDENTIAL");
  const [annualTax, setAnnualTax] = useState("");
  const [fiscalYear, setFiscalYear] = useState("২০২৫-২৬");
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleCreateHolding(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/admin/holding-tax", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          holding_number: holdingNumber,
          owner_name_bn: ownerName,
          phone,
          ward_id: wardId,
          village_bn: village,
          holding_type: holdingType,
          annual_tax_bdt: Number(annualTax || 0),
          fiscal_year: fiscalYear,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({
          type: "error",
          text: json?.error?.message_bn ?? "হোল্ডিং সংরক্ষণ করা যায়নি।",
        });
        return;
      }

      setFeedback({
        type: "success",
        text: `হোল্ডিং নাম্বার ${json.data.holding_number} সফলভাবে যুক্ত হয়েছে।`,
      });
      setHoldingNumber("");
      setOwnerName("");
      setPhone("");
      setVillage("");
      setAnnualTax("");
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "নেটওয়ার্ক ত্রুটি হয়েছে। আবার চেষ্টা করুন।",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleMarkPaidCash(assessmentId: string, dueAmount: number) {
    setFeedback(null);
    setBusyId(assessmentId);
    try {
      const res = await fetch("/api/v1/admin/holding-tax/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "record_payment",
          assessment_id: assessmentId,
          amount_bdt: dueAmount,
          payment_method: "CASH",
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({
          type: "error",
          text: json?.error?.message_bn ?? "পেমেন্ট সংরক্ষণ করা যায়নি।",
        });
        return;
      }

      setFeedback({
        type: "success",
        text: `নগদ পরিশোধ রেকর্ড হয়েছে। রশিদ নং: ${json.data.receipt_number}`,
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "নেটওয়ার্ক ত্রুটি হয়েছে। আবার চেষ্টা করুন।",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`flex items-start gap-2 rounded-xl border p-3.5 text-sm ${
            feedback.type === "success"
              ? "border-[#a8dbc3] bg-[#e3f5ec] text-[#00523c]"
              : "border-[#f2c6cc] bg-[#fdf2f4] text-[#8f1024]"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Add Holding Account Form */}
      <Card>
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#0f2421]">
          <Plus className="h-5 w-5 text-[#16a36e]" />
          <span>নতুন হোল্ডিং অ্যাকাউন্ট ও কর যুক্ত করুন</span>
        </h2>
        <form
          onSubmit={handleCreateHolding}
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          <input
            type="text"
            required
            value={holdingNumber}
            onChange={(e) => setHoldingNumber(e.target.value)}
            placeholder="হোল্ডিং নাম্বার (যেমন: 0001000616)"
            className="min-h-11 rounded-lg border border-[#c5d4ce] px-3 text-sm"
          />
          <input
            type="text"
            required
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
            placeholder="মালিকের পুরো নাম (বাংলায়)"
            className="min-h-11 rounded-lg border border-[#c5d4ce] px-3 text-sm"
          />
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="মোবাইল নম্বর (ঐচ্ছিক)"
            className="min-h-11 rounded-lg border border-[#c5d4ce] px-3 text-sm"
          />
          <select
            value={wardId}
            onChange={(e) => setWardId(e.target.value)}
            className="min-h-11 rounded-lg border border-[#c5d4ce] bg-white px-3 text-sm"
          >
            <option value="">ওয়ার্ড নির্বাচন করুন</option>
            {wards.map((w) => (
              <option key={w.id} value={w.id}>
                ওয়ার্ড {toBanglaDigits(w.ward_number)}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={village}
            onChange={(e) => setVillage(e.target.value)}
            placeholder="গ্রাম / মহল্লা"
            className="min-h-11 rounded-lg border border-[#c5d4ce] px-3 text-sm"
          />
          <select
            value={holdingType}
            onChange={(e) => setHoldingType(e.target.value)}
            className="min-h-11 rounded-lg border border-[#c5d4ce] bg-white px-3 text-sm"
          >
            <option value="RESIDENTIAL">আবাসিক</option>
            <option value="COMMERCIAL">বাণিজ্যিক</option>
            <option value="MIXED">মিশ্র</option>
            <option value="INSTITUTIONAL">প্রাতিষ্ঠানিক</option>
            <option value="OTHER">অন্যান্য</option>
          </select>
          <input
            type="number"
            min="0"
            required
            value={annualTax}
            onChange={(e) => setAnnualTax(e.target.value)}
            placeholder="বার্ষিক করের পরিমাণ (টাকা)"
            className="min-h-11 rounded-lg border border-[#c5d4ce] px-3 text-sm"
          />
          <input
            type="text"
            value={fiscalYear}
            onChange={(e) => setFiscalYear(e.target.value)}
            placeholder="অর্থবছর (যেমন: ২০২৫-২৬)"
            className="min-h-11 rounded-lg border border-[#c5d4ce] px-3 text-sm"
          />
          <button
            type="submit"
            disabled={submitting}
            className="min-h-11 rounded-lg bg-[#006a4e] px-4 text-sm font-bold text-white hover:bg-[#00523c] disabled:opacity-60"
          >
            {submitting ? "সংরক্ষণ হচ্ছে..." : "যুক্ত করুন"}
          </button>
        </form>
      </Card>

      {/* Holdings List */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-[#0f2421]">
          নিবন্ধিত হোল্ডিংসমূহ ({toBanglaDigits(initialRows.length)})
        </h2>
        {initialRows.length === 0 ? (
          <Card className="text-center text-sm text-[#516a65]">
            এখনো কোনো হোল্ডিং ট্যাক্স অ্যাকাউন্ট যুক্ত করা হয়নি।
          </Card>
        ) : (
          initialRows.map((row) => (
            <Card key={row.id} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-base font-bold text-[#0f6e4c]">
                    {row.holding_number}
                  </p>
                  <p className="text-sm font-semibold text-[#0f2421]">
                    {row.owner_name_bn}
                    {row.ward_number
                      ? ` • ওয়ার্ড ${toBanglaDigits(row.ward_number)}`
                      : ""}
                    {row.village_bn ? ` • ${row.village_bn}` : ""}
                  </p>
                </div>
                <span className="rounded-full bg-[#eef9f4] px-3 py-1 text-xs font-semibold text-[#0f6e4c]">
                  বার্ষিক কর: ৳ {toBanglaDigits(row.annual_tax_bdt)}
                </span>
              </div>

              {row.assessments.length > 0 && (
                <div className="divide-y divide-[#dceae4] rounded-xl border border-[#dceae4] bg-[#f8faf9]">
                  {row.assessments.map((a) => {
                    const due = Math.max(
                      a.assessed_amount_bdt + a.surcharge_bdt - a.paid_amount_bdt,
                      0
                    );
                    const isPaid = a.status === "PAID" || due <= 0;
                    return (
                      <div
                        key={a.id}
                        className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
                      >
                        <div>
                          <span className="font-bold text-[#0f2421]">
                            {a.fiscal_year}
                          </span>
                          <span className="ml-2 text-xs text-[#516a65]">
                            পরিশোধিত: ৳ {toBanglaDigits(a.paid_amount_bdt)} • বকেয়া: ৳{" "}
                            {toBanglaDigits(due)}
                          </span>
                          {a.receipt_number && (
                            <span className="ml-2 font-mono text-xs text-[#0f6e4c]">
                              ({a.receipt_number})
                            </span>
                          )}
                        </div>
                        {isPaid ? (
                          <span className="rounded-full bg-[#e3f5ec] px-2.5 py-0.5 text-xs font-bold text-[#00523c]">
                            পরিশোধিত
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={busyId === a.id}
                            onClick={() => handleMarkPaidCash(a.id, due)}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#0d4d41] px-3 text-xs font-semibold text-white hover:bg-[#00523c] disabled:opacity-60"
                          >
                            <Banknote className="h-3.5 w-3.5" />
                            <span>
                              {busyId === a.id
                                ? "হচ্ছে..."
                                : "নগদ পরিশোধ রেকর্ড"}
                            </span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
