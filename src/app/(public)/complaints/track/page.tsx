import { Suspense } from "react";
import { SearchCheck } from "lucide-react";
import { ComplaintTrackForm } from "@/components/forms/complaint-track-form";
import { Card } from "@/components/ui/primitives";

export default function ComplaintTrackPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <div>
        <h1 className="flex items-center gap-2 text-3xl font-bold text-[#14211d]">
          <SearchCheck className="h-7 w-7 text-[#006a4e]" />
          <span>অভিযোগের অবস্থা দেখুন</span>
        </h1>
        <p className="mt-1 text-base text-[#52635d]">
          অভিযোগ জমা দেওয়ার সময় পাওয়া ট্র্যাকিং নম্বর এবং আপনার মোবাইল নম্বরের শেষ ৪টি সংখ্যা লিখুন।
        </p>
      </div>
      <Suspense fallback={<Card className="text-sm text-[#52635d]">লোড হচ্ছে...</Card>}>
        <ComplaintTrackForm />
      </Suspense>
    </div>
  );
}
