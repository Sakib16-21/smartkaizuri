import Link from "next/link";
import { MapPin } from "lucide-react";
import { listPublicWards } from "@/server/services/public-data.service";
import { toBanglaDigits } from "@/lib/utils";
import { PlaceholderBanner } from "@/components/shared/status-badge";

export const dynamic = "force-dynamic";

export default async function WardsPage() {
  const { items, isFallback } = await listPublicWards();

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div>
        <h1 className="flex items-center gap-2 text-3xl font-bold text-[#14211d]">
          <MapPin className="h-7 w-7 text-[#006a4e]" aria-hidden="true" />
          <span>কৈজুরী ইউনিয়নের ৯টি ওয়ার্ড</span>
        </h1>
        <p className="mt-1 text-base text-[#52635d]">
          আপনার ওয়ার্ডের প্রতিনিধি, গ্রামসমূহ, গুরুত্বপূর্ণ প্রতিষ্ঠান ও উন্নয়ন কাজ দেখুন।
        </p>
      </div>

      {isFallback && <PlaceholderBanner />}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((ward) => (
          <Link
            key={ward.id}
            href={`/wards/${ward.ward_number}`}
            className="flex flex-col gap-2 rounded-xl border border-[#dce5e1] bg-white p-6 transition-colors hover:border-[#006a4e]"
          >
            <span className="text-2xl font-bold text-[#006a4e]">
              ওয়ার্ড নং {toBanglaDigits(ward.ward_number)}
            </span>
            <p className="text-sm text-[#52635d]">
              {ward.boundary_note_bn ?? "বিস্তারিত তথ্য দেখতে ক্লিক করুন।"}
            </p>
            <span className="mt-2 text-sm font-semibold text-[#006a4e]">
              বিস্তারিত দেখুন →
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
