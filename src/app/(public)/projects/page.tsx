import Link from "next/link";
import { Hammer } from "lucide-react";
import { listPublicProjects } from "@/server/services/public-data.service";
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

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const sp = await searchParams;
  const { items, isFallback } = await listPublicProjects({ status: sp.status });

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div>
        <h1 className="flex items-center gap-2 text-3xl font-bold text-[#14211d]">
          <Hammer className="h-7 w-7 text-[#006a4e]" aria-hidden="true" />
          <span>উন্নয়ন কার্যক্রম</span>
        </h1>
        <p className="mt-1 text-base text-[#52635d]">
          কৈজুরী ইউনিয়নের চলমান, পরিকল্পিত ও সম্পন্ন উন্নয়ন প্রকল্পের তালিকা। কেবল যাচাইকৃত ও অনুমোদিত বাজেটই প্রকাশ করা হয়।
        </p>
      </div>

      {isFallback && <PlaceholderBanner />}

      <div className="flex flex-wrap gap-2">
        {[
          { key: "", label: "সকল প্রকল্প" },
          { key: "PLANNED", label: "পরিকল্পিত" },
          { key: "ONGOING", label: "চলমান" },
          { key: "COMPLETED", label: "সম্পন্ন" },
          { key: "SUSPENDED", label: "স্থগিত" },
        ].map((tab) => (
          <Link
            key={tab.key}
            href={tab.key ? `/projects?status=${tab.key}` : "/projects"}
            className={`rounded-lg px-4 py-2 text-sm font-semibold ${
              (sp.status ?? "") === tab.key
                ? "bg-[#006a4e] text-white"
                : "border border-[#c5d4ce] bg-white text-[#14211d]"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.length === 0 ? (
          <div className="col-span-full rounded-xl border border-[#dce5e1] bg-white p-10 text-center text-[#52635d]">
            এই মুহূর্তে কোনো প্রকল্প পাওয়া যায়নি।
          </div>
        ) : (
          items.map((project) => (
            <Link
              key={project.id}
              href={`/projects/${project.id}`}
              className="flex flex-col gap-3 rounded-xl border border-[#dce5e1] bg-white p-6 transition-colors hover:border-[#006a4e]"
            >
              <div className="flex items-center justify-between gap-2">
                <StatusBadge meta={PROJECT_STATUS_META[project.status]} />
                <span className="text-xs font-medium text-[#52635d]">
                  {PROJECT_CATEGORY_LABELS[project.category] ?? "অন্যান্য"}
                </span>
              </div>
              <h2 className="text-lg font-bold text-[#14211d]">
                {project.title_bn}
              </h2>
              <p className="line-clamp-2 text-sm text-[#52635d]">
                {project.description_bn}
              </p>
              <div className="mt-auto space-y-2 pt-2">
                <p className="text-xs text-[#52635d]">
                  বাজেট:{" "}
                  <strong className="text-[#14211d]">
                    {project.budget_bdt !== null &&
                    project.budget_is_verified &&
                    project.budget_approved_for_public
                      ? `${toBanglaDigits(project.budget_bdt)} টাকা`
                      : "যাচাইয়ের অপেক্ষায়"}
                  </strong>
                </p>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#e6efeb]">
                  <div
                    className="h-full rounded-full bg-[#006a4e]"
                    style={{ width: `${project.progress_percent}%` }}
                  />
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
