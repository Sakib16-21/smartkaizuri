"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, AlertCircle, Plus } from "lucide-react";
import { NOTICE_CATEGORY_LABELS, NOTICE_STATUS_META } from "@/lib/constants/labels";
import type { NoticeStatus } from "@/types/api";
import { Card, Label } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/shared/status-badge";

interface NoticeRow {
  id: string;
  title_bn: string;
  category: string;
  status: NoticeStatus;
  is_important: boolean;
  created_at: string;
}

export default function AdminNoticesPage() {
  const [rows, setRows] = useState<NoticeRow[]>([]);
  const [titleBn, setTitleBn] = useState("");
  const [summaryBn, setSummaryBn] = useState("");
  const [bodyBn, setBodyBn] = useState("");
  const [category, setCategory] = useState("GENERAL");
  const [status, setStatus] = useState<NoticeStatus>("DRAFT");
  const [isImportant, setIsImportant] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    const res = await fetch("/api/v1/admin/notices", { cache: "no-store" });
    const json = await res.json();
    if (json?.success && Array.isArray(json.data)) {
      setRows(json.data);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function handleCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg(null);
    setSaving(true);
    try {
      const res = await fetch("/api/v1/admin/notices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title_bn: titleBn,
          summary_bn: summaryBn || null,
          body_bn: bodyBn,
          category,
          status,
          is_important: isImportant,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setMsg({ ok: false, text: json?.error?.message_bn ?? "নোটিশ সংরক্ষণ হয়নি।" });
        return;
      }
      setMsg({ ok: true, text: "নোটিশ সফলভাবে সংরক্ষিত হয়েছে।" });
      setTitleBn("");
      setSummaryBn("");
      setBodyBn("");
      setIsImportant(false);
      await load();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#14211d]">নোটিশ ব্যবস্থাপনা</h1>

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

      <Card>
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#14211d]">
          <Plus className="h-5 w-5 text-[#006a4e]" /> নতুন নোটিশ তৈরি করুন
        </h2>
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-1.5">
            <Label>শিরোনাম *</Label>
            <Input
              required
              value={titleBn}
              onChange={(e) => setTitleBn(e.target.value)}
              placeholder="নোটিশের শিরোনাম বাংলায় লিখুন"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>ধরন</Label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="min-h-11 w-full rounded-lg border border-[#c5d4ce] bg-white px-3 text-sm"
              >
                {Object.entries(NOTICE_CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>অবস্থা</Label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as NoticeStatus)}
                className="min-h-11 w-full rounded-lg border border-[#c5d4ce] bg-white px-3 text-sm"
              >
                <option value="DRAFT">খসড়া</option>
                <option value="PENDING_APPROVAL">অনুমোদনের অপেক্ষায়</option>
                <option value="PUBLISHED">প্রকাশ করুন</option>
                <option value="ARCHIVED">সংরক্ষিত</option>
              </select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>সংক্ষিপ্ত সারসংক্ষেপ</Label>
            <Input
              value={summaryBn}
              onChange={(e) => setSummaryBn(e.target.value)}
              placeholder="তালিকায় দেখানোর সংক্ষিপ্ত বিবরণ"
            />
          </div>
          <div className="space-y-1.5">
            <Label>বিস্তারিত বিবরণ *</Label>
            <textarea
              required
              rows={4}
              value={bodyBn}
              onChange={(e) => setBodyBn(e.target.value)}
              className="w-full rounded-lg border border-[#c5d4ce] p-3 text-base"
            />
          </div>
          <label className="flex items-center gap-2 text-sm font-medium text-[#14211d]">
            <input
              type="checkbox"
              checked={isImportant}
              onChange={(e) => setIsImportant(e.target.checked)}
              className="h-4 w-4 accent-[#c8102e]"
            />
            জরুরি নোটিশ হিসেবে হাইলাইট করুন
          </label>
          <Button type="submit" disabled={saving}>
            {saving ? "সংরক্ষণ হচ্ছে..." : "নোটিশ সংরক্ষণ করুন"}
          </Button>
        </form>
      </Card>

      <div className="space-y-3">
        {rows.map((r) => (
          <Card key={r.id} className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-bold text-[#14211d]">{r.title_bn}</p>
              <p className="text-xs text-[#52635d]">
                {NOTICE_CATEGORY_LABELS[r.category] ?? "সাধারণ"}
              </p>
            </div>
            <StatusBadge meta={NOTICE_STATUS_META[r.status]} />
          </Card>
        ))}
      </div>
    </div>
  );
}
