import Image from "next/image";
import Link from "next/link";
import { Bell, ArrowRight, Paperclip } from "lucide-react";
import { NOTICE_CATEGORY_LABELS } from "@/lib/constants/labels";
import { formatBanglaDateTime, toBanglaDigits } from "@/lib/utils";
import type { PublicNotice } from "@/server/services/fallback-data";

interface PublicNoticeBoardProps {
  notices: PublicNotice[];
  isFallback?: boolean;
}

export function PublicNoticeBoard({
  notices,
  isFallback = false,
}: PublicNoticeBoardProps) {
  return (
    <aside
      aria-label="নোটিশ বোর্ড"
      className="sticky top-[88px] mr-4 mt-6 mb-6 hidden max-h-[calc(100vh-6.25rem)] w-64 shrink-0 flex-col gap-4 overflow-y-auto lg:flex xl:mr-5 xl:w-72 2xl:w-80"
    >
      <div className="flex flex-col overflow-hidden rounded-2xl border border-[#dceae4] bg-white shadow-xs">
        {/* Notice Board Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#dceae4] bg-[#fdf2f4] px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#c8102e] text-white">
              <Bell className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="leading-tight">
              <h2 className="text-sm font-bold text-[#0f2421]">নোটিশ বোর্ড</h2>
              <p className="text-xs text-[#516a65]">সর্বশেষ ঘোষণা</p>
            </div>
          </div>
          {notices.length > 0 && (
            <span className="rounded-full border border-[#f2c6cc] bg-white px-2 py-0.5 text-xs font-bold text-[#c8102e]">
              {toBanglaDigits(notices.length)}
            </span>
          )}
        </div>

        {/* Scrollable Notice List */}
        <div className="max-h-[280px] flex-1 divide-y divide-[#dceae4] overflow-y-auto p-2">
          {notices.length === 0 ? (
            <div className="p-5 text-center text-sm text-[#516a65]">
              এই মুহূর্তে কোনো নোটিশ প্রকাশ করা হয়নি।
            </div>
          ) : (
            notices.map((notice) => (
              <Link
                key={notice.id}
                href={`/notices/${notice.id}`}
                className="block rounded-xl p-3 transition-colors hover:bg-[#eef4f1]"
              >
                <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                  {notice.is_important && (
                    <span className="rounded-full bg-[#fdf2f4] px-2 py-0.5 text-[11px] font-bold text-[#c8102e]">
                      জরুরি
                    </span>
                  )}
                  <span className="rounded-full bg-[#eef4f1] px-2 py-0.5 text-[11px] font-semibold text-[#2d473e]">
                    {NOTICE_CATEGORY_LABELS[notice.category] ?? "সাধারণ"}
                  </span>
                  {notice.attachments && notice.attachments.length > 0 && (
                    <Paperclip
                      className="h-3 w-3 text-[#0f6e4c]"
                      aria-label="সংযুক্তি আছে"
                    />
                  )}
                </div>

                <h3 className="line-clamp-2 text-sm font-bold leading-snug text-[#0f2421]">
                  {notice.title_bn}
                </h3>

                {notice.summary_bn && (
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#516a65]">
                    {notice.summary_bn}
                  </p>
                )}

                {notice.published_at && (
                  <p className="mt-1.5 text-[11px] text-[#516a65]">
                    {formatBanglaDateTime(notice.published_at)}
                  </p>
                )}
              </Link>
            ))
          )}
        </div>

        {isFallback && (
          <div className="border-t border-[#f5d599] bg-[#fff9ec] px-3 py-1.5 text-center text-[11px] font-medium text-[#8a5200]">
            নমুনা নোটিশ প্রদর্শিত হচ্ছে
          </div>
        )}

        {/* Footer CTA */}
        <div className="border-t border-[#dceae4] bg-[#f8faf9] p-2.5">
          <Link
            href="/notices"
            className="flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-[#0d4d41] px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#00523c]"
          >
            <span>সকল নোটিশ দেখুন</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Commitment Portrait Card */}
      <figure className="shrink-0 overflow-hidden rounded-2xl border border-[#bce3d1] bg-white shadow-xs">
        <div className="leader-card-bg bg-gradient-to-b from-[#e7f7f0] to-[#d2f0e2] pt-2">
          <Image
            src="/images/leader-khalek.png"
            alt="মোঃ আঃ খালেক"
            width={800}
            height={800}
            className="mx-auto block w-full object-contain"
          />
        </div>
        <figcaption className="border-t border-[#bce3d1] bg-[#0d4d41] px-4 py-3 text-center text-white">
          <p className="text-xs font-semibold text-[#c9f0dd]">
            মোঃ আঃ খালেকের প্রতিশ্রুতি
          </p>
          <p className="mt-1 text-sm font-bold leading-snug">
            ঘরে ঘরে বসেই হবে কাজ। পরিষদ হবে হাতের মুঠোয়।
          </p>
        </figcaption>
      </figure>
    </aside>
  );
}
