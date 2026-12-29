import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, FileText, Clock, Building2, Coins } from "lucide-react";
import { getPublicServiceBySlug } from "@/server/services/public-data.service";
import {
  InfoDisclaimer,
  PlaceholderBanner,
} from "@/components/shared/status-badge";
import { toBanglaDigits } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = await getPublicServiceBySlug(slug);
  if (!service) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10">
      <Link
        href="/services"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#006a4e] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>সব সেবায় ফিরে যান</span>
      </Link>

      {(service.is_placeholder || !service.fee_is_verified) && (
        <PlaceholderBanner text="নমুনা তথ্য: এই সেবার সরকারি ফি ও সম্ভাব্য সময়সীমা ইউনিয়ন পরিষদ কার্যালয় থেকে যাচাই করে হালনাগাদ করা হবে।" />
      )}

      <div className="space-y-6 rounded-xl border border-[#dce5e1] bg-white p-6 sm:p-8">
        <div>
          {service.category_name_bn && (
            <span className="inline-block rounded-full bg-[#e3f5ec] px-3 py-1 text-xs font-semibold text-[#00523c]">
              {service.category_name_bn}
            </span>
          )}
          <h1 className="mt-3 text-2xl font-bold text-[#14211d] sm:text-3xl">
            {service.name_bn}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#31443d]">
            {service.description_bn}
          </p>
          {slug.includes("birth") && (
            <Link
              href="/birth-registration"
              className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#16a36e] px-5 text-sm font-bold text-white transition-colors hover:bg-[#10865a]"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>জন্ম নিবন্ধন আবেদনপত্র (জমনি ফরম - ১) পূরণ ও প্রিন্ট করুন →</span>
            </Link>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[#dce5e1] bg-[#f8faf9] p-4">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-[#52635d]">
              <Coins className="h-4 w-4 text-[#006a4e]" /> সেবার নির্ধারিত ফি
            </p>
            <p className="mt-1 text-lg font-bold text-[#14211d]">
              {service.fee_is_verified && service.official_fee_bdt !== null
                ? `${toBanglaDigits(service.official_fee_bdt)} টাকা`
                : "যাচাইয়ের অপেক্ষায়"}
            </p>
            {service.fee_note_bn && (
              <p className="mt-1 text-xs text-[#52635d]">{service.fee_note_bn}</p>
            )}
          </div>
          <div className="rounded-xl border border-[#dce5e1] bg-[#f8faf9] p-4">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-[#52635d]">
              <Clock className="h-4 w-4 text-[#006a4e]" /> সম্ভাব্য সময়সীমা
            </p>
            <p className="mt-1 text-lg font-bold text-[#14211d]">
              {service.processing_is_verified && service.processing_time_bn
                ? service.processing_time_bn
                : "যাচাইয়ের অপেক্ষায়"}
            </p>
          </div>
        </div>

        {service.eligibility_bn && (
          <section className="space-y-2 border-t border-[#dce5e1] pt-5">
            <h2 className="text-lg font-bold text-[#14211d]">কারা আবেদন করতে পারবেন</h2>
            <p className="text-base text-[#31443d]">{service.eligibility_bn}</p>
          </section>
        )}

        <section className="space-y-3 border-t border-[#dce5e1] pt-5">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#14211d]">
            <FileText className="h-5 w-5 text-[#006a4e]" /> প্রয়োজনীয় কাগজপত্র
          </h2>
          <ul className="space-y-2">
            {service.required_docs_bn.map((doc, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 rounded-lg bg-[#f8faf9] px-4 py-3 text-base text-[#14211d]"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#006a4e]" />
                <span>{doc}</span>
              </li>
            ))}
          </ul>
        </section>

        {service.application_procedure_bn && (
          <section className="space-y-2 border-t border-[#dce5e1] pt-5">
            <h2 className="text-lg font-bold text-[#14211d]">আবেদনের নিয়ম</h2>
            <p className="whitespace-pre-line text-base text-[#31443d]">
              {service.application_procedure_bn}
            </p>
          </section>
        )}

        <section className="space-y-1 border-t border-[#dce5e1] pt-5">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#14211d]">
            <Building2 className="h-5 w-5 text-[#006a4e]" /> দায়িত্বপ্রাপ্ত অফিস ও যোগাযোগ
          </h2>
          <p className="text-base text-[#31443d]">
            {service.responsible_office_bn ?? "কৈজুরী ইউনিয়ন পরিষদ কার্যালয়"}
          </p>
          {service.contact_info_bn && (
            <p className="text-sm text-[#52635d]">{service.contact_info_bn}</p>
          )}
        </section>

        {service.supports_online_application ? (
          <Link
            href={`/citizen/applications/new?service=${service.slug}`}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-[#006a4e] px-5 text-base font-bold text-white hover:bg-[#00523c]"
          >
            অনলাইনে আবেদন জমা দিন
          </Link>
        ) : (
          <InfoDisclaimer text="এই সেবাটির চূড়ান্ত আবেদন ও সনদ বিতরণ সরকারি নিয়ম অনুযায়ী সরাসরি ইউনিয়ন পরিষদ কার্যালয়ে সম্পন্ন হয়।" />
        )}
      </div>
    </div>
  );
}
