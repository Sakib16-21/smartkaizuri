import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SocialCardsTable } from "@/components/services/social-cards-table";
import { SocialCardsDirectory } from "@/components/services/social-cards-directory";
import { InfoDisclaimer } from "@/components/shared/status-badge";
import { listPublicSocialBeneficiaries } from "@/server/services/social-cards.service";
import { isValidSocialCardCode } from "@/lib/constants/social-cards";

export const dynamic = "force-dynamic";

export default async function SocialCardsPage({
  searchParams,
}: {
  searchParams: Promise<{ card?: string; ward?: string }>;
}) {
  const sp = await searchParams;
  const initialCard =
    sp.card && isValidSocialCardCode(sp.card) ? sp.card : "";
  const wardNum = sp.ward ? Number(sp.ward) : 0;
  const initialWard = wardNum >= 1 && wardNum <= 9 ? wardNum : 0;

  const data = await listPublicSocialBeneficiaries();

  return (
    <div className="mx-auto max-w-6xl space-y-8 py-4 sm:py-8">
      <Link
        href="/services"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0f6e4c] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>নাগরিক সেবায় ফিরে যান</span>
      </Link>

      <SocialCardsTable countsByCard={data.countsByCard} />

      <SocialCardsDirectory
        status={data.status}
        beneficiaries={data.beneficiaries}
        countsByCard={data.countsByCard}
        countsByWard={data.countsByWard}
        initialCard={initialCard}
        initialWard={initialWard}
      />

      <InfoDisclaimer text="যোগ্যতা যাচাই, নতুন তালিকাভুক্তি ও হালনাগাদ তথ্যের জন্য ১০নং কৈজুরী ইউনিয়ন পরিষদ কার্যালয়ে অথবা সংশ্লিষ্ট সরকারি দপ্তরে যোগাযোগ করুন। সরকারি নীতিমালা অনুযায়ী ভাতা ও সুবিধার পরিমাণ পরিবর্তনশীল।" />
    </div>
  );
}
