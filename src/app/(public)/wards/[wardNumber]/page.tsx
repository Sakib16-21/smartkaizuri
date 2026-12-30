import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, UserCheck, MapPin, Building, Hammer, CreditCard } from "lucide-react";
import { getPublicWardDetail } from "@/server/services/public-data.service";
import {
  INSTITUTION_TYPE_LABELS,
  PROJECT_STATUS_META,
} from "@/lib/constants/labels";
import { toBanglaDigits } from "@/lib/utils";
import {
  PlaceholderBanner,
  StatusBadge,
} from "@/components/shared/status-badge";

export const dynamic = "force-dynamic";

export default async function WardDetailPage({
  params,
}: {
  params: Promise<{ wardNumber: string }>;
}) {
  const { wardNumber } = await params;
  const num = Number(wardNumber);
  if (!Number.isInteger(num) || num < 1 || num > 9) notFound();

  const detail = await getPublicWardDetail(num);
  if (!detail) notFound();

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10">
      <Link
        href="/wards"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#006a4e] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>সব ওয়ার্ডে ফিরে যান</span>
      </Link>

      <div>
        <h1 className="text-3xl font-bold text-[#14211d]">
          {detail.ward.name_bn}
        </h1>
        {detail.ward.boundary_note_bn && (
          <p className="mt-1 text-base text-[#52635d]">
            {detail.ward.boundary_note_bn}
          </p>
        )}
        <Link
          href={`/social-cards?ward=${num}#beneficiary-list`}
          className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#a8dbc3] bg-[#e7f7f0] px-4 text-sm font-semibold text-[#0f6e4c] transition-colors hover:bg-[#dcf5e8]"
        >
          <CreditCard className="h-4 w-4" aria-hidden="true" />
          <span>ওয়ার্ড {toBanglaDigits(num)}-এর সরকারি কার্ড ও ভাতাভোগীদের তালিকা দেখুন →</span>
        </Link>
      </div>

      {detail.isFallback && <PlaceholderBanner />}

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-xl border border-[#dce5e1] bg-white p-6">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-[#14211d]">
            <UserCheck className="h-5 w-5 text-[#006a4e]" /> ওয়ার্ড প্রতিনিধি
          </h2>
          {detail.representatives.length === 0 ? (
            <p className="text-sm text-[#52635d]">
              প্রতিনিধির যাচাইকৃত তথ্য এখনো যুক্ত করা হয়নি।
            </p>
          ) : (
            <ul className="space-y-3">
              {detail.representatives.map((rep) => (
                <li
                  key={rep.id}
                  className="rounded-lg bg-[#f8faf9] p-4"
                >
                  <p className="font-bold text-[#14211d]">{rep.name_bn}</p>
                  <p className="text-sm text-[#52635d]">{rep.designation_bn}</p>
                  {rep.public_phone && (
                    <a
                      href={`tel:${rep.public_phone}`}
                      className="mt-1 inline-block text-sm font-semibold text-[#006a4e] hover:underline"
                    >
                      ফোন: {rep.public_phone}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-[#dce5e1] bg-white p-6">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-[#14211d]">
            <MapPin className="h-5 w-5 text-[#006a4e]" /> গ্রাম / পাড়া সমূহ
          </h2>
          {detail.villages.length === 0 ? (
            <p className="text-sm text-[#52635d]">
              গ্রামের যাচাইকৃত তালিকা শীঘ্রই যুক্ত করা হবে।
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {detail.villages.map((v) => (
                <span
                  key={v.id}
                  className="rounded-full bg-[#e3f5ec] px-3.5 py-1 text-sm font-medium text-[#00523c]"
                >
                  {v.name_bn}
                </span>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="rounded-xl border border-[#dce5e1] bg-white p-6">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-[#14211d]">
          <Building className="h-5 w-5 text-[#006a4e]" /> গুরুত্বপূর্ণ প্রতিষ্ঠান
        </h2>
        {detail.institutions.length === 0 ? (
          <p className="text-sm text-[#52635d]">
            বিদ্যালয়, মসজিদ, বাজার ও অন্যান্য প্রতিষ্ঠানের তালিকা শীঘ্রই যুক্ত করা হবে।
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {detail.institutions.map((inst) => (
              <div
                key={inst.id}
                className="rounded-lg border border-[#dce5e1] bg-[#f8faf9] p-4"
              >
                <span className="text-xs font-semibold text-[#006a4e]">
                  {INSTITUTION_TYPE_LABELS[inst.type] ?? "প্রতিষ্ঠান"}
                </span>
                <p className="font-bold text-[#14211d]">{inst.name_bn}</p>
                {inst.note_bn && (
                  <p className="text-xs text-[#52635d]">{inst.note_bn}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-xl border border-[#dce5e1] bg-white p-6">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-[#14211d]">
          <Hammer className="h-5 w-5 text-[#006a4e]" /> ওয়ার্ডের উন্নয়ন কার্যক্রম
        </h2>
        {detail.projects.length === 0 ? (
          <p className="text-sm text-[#52635d]">
            এই ওয়ার্ডের কোনো প্রকাশিত উন্নয়ন প্রকল্প এখনো নেই।
          </p>
        ) : (
          <div className="space-y-3">
            {detail.projects.map((p) => (
              <Link
                key={p.id}
                href={`/projects/${p.id}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#dce5e1] p-4 hover:border-[#006a4e]"
              >
                <div>
                  <p className="font-bold text-[#14211d]">{p.title_bn}</p>
                  <p className="text-xs text-[#52635d]">
                    অগ্রগতি: {toBanglaDigits(p.progress_percent)}%
                  </p>
                </div>
                <StatusBadge meta={PROJECT_STATUS_META[p.status]} />
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
