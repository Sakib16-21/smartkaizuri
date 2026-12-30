import Link from "next/link";
import { FileText, Search } from "lucide-react";
import { listPublicServices } from "@/server/services/public-data.service";
import {
  InfoDisclaimer,
  PlaceholderBanner,
} from "@/components/shared/status-badge";
import { toBanglaDigits } from "@/lib/utils";
import { SocialCardsTable } from "@/components/services/social-cards-table";
import { listPublicSocialBeneficiaries } from "@/server/services/social-cards.service";

export const dynamic = "force-dynamic";

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const sp = await searchParams;
  const [{ items, isFallback }, socialData] = await Promise.all([
    listPublicServices({ q: sp.q }),
    listPublicSocialBeneficiaries(),
  ]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div>
        <h1 className="flex items-center gap-2 text-3xl font-bold text-[#14211d]">
          <FileText className="h-7 w-7 text-[#006a4e]" aria-hidden="true" />
          <span>নাগরিক সেবা ডিরেক্টরি</span>
        </h1>
        <p className="mt-1 text-base text-[#52635d]">
          কোন সেবার জন্য কী কাগজপত্র লাগবে, নিয়ম কী এবং নির্ধারিত ফি কত তা সহজে জানুন।
        </p>
      </div>

      <InfoDisclaimer text="গুরুত্বপূর্ণ: সরকারি অনুমোদন ছাড়া এই ওয়েবসাইট সরাসরি কোনো সরকারি সনদ ইস্যু করে না। সঠিক কাগজপত্র নিয়ে ইউনিয়ন পরিষদ কার্যালয়ে যোগাযোগ করুন।" />
      {isFallback && <PlaceholderBanner />}

      <form
        method="GET"
        className="flex flex-col gap-3 rounded-xl border border-[#dce5e1] bg-white p-4 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-3.5 h-5 w-5 text-[#6b7f78]" />
          <input
            type="text"
            name="q"
            defaultValue={sp.q ?? ""}
            placeholder="সেবার নাম লিখে খুঁজুন (যেমন: ওয়ারিশ, ট্রেড লাইসেন্স)..."
            className="min-h-12 w-full rounded-lg border border-[#c5d4ce] pl-10 pr-3 text-base focus-visible:border-[#006a4e] focus-visible:outline-none"
          />
        </div>
        <button
          type="submit"
          className="min-h-12 rounded-lg bg-[#006a4e] px-6 text-base font-semibold text-white hover:bg-[#00523c]"
        >
          খুঁজুন
        </button>
      </form>

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((svc) => (
          <Link
            key={svc.id}
            href={`/services/${svc.slug}`}
            className="flex flex-col gap-3 rounded-xl border border-[#dce5e1] bg-white p-6 transition-colors hover:border-[#006a4e]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              {svc.category_name_bn && (
                <span className="rounded-full bg-[#e3f5ec] px-3 py-0.5 text-xs font-semibold text-[#00523c]">
                  {svc.category_name_bn}
                </span>
              )}
              {svc.is_placeholder && (
                <span className="text-xs font-medium text-[#8a5200]">
                  যাচাইয়ের অপেক্ষায়
                </span>
              )}
            </div>
            <h2 className="text-xl font-bold text-[#14211d]">{svc.name_bn}</h2>
            {svc.short_desc_bn && (
              <p className="text-sm text-[#52635d]">{svc.short_desc_bn}</p>
            )}
            <div className="mt-auto grid grid-cols-2 gap-2 border-t border-[#e9efec] pt-3 text-sm">
              <div>
                <p className="text-xs text-[#52635d]">সেবার ফি</p>
                <p className="font-semibold text-[#14211d]">
                  {svc.fee_is_verified && svc.official_fee_bdt !== null
                    ? `${toBanglaDigits(svc.official_fee_bdt)} টাকা`
                    : "যাচাইয়ের অপেক্ষায়"}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#52635d]">প্রয়োজনীয় কাগজ</p>
                <p className="font-semibold text-[#14211d]">
                  {toBanglaDigits(svc.required_docs_bn.length)} টি
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="border-t border-[#dceae4] pt-8">
        <SocialCardsTable
          showHeaderLink
          countsByCard={socialData.countsByCard}
        />
      </div>
    </div>
  );
}
