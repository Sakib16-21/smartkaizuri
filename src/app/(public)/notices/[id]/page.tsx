import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Paperclip } from "lucide-react";
import { getPublicNoticeById } from "@/server/services/public-data.service";
import { NOTICE_CATEGORY_LABELS } from "@/lib/constants/labels";
import { formatBanglaDateTime } from "@/lib/utils";
import { PlaceholderBanner } from "@/components/shared/status-badge";

export const dynamic = "force-dynamic";

export default async function NoticeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const notice = await getPublicNoticeById(id);
  if (!notice) notFound();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10">
      <Link
        href="/notices"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#006a4e] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>সব নোটিশে ফিরে যান</span>
      </Link>

      {notice.is_placeholder && <PlaceholderBanner />}

      <article className="rounded-xl border border-[#dce5e1] bg-white p-6 sm:p-8">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {notice.is_important && (
            <span className="rounded-full bg-[#fdf2f4] px-3 py-1 text-xs font-bold text-[#c8102e]">
              জরুরি নোটিশ
            </span>
          )}
          <span className="rounded-full bg-[#eef4f1] px-3 py-1 text-xs font-semibold text-[#2d473e]">
            {NOTICE_CATEGORY_LABELS[notice.category] ?? "সাধারণ"}
          </span>
        </div>

        <h1 className="text-2xl font-bold text-[#14211d] sm:text-3xl">
          {notice.title_bn}
        </h1>

        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-[#52635d]">
          {notice.published_at && (
            <span>প্রকাশের তারিখ: {formatBanglaDateTime(notice.published_at)}</span>
          )}
          {notice.expires_at && (
            <span>মেয়াদ শেষ: {formatBanglaDateTime(notice.expires_at)}</span>
          )}
        </div>

        <div className="mt-6 whitespace-pre-line border-t border-[#dce5e1] pt-6 text-base leading-relaxed text-[#1f302b]">
          {notice.body_bn}
        </div>

        {notice.attachments && notice.attachments.length > 0 && (
          <div className="mt-8 border-t border-[#dce5e1] pt-5">
            <h2 className="mb-3 text-base font-bold text-[#14211d]">
              সংযুক্ত ফাইল
            </h2>
            <ul className="space-y-2">
              {notice.attachments.map((att) => (
                <li key={att.id}>
                  <a
                    href={`${supabaseUrl}/storage/v1/object/public/public-notices/${att.storage_path}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-[#c5d4ce] bg-[#f8faf9] px-4 py-2.5 text-sm font-semibold text-[#006a4e] hover:bg-[#e3f5ec]"
                  >
                    <Paperclip className="h-4 w-4" />
                    <span>{att.file_name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </article>
    </div>
  );
}
