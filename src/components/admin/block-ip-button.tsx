"use client";

import { useState } from "react";
import { Ban, CheckCircle2 } from "lucide-react";

export function BlockIpButton({ ipAddress }: { ipAddress: string }) {
  const [busy, setBusy] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function handleBlock() {
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch("/api/v1/admin/blocked-ips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ip_address: ipAddress,
          reason_bn: "নাগরিক পরামর্শ ফর্মে অপব্যবহার / স্প্যাম",
          hours: 24,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setErr(json?.error?.message_bn ?? "ব্লক করা যায়নি।");
        return;
      }
      setBlocked(true);
    } catch {
      setErr("সংযোগে সমস্যা হয়েছে।");
    } finally {
      setBusy(false);
    }
  }

  if (blocked) {
    return (
      <span className="inline-flex items-center gap-1 rounded-lg bg-[#fdf2f4] px-2.5 py-1 text-xs font-semibold text-[#8f1024]">
        <CheckCircle2 className="h-3.5 w-3.5" /> ২৪ ঘণ্টার জন্য ব্লকড
      </span>
    );
  }

  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={() => void handleBlock()}
        disabled={busy}
        className="inline-flex items-center gap-1 rounded-lg border border-[#f2c6cc] bg-[#fdf2f4] px-2.5 py-1 text-xs font-semibold text-[#8f1024] hover:bg-[#fae2e6] disabled:opacity-60"
      >
        <Ban className="h-3.5 w-3.5" />
        <span>{busy ? "ব্লক হচ্ছে..." : "এই IP ব্লক করুন (২৪ ঘণ্টা)"}</span>
      </button>
      {err && <span className="text-xs text-[#8f1024]">{err}</span>}
    </div>
  );
}
