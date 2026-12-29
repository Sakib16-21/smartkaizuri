import { FileCheck2 } from "lucide-react";
import { BirthRegistrationForm } from "@/components/birth-registration/birth-registration-form";

export const dynamic = "force-dynamic";

export default function BirthRegistrationPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 py-2 sm:py-4">
      <div className="print:hidden">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e7f7f0] px-3 py-1 text-xs font-semibold text-[#0f6e4c]">
          <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>জমনি ফরম - ১ [ বিধি ১০ ও ১১ দ্রষ্টব্য ]</span>
        </span>
        <h1 className="mt-3 text-2xl font-bold text-[#0f2421] sm:text-3xl">
          জন্ম নিবন্ধন আবেদনপত্র
        </h1>
        <p className="mt-1 text-sm text-[#516a65] sm:text-base">
          সরকারি <strong>জমনি ফরম - ১</strong> অনলাইনে পূরণ করে ২ পৃষ্ঠার A4 প্রিন্ট বা PDF বের করুন—অথবা খালি ফর্ম প্রিন্ট করে হাতে পূরণ করুন।
        </p>
      </div>

      <BirthRegistrationForm />
    </div>
  );
}
