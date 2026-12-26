"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { AVAILABILITY_META } from "@/lib/constants/labels";
import type { AvailabilityStatus } from "@/types/api";
import { Card, Label } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/shared/status-badge";

interface AvailItem {
  representative_id: string;
  status: AvailabilityStatus;
  status_note_bn: string | null;
  representative: { name_bn: string; designation_bn: string };
}

export default function AdminAvailabilityPage() {
  const [items, setItems] = useState<AvailItem[]>([]);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [statuses, setStatuses] = useState<Record<string, AvailabilityStatus>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/v1/availability", { cache: "no-store" });
    const json = await res.json();
    if (json?.success && Array.isArray(json.data)) {
      setItems(json.data);
      const sMap: Record<string, AvailabilityStatus> = {};
      const nMap: Record<string, string> = {};
      for (const row of json.data as AvailItem[]) {
        sMap[row.representative_id] = row.status;
        nMap[row.representative_id] = row.status_note_bn ?? "";
      }
      setStatuses(sMap);
      setNotes(nMap);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function handleSave(repId: string) {
    setMsg(null);
    setSavingId(repId);
    try {
      const res = await fetch("/api/v1/admin/availability", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          representative_id: repId,
          status: statuses[repId],
          status_note_bn: notes[repId] || null,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setMsg({
          ok: false,
          text: json?.error?.message_bn ?? "উপস্থিতি হালনাগাদ করা যায়নি।",
        });
        return;
      }
      setMsg({ ok: true, text: "উপস্থিতির তথ্য সফলভাবে হালনাগাদ হয়েছে।" });
      await load();
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#14211d]">
          চেয়ারম্যান ও সদস্যদের উপস্থিতি হালনাগাদ
        </h1>
        <p className="text-sm text-[#52635d]">
          এখানে ম্যানুয়ালি বর্তমান অবস্থা পরিবর্তন করুন। কোনো স্বয়ংক্রিয় অবস্থান ট্র্যাকিং নেই।
        </p>
      </div>

      {msg && (
        <div
          className={`flex items-center gap-2 rounded-lg p-3 text-sm ${
            msg.ok ? "bg-[#e3f5ec] text-[#00523c]" : "bg-[#fdf2f4] text-[#8f1024]"
          }`}
        >
          {msg.ok ? <CheckCircle2 className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
          <span>{msg.text}</span>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((item) => (
          <Card key={item.representative_id} className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-bold text-[#14211d]">
                  {item.representative.name_bn}
                </h2>
                <p className="text-xs text-[#52635d]">
                  {item.representative.designation_bn}
                </p>
              </div>
              <StatusBadge meta={AVAILABILITY_META[item.status]} />
            </div>

            <div className="space-y-1.5">
              <Label>নতুন অবস্থা</Label>
              <select
                value={statuses[item.representative_id] ?? item.status}
                onChange={(e) =>
                  setStatuses((prev) => ({
                    ...prev,
                    [item.representative_id]: e.target.value as AvailabilityStatus,
                  }))
                }
                className="min-h-11 w-full rounded-lg border border-[#c5d4ce] bg-white px-3 text-sm"
              >
                {Object.entries(AVAILABILITY_META).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.labelBn}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label>সংক্ষিপ্ত মন্তব্য (ঐচ্ছিক)</Label>
              <Input
                value={notes[item.representative_id] ?? ""}
                onChange={(e) =>
                  setNotes((prev) => ({
                    ...prev,
                    [item.representative_id]: e.target.value,
                  }))
                }
                placeholder="যেমন: দুপুর ২টার পর অফিসে থাকবেন"
              />
            </div>

            <Button
              onClick={() => void handleSave(item.representative_id)}
              disabled={savingId === item.representative_id}
              className="w-full"
            >
              {savingId === item.representative_id
                ? "সংরক্ষণ হচ্ছে..."
                : "হালনাগাদ করুন"}
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
