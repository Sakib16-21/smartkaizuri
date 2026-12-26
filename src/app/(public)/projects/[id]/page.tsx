import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getPublicProjectById } from "@/server/services/public-data.service";
import {
  PROJECT_CATEGORY_LABELS,
  PROJECT_STATUS_META,
} from "@/lib/constants/labels";
import { toBanglaDigits } from "@/lib/utils";
import {
  PlaceholderBanner,
  StatusBadge,
} from "@/components/shared/status-badge";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await getPublicProjectById(id);
  if (!project) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10">
      <Link
        href="/projects"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#006a4e] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>সব প্রকল্পে ফিরে যান</span>
      </Link>

      {project.is_placeholder && <PlaceholderBanner />}

      <div className="space-y-6 rounded-xl border border-[#dce5e1] bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge meta={PROJECT_STATUS_META[project.status]} />
          <span className="rounded-full bg-[#eef4f1] px-3 py-1 text-xs font-semibold text-[#2d473e]">
            {PROJECT_CATEGORY_LABELS[project.category] ?? "অন্যান্য"}
          </span>
        </div>

        <h1 className="text-2xl font-bold text-[#14211d] sm:text-3xl">
          {project.title_bn}
        </h1>
        <p className="whitespace-pre-line text-base leading-relaxed text-[#31443d]">
          {project.description_bn}
        </p>

        <div className="grid gap-4 border-t border-[#dce5e1] pt-5 sm:grid-cols-2">
          <div className="rounded-lg bg-[#f8faf9] p-4">
            <p className="text-xs text-[#52635d]">বাজেট</p>
            <p className="mt-1 text-lg font-bold text-[#14211d]">
              {project.budget_bdt !== null &&
              project.budget_is_verified &&
              project.budget_approved_for_public
                ? `${toBanglaDigits(project.budget_bdt)} টাকা`
                : "যাচাইয়ের অপেক্ষায় / প্রকাশের জন্য অনুমোদিত নয়"}
            </p>
          </div>
          <div className="rounded-lg bg-[#f8faf9] p-4">
            <p className="text-xs text-[#52635d]">কাজের অগ্রগতি</p>
            <p className="mt-1 text-lg font-bold text-[#14211d]">
              {toBanglaDigits(project.progress_percent)}%
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
