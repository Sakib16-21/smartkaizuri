import Link from "next/link";
import { Bell, Search, Paperclip } from "lucide-react";
import { listPublicNotices } from "@/server/services/public-data.service";
import { NOTICE_CATEGORY_LABELS } from "@/lib/constants/labels";
import { formatBanglaDateTime } from "@/lib/utils";
import { PlaceholderBanner } from "@/components/shared/status-badge";

export const dynamic = "force-dynamic";

export default async function NoticesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; archived?: string }>;
}) {
  const sp = await searchParams;
  const archived = sp.archived === "1";
  const { items, isFallback } = await listPublicNotices({
    q: sp.q,
    category: sp.category,
    archived,
    limit: 30,
  });

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10">
      <div>
        <h1 className="flex items-center gap-2 text-3xl font-bold text-[#14211d]">
          <Bell className="h-7 w-7 text-[#006a4e]" aria-hidden="true" />
          <span>নোটিশ বোর্ড</span>
        </h1>
        <p className="mt-1 text-base text-[#52635d]">
          কৈজুরী ইউনিয়ন পরিষদের সর্বশেষ সরকারি নোটিশ ও গুরুত্বপূর্ণ ঘোষণা।
        </p>
      </div>

      {isFallback && <PlaceholderBanner />}

      <form
        method="GET"
        className="grid gap-3 rounded-xl border border-[#dce5e1] bg-white p-4 sm:grid-cols-4"
      >
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-3.5 h-5 w-5 text-[#6b7f78]" />
          <input
            type="text"
            name="q"
            defaultValue={sp.q ?? ""}
            placeholder="নোটিশ খুঁজুন..."
            className="min-h-12 w-full rounded-lg border border-[#c5d4ce] bg-white pl-10 pr-3 text-base focus-visible:border-[#006a4e] focus-visible:outline-none"
          />
        </div>
        <select
          name="category"
          defaultValue={sp.category ?? ""}
          className="min-h-12 rounded-lg border border-[#c5d4ce] bg-white px-3 text-base focus-visible:border-[#006a4e] focus-visible:outline-none"
        >
          <option value="">সকল ধরন</option>
          {Object.entries(NOTICE_CATEGORY_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="min-h-12 rounded-lg bg-[#006a4e] px-5 text-base font-semibold text-white hover:bg-[#00523c]"
        >
          খুঁজুন
        </button>
      </form>

      <div className="flex gap-2">
        <Link
          href="/notices"
          className={`rounded-lg px-4 py-2 text-sm font-semibold ${
            !archived
              ? "bg-[#006a4e] text-white"
              : "border border-[#c5d4ce] bg-white text-[#14211d]"
          }`}
        >
          চলমান নোটিশ
        </Link>
        <Link
          href="/notices?archived=1"
          className={`rounded-lg px-4 py-2 text-sm font-semibold ${
            archived
              ? "bg-[#006a4e] text-white"
              : "border border-[#c5d4ce] bg-white text-[#14211d]"
          }`}
        >
          পুরনো / মেয়াদোত্তীর্ণ নোটিশ
        </Link>
      </div>

      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="rounded-xl border border-[#dce5e1] bg-white p-10 text-center text-[#52635d]">
            এই মুহূর্তে কোনো নোটিশ পাওয়া যায়নি।
          </div>
        ) : (
          items.map((notice) => (
            <Link
              key={notice.id}
              href={`/notices/${notice.id}`}
              className="block rounded-xl border border-[#dce5e1] bg-white p-5 transition-colors hover:border-[#006a4e]"
            >
              <div className="mb-2 flex flex-wrap items-center gap-2">
                {notice.is_important && (
                  <span className="rounded-full bg-[#fdf2f4] px-2.5 py-0.5 text-xs font-bold text-[#c8102e]">
                    জরুরি
                  </span>
                )}
                <span className="rounded-full bg-[#eef4f1] px-2.5 py-0.5 text-xs font-semibold text-[#2d473e]">
                  {NOTICE_CATEGORY_LABELS[notice.category] ?? "সাধারণ"}
                </span>
                {notice.published_at && (
                  <span className="text-xs text-[#52635d]">
                    প্রকাশিত: {formatBanglaDateTime(notice.published_at)}
                  </span>
                )}
                {notice.attachments && notice.attachments.length > 0 && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#006a4e]">
                    <Paperclip className="h-3.5 w-3.5" /> সংযুক্তি আছে
                  </span>
                )}
              </div>
              <h2 className="text-xl font-bold text-[#14211d]">
                {notice.title_bn}
              </h2>
              {notice.summary_bn && (
                <p className="mt-1.5 text-sm text-[#52635d]">{notice.summary_bn}</p>
              )}
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
