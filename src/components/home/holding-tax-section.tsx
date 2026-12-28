"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Home,
  ArrowRight,
  Search,
  ReceiptText,
  CreditCard,
  Printer,
} from "lucide-react";

const STEPS = [
  {
    step: "ধাপ ১",
    title: "নাম্বার দিয়ে খুঁজুন",
    desc: "হোল্ডিং ট্যাক্স নাম্বার লিখুন",
    icon: Search,
  },
  {
    step: "ধাপ ২",
    title: "বকেয়া দেখুন",
    desc: "বছর অনুযায়ী কর ও অবস্থা",
    icon: ReceiptText,
  },
  {
    step: "ধাপ ৩",
    title: "bKash এ পরিশোধ",
    desc: "নিরাপদ অনলাইন পেমেন্ট",
    icon: CreditCard,
  },
  {
    step: "ধাপ ৪",
    title: "রশিদ প্রিন্ট",
    desc: "যেকোনো সময় আবার প্রিন্ট করুন",
    icon: Printer,
  },
] as const;

export function HoldingTaxSection() {
  const router = useRouter();
  const [holdingNumber, setHoldingNumber] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleaned = holdingNumber.trim();
    if (cleaned.length < 3) {
      setErrorMsg("অনুগ্রহ করে আপনার সঠিক হোল্ডিং ট্যাক্স নাম্বার লিখুন।");
      return;
    }
    setErrorMsg(null);
    router.push(`/holding-tax?number=${encodeURIComponent(cleaned)}`);
  }

  return (
    <section
      id="holding-tax"
      aria-labelledby="holding-tax-heading"
      className="holding-tax-hero rounded-2xl border border-[#bce3d1] bg-gradient-to-br from-[#e7f7f0] via-[#f5faf8] to-white p-5 shadow-xs sm:p-7"
    >
      <div className="grid items-center gap-6 2xl:grid-cols-12">
        {/* Left: Badge, Title, Form */}
        <div className="space-y-4 2xl:col-span-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dcf5e8] px-3 py-1 text-xs font-semibold text-[#0f6e4c]">
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            <span>অনলাইন কর পরিশোধ</span>
          </span>

          <div className="space-y-2">
            <h2
              id="holding-tax-heading"
              className="text-2xl font-bold leading-snug text-[#0f2421] sm:text-3xl"
            >
              হোল্ডিং ট্যাক্স অনলাইনে পরিশোধ করুন
            </h2>
            <p className="text-sm leading-relaxed text-[#516a65] sm:text-base">
              লগইন ছাড়াই আপনার হোল্ডিং ট্যাক্স নাম্বার দিয়ে বকেয়া দেখুন, bKash এ পরিশোধ করুন এবং রশিদ প্রিন্ট করুন।
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-2" noValidate>
            <label
              htmlFor="home-holding-number"
              className="block text-sm font-semibold text-[#0f2421]"
            >
              হোল্ডিং ট্যাক্স নাম্বার
            </label>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <input
                id="home-holding-number"
                type="text"
                inputMode="text"
                value={holdingNumber}
                onChange={(e) => {
                  setHoldingNumber(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="যেমন: 0001000616"
                className="min-h-12 flex-1 rounded-xl border border-[#dceae4] bg-white px-4 text-base text-[#0f2421] shadow-xs focus-visible:border-[#16a36e] focus-visible:outline-none"
              />
              <button
                type="submit"
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#16a36e] px-6 text-base font-bold text-white shadow-xs transition-colors hover:bg-[#10865a]"
              >
                <span>বকেয়া দেখুন</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {errorMsg && (
              <p role="alert" className="text-xs font-semibold text-[#c8102e]">
                {errorMsg}
              </p>
            )}
            <p className="text-xs text-[#516a65]">
              নাম্বারটি আপনার স্মার্ট কার্ড বা পূর্বের রশিদে পাবেন। না পেলে ইউনিয়ন পরিষদ অফিসে যোগাযোগ করুন।
            </p>
          </form>
        </div>

        {/* Right: 2x2 Step Cards */}
        <div className="grid gap-3 sm:grid-cols-2 2xl:col-span-6">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="flex items-start gap-3 rounded-2xl border border-[#dceae4] bg-white p-4 shadow-xs"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e7f7f0] text-[#0f6e4c]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[#516a65]">
                    {item.step}
                  </p>
                  <p className="text-sm font-bold text-[#0f2421]">
                    {item.title}
                  </p>
                  <p className="text-xs text-[#516a65]">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
