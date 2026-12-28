"use client";

import { useState, type FormEvent } from "react";
import { Lightbulb, Send, CheckCircle2, AlertCircle } from "lucide-react";

const SUGGESTION_CATEGORIES = [
  { value: "NEW_FEATURE", label: "নতুন সুবিধা বা ফিচার" },
  { value: "INFORMATION", label: "নতুন তথ্য বা আপডেট" },
  { value: "DESIGN", label: "ডিজাইন ও পড়ার সুবিধা" },
  { value: "MOBILE_EXPERIENCE", label: "মোবাইলে ব্যবহারের সুবিধা" },
  { value: "BUG_FIX", label: "কোনো ভুল বা সমস্যা" },
  { value: "OTHER", label: "অন্যান্য পরামর্শ" },
] as const;

export function SuggestionSection() {
  const [category, setCategory] = useState("NEW_FEATURE");
  const [title, setTitle] = useState("");
  const [suggestionText, setSuggestionText] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/v1/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          title,
          suggestion_text: suggestionText,
          suggester_name: name,
          suggester_phone: phone,
          website_url: websiteUrl,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(
          json?.error?.message_bn ??
            "পরামর্শ জমা দেওয়া যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।"
        );
        return;
      }

      setSubmitted(true);
      setTitle("");
      setSuggestionText("");
      setName("");
      setPhone("");
    } catch {
      setErrorMsg("ইন্টারনেট সংযোগে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="suggestions"
      aria-labelledby="suggestions-heading"
      className="rounded-2xl border border-[#bce3d1] bg-[#eef9f4] p-6 shadow-xs sm:p-8"
    >
      <div className="grid gap-8 2xl:grid-cols-5">
        <div className="space-y-3 2xl:col-span-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#0f6e4c] ring-1 ring-[#cce8db]">
            <Lightbulb className="h-4 w-4 text-[#16a36e]" aria-hidden="true" />
            <span>আপনার মতামত গুরুত্বপূর্ণ</span>
          </span>
          <h2
            id="suggestions-heading"
            className="text-2xl font-bold leading-snug text-[#0f2421] sm:text-3xl"
          >
            ওয়েবসাইট উন্নয়নে পরামর্শ দিন
          </h2>
          <p className="text-sm leading-relaxed text-[#516a65] sm:text-base">
            এই ওয়েবসাইটে আর কী কী নতুন সুবিধা, তথ্য বা পরিবর্তন যুক্ত করলে আপনাদের উপকার হবে তা সহজ ভাষায় লিখে জানান।
          </p>
          <p className="text-xs leading-relaxed text-[#516a65]">
            * লগইন ছাড়াই পরামর্শ দিতে পারবেন। নাম ও মোবাইল নম্বর ঐচ্ছিক। নিরাপত্তা ও অপব্যবহার রোধে প্রেরকের IP ঠিকানা ও ডিভাইসের তথ্য শুধু অ্যাডমিনের জন্য সংরক্ষিত থাকে।
          </p>
        </div>

        <div className="rounded-2xl border border-[#dceae4] bg-white p-5 shadow-xs sm:p-6 2xl:col-span-3">
          {submitted ? (
            <div className="space-y-3 py-6 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-[#16a36e]" />
              <h3 className="text-xl font-bold text-[#0f2421]">
                ধন্যবাদ! আপনার পরামর্শ আমরা পেয়েছি।
              </h3>
              <p className="text-sm text-[#516a65]">
                আপনার মূল্যবান মতামত পর্যালোচনা করে ভবিষ্যৎ আপডেটে যুক্ত করার চেষ্টা করা হবে।
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-2 inline-flex min-h-11 items-center justify-center rounded-xl border border-[#dceae4] bg-white px-5 text-sm font-semibold text-[#0f6e4c] hover:bg-[#e7f7f0]"
              >
                আরেকটি পরামর্শ দিন
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-[#f2c6cc] bg-[#fdf2f4] p-3 text-sm text-[#8f1024]"
                >
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="suggestion-category"
                    className="block text-sm font-semibold text-[#0f2421]"
                  >
                    পরামর্শের ধরন
                  </label>
                  <select
                    id="suggestion-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="min-h-12 w-full rounded-xl border border-[#c5d4ce] bg-white px-3 text-base text-[#0f2421] focus-visible:border-[#16a36e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16a36e]/20"
                  >
                    {SUGGESTION_CATEGORIES.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="suggestion-title"
                    className="block text-sm font-semibold text-[#0f2421]"
                  >
                    সংক্ষিপ্ত শিরোনাম *
                  </label>
                  <input
                    id="suggestion-title"
                    type="text"
                    required
                    placeholder="যেমন: বাজারের সময়সূচি যুক্ত করুন"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="min-h-12 w-full rounded-xl border border-[#c5d4ce] bg-white px-4 text-base text-[#0f2421] placeholder:text-[#7a928c] focus-visible:border-[#16a36e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16a36e]/20"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="suggestion-text"
                  className="block text-sm font-semibold text-[#0f2421]"
                >
                  বিস্তারিত পরামর্শ *
                </label>
                <textarea
                  id="suggestion-text"
                  rows={3}
                  required
                  placeholder="ওয়েবসাইটে কী পরিবর্তন বা নতুন তথ্য যুক্ত করতে চান লিখুন..."
                  value={suggestionText}
                  onChange={(e) => setSuggestionText(e.target.value)}
                  className="w-full rounded-xl border border-[#c5d4ce] bg-white px-4 py-3 text-base text-[#0f2421] placeholder:text-[#7a928c] focus-visible:border-[#16a36e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16a36e]/20"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="suggestion-name"
                    className="block text-sm font-semibold text-[#0f2421]"
                  >
                    আপনার নাম (ঐচ্ছিক)
                  </label>
                  <input
                    id="suggestion-name"
                    type="text"
                    placeholder="যেমন: মোঃ হাসান"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="min-h-12 w-full rounded-xl border border-[#c5d4ce] bg-white px-4 text-base text-[#0f2421] placeholder:text-[#7a928c] focus-visible:border-[#16a36e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16a36e]/20"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="suggestion-phone"
                    className="block text-sm font-semibold text-[#0f2421]"
                  >
                    মোবাইল নম্বর (ঐচ্ছিক)
                  </label>
                  <input
                    id="suggestion-phone"
                    type="tel"
                    placeholder="017XXXXXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="min-h-12 w-full rounded-xl border border-[#c5d4ce] bg-white px-4 text-base text-[#0f2421] placeholder:text-[#7a928c] focus-visible:border-[#16a36e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16a36e]/20"
                  />
                </div>
              </div>

              {/* Hidden honeypot field against automated spam bots */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="suggestion-website-url">Website</label>
                <input
                  id="suggestion-website-url"
                  type="text"
                  name="website_url"
                  tabIndex={-1}
                  autoComplete="off"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#16a36e] px-6 text-base font-bold text-white shadow-xs transition-colors hover:bg-[#10865a] disabled:opacity-60"
              >
                <Send className="h-5 w-5" aria-hidden="true" />
                <span>{submitting ? "পাঠানো হচ্ছে..." : "পরামর্শ জমা দিন"}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
