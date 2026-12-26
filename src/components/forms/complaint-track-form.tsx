"use client";

import { useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { AlertCircle, SearchCheck } from "lucide-react";
import {
  COMPLAINT_CATEGORY_LABELS,
  COMPLAINT_STATUS_META,
} from "@/lib/constants/labels";
import { formatBanglaDateTime } from "@/lib/utils";
import type { ComplaintStatus } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, Label } from "@/components/ui/primitives";
import { StatusBadge } from "@/components/shared/status-badge";

interface TrackedComplaint {
  tracking_number: string;
  category: string;
  status: ComplaintStatus;
  created_at: string;
  updated_at: string;
  updates: {
    id: string;
    new_status: ComplaintStatus;
    note_bn: string;
    created_at: string;
  }[];
}

export function ComplaintTrackForm() {
  const sp = useSearchParams();
  const [trackingNumber, setTrackingNumber] = useState(
    sp.get("number") ?? ""
  );
  const [phoneLast4, setPhoneLast4] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [tracked, setTracked] = useState<TrackedComplaint | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    setTracked(null);
    setLoading(true);

    try {
      const res = await fetch("/api/v1/complaints/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tracking_number: trackingNumber.trim().toUpperCase(),
          phone_last4: phoneLast4.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(
          json?.error?.message_bn ??
            "অভিযোগের তথ্য মেলেনি। নম্বর ও শেষ ৪ সংখ্যা যাচাই করুন।"
        );
        return;
      }
      setTracked(json.data);
    } catch {
      setErrorMsg("ইন্টারনেট সংযোগে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        {errorMsg && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2 rounded-lg border border-[#f2c6cc] bg-[#fdf2f4] p-3 text-sm text-[#8f1024]"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="trackingNumber">অভিযোগ ট্র্যাকিং নম্বর *</Label>
              <Input
                id="trackingNumber"
                required
                placeholder="উদাহরণ: KJ-2026-AB12CD"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phoneLast4">মোবাইল নম্বরের শেষ ৪ সংখ্যা *</Label>
              <Input
                id="phoneLast4"
                required
                maxLength={4}
                inputMode="numeric"
                placeholder="যেমন: 5678"
                value={phoneLast4}
                onChange={(e) => setPhoneLast4(e.target.value.replace(/\D/g, ""))}
              />
            </div>
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            <SearchCheck className="h-5 w-5" />
            <span>{loading ? "খোঁজা হচ্ছে..." : "অভিযোগের অবস্থা দেখুন"}</span>
          </Button>
        </form>
      </Card>

      {tracked && (
        <Card className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#52635d]">ট্র্যাকিং নম্বর</p>
              <p className="font-mono text-xl font-bold text-[#006a4e]">
                {tracked.tracking_number}
              </p>
            </div>
            <StatusBadge
              meta={
                COMPLAINT_STATUS_META[tracked.status] ??
                COMPLAINT_STATUS_META.SUBMITTED
              }
            />
          </div>

          <div className="grid gap-3 rounded-lg bg-[#f8faf9] p-4 text-sm sm:grid-cols-2">
            <div>
              <span className="text-[#52635d]">সমস্যার ধরন: </span>
              <strong>
                {COMPLAINT_CATEGORY_LABELS[tracked.category] ?? "অন্যান্য"}
              </strong>
            </div>
            <div>
              <span className="text-[#52635d]">জমার তারিখ: </span>
              <strong>{formatBanglaDateTime(tracked.created_at)}</strong>
            </div>
          </div>

          <div>
            <h2 className="mb-3 text-base font-bold text-[#14211d]">
              অগ্রগতির বিবরণ
            </h2>
            <ol className="space-y-3 border-l-2 border-[#c5d4ce] pl-4">
              {tracked.updates.length === 0 ? (
                <li className="text-sm text-[#52635d]">
                  অভিযোগটি জমা হয়েছে এবং পর্যালোচনার অপেক্ষায় আছে।
                </li>
              ) : (
                tracked.updates.map((upd) => (
                  <li key={upd.id} className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge
                        meta={
                          COMPLAINT_STATUS_META[upd.new_status] ??
                          COMPLAINT_STATUS_META.SUBMITTED
                        }
                      />
                      <span className="text-xs text-[#52635d]">
                        {formatBanglaDateTime(upd.created_at)}
                      </span>
                    </div>
                    <p className="text-sm text-[#243630]">{upd.note_bn}</p>
                  </li>
                ))
              )}
            </ol>
          </div>
        </Card>
      )}
    </div>
  );
}
