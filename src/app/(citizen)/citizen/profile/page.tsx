"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, Label } from "@/components/ui/primitives";

export default function CitizenProfilePage() {
  const [fullNameBn, setFullNameBn] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    fetch("/api/v1/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (json?.success && json.data) {
          setFullNameBn(json.data.fullNameBn ?? "");
          setPhone(json.data.phone ?? "");
        }
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg(null);
    setSaving(true);
    try {
      const res = await fetch("/api/v1/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name_bn: fullNameBn,
          phone: phone || null,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setMsg({
          type: "err",
          text: json?.error?.message_bn ?? "প্রোফাইল হালনাগাদ করা যায়নি।",
        });
        return;
      }
      setMsg({ type: "ok", text: "আপনার তথ্য সফলভাবে সংরক্ষিত হয়েছে।" });
    } catch {
      setMsg({ type: "err", text: "সংযোগে সমস্যা হয়েছে। আবার চেষ্টা করুন।" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-xl space-y-5">
      <h1 className="text-2xl font-bold text-[#14211d]">আমার প্রোফাইল</h1>
      <Card>
        {loading ? (
          <p className="text-sm text-[#52635d]">তথ্য লোড হচ্ছে...</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {msg && (
              <div
                className={`flex items-center gap-2 rounded-lg p-3 text-sm ${
                  msg.type === "ok"
                    ? "bg-[#e3f5ec] text-[#00523c]"
                    : "bg-[#fdf2f4] text-[#8f1024]"
                }`}
              >
                {msg.type === "ok" ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : (
                  <AlertCircle className="h-5 w-5" />
                )}
                <span>{msg.text}</span>
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="fullNameBn">পুরো নাম (বাংলায়)</Label>
              <Input
                id="fullNameBn"
                value={fullNameBn}
                onChange={(e) => setFullNameBn(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">মোবাইল নম্বর</Label>
              <Input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="017XXXXXXXX"
              />
            </div>
            <Button type="submit" disabled={saving}>
              {saving ? "সংরক্ষণ হচ্ছে..." : "পরিবর্তন সংরক্ষণ করুন"}
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}
