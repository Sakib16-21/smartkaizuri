"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import { COMPLAINT_CATEGORY_LABELS } from "@/lib/constants/labels";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, Label } from "@/components/ui/primitives";

interface WardOption {
  id: string;
  ward_number: number;
  name_bn: string;
}

export function ComplaintForm({ wards }: { wards: WardOption[] }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [wardId, setWardId] = useState(wards[0]?.id ?? "");
  const [category, setCategory] = useState("ROAD");
  const [location, setLocation] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<{
    tracking_number: string;
    phone_last4: string;
  } | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/v1/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          complainant_name: name,
          complainant_phone: phone,
          ward_id: wardId,
          category,
          location_description: location,
          title,
          description,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(
          json?.error?.message_bn ?? "অভিযোগ জমা দেওয়া যায়নি। আবার চেষ্টা করুন।"
        );
        return;
      }

      setResult({
        tracking_number: json.data.tracking_number,
        phone_last4: json.data.phone_last4,
      });
    } catch {
      setErrorMsg("ইন্টারনেট সংযোগে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <Card className="space-y-4 border-[#a8dbc3] bg-[#f2faf6] text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-[#006a4e]" />
        <h2 className="text-2xl font-bold text-[#00523c]">
          আপনার অভিযোগ সফলভাবে জমা হয়েছে!
        </h2>
        <p className="text-base text-[#14211d]">
          অভিযোগের অগ্রগতি জানতে নিচের নম্বরটি লিখে রাখুন বা স্ক্রিনশট নিয়ে রাখুন:
        </p>
        <div className="mx-auto max-w-sm rounded-xl border-2 border-[#006a4e] bg-white p-4">
          <p className="text-xs font-semibold text-[#52635d]">অভিযোগ ট্র্যাকিং নম্বর</p>
          <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-[#006a4e]">
            {result.tracking_number}
          </p>
          <p className="mt-1 text-xs text-[#52635d]">
            যাচাই কোড (মোবাইলের শেষ ৪ সংখ্যা): <strong>{result.phone_last4}</strong>
          </p>
        </div>
        <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
          <Link
            href={`/complaints/track?number=${encodeURIComponent(result.tracking_number)}`}
            className="inline-flex min-h-12 items-center justify-center rounded-lg bg-[#006a4e] px-6 font-semibold text-white hover:bg-[#00523c]"
          >
            অভিযোগের অবস্থা দেখুন
          </Link>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setResult(null);
              setTitle("");
              setDescription("");
              setLocation("");
            }}
          >
            আরেকটি অভিযোগ জানান
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <p className="mb-5 rounded-lg bg-[#eef6f2] p-3.5 text-sm text-[#1f3b32]">
        আপনার নাম ও মোবাইল নম্বর সম্পূর্ণ গোপন রাখা হবে। শুধু দায়িত্বপ্রাপ্ত কর্মকর্তা আপনার অভিযোগের নিষ্পত্তির জন্য এগুলো দেখবেন।
      </p>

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
            <Label htmlFor="name">আপনার নাম *</Label>
            <Input
              id="name"
              required
              placeholder="উদাহরণ: মোঃ করিম মিয়া"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="phone">মোবাইল নম্বর *</Label>
            <Input
              id="phone"
              type="tel"
              required
              placeholder="017XXXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="ward">ওয়ার্ড নির্বাচন করুন *</Label>
            <select
              id="ward"
              value={wardId}
              onChange={(e) => setWardId(e.target.value)}
              className="min-h-12 w-full rounded-lg border border-[#c5d4ce] bg-white px-3 text-base focus-visible:border-[#006a4e] focus-visible:outline-none"
            >
              {wards.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name_bn}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="category">সমস্যার ধরন *</Label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="min-h-12 w-full rounded-lg border border-[#c5d4ce] bg-white px-3 text-base focus-visible:border-[#006a4e] focus-visible:outline-none"
            >
              {Object.entries(COMPLAINT_CATEGORY_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="location">এলাকা / গ্রামের নাম ও স্থান *</Label>
          <Input
            id="location"
            required
            placeholder="যেমন: বাজার সংলগ্ন পূর্ব পাড়া রাস্তা"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="title">অভিযোগের সংক্ষিপ্ত শিরোনাম *</Label>
          <Input
            id="title"
            required
            placeholder="যেমন: ভাঙা কালভার্ট মেরামত প্রয়োজন"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="description">বিস্তারিত বিবরণ *</Label>
          <textarea
            id="description"
            rows={4}
            required
            placeholder="সমস্যাটি কী এবং কতদিন ধরে হচ্ছে তা সহজ ভাষায় লিখুন..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-lg border border-[#c5d4ce] bg-white px-4 py-3 text-base text-[#14211d] placeholder:text-[#748780] focus-visible:border-[#006a4e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006a4e]/25"
          />
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          <Send className="h-5 w-5" />
          <span>{submitting ? "জমা হচ্ছে..." : "অভিযোগ জমা দিন"}</span>
        </Button>
      </form>
    </Card>
  );
}
