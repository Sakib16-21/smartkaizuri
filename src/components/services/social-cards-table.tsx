import Link from "next/link";
import { CreditCard, ArrowRight } from "lucide-react";
import {
  SOCIAL_SAFETY_CARDS,
  type SocialCardDefinition,
} from "@/lib/constants/social-cards";
import { toBanglaDigits } from "@/lib/utils";

export { SOCIAL_SAFETY_CARDS, type SocialCardDefinition };

export function SocialCardsTable({
  showHeaderLink = false,
  countsByCard,
}: {
  showHeaderLink?: boolean;
  countsByCard?: Record<string, number>;
}) {
  return (
    <section
      id="social-cards"
      aria-labelledby="social-cards-heading"
      className="space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="social-cards-heading"
            className="flex items-center gap-2 text-2xl font-bold text-[#0f2421]"
          >
            <CreditCard
              className="h-6 w-6 shrink-0 text-[#0f6e4c]"
              aria-hidden="true"
            />
            <span>সরকারি কার্ড ও সামাজিক নিরাপত্তা কর্মসূচি</span>
          </h2>
          <p className="mt-1 text-sm text-[#516a65]">
            ইউনিয়ন পরিষদের আওতাধীন প্রধান সরকারি সহায়তা কার্ড, ভাতা ও সুবিধাভোগীর যোগ্যতা।
          </p>
        </div>

        {showHeaderLink && (
          <Link
            href="/social-cards"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#0f6e4c] hover:underline"
          >
            <span>ওয়ার্ড ভিত্তিক তালিকা দেখুন</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>

      {/* Desktop / Tablet Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-[#dceae4] bg-white shadow-xs md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#dceae4] bg-[#eef9f4] text-[#0f2421]">
                <th className="w-[26%] px-4 py-3.5 font-bold">
                  কার্ড / কর্মসূচি
                </th>
                <th className="w-[31%] px-4 py-3.5 font-bold">মূল সুবিধা</th>
                <th className="w-[29%] px-4 py-3.5 font-bold">কাদের জন্য</th>
                <th className="w-[14%] px-4 py-3.5 text-center font-bold">
                  তালিকা
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#dceae4]">
              {SOCIAL_SAFETY_CARDS.map((card) => {
                const count = countsByCard?.[card.code] ?? 0;
                return (
                  <tr
                    key={card.code}
                    className="transition-colors hover:bg-[#eef4f1]"
                  >
                    <td className="px-4 py-3.5 align-top font-bold text-[#0f2421]">
                      {card.name}
                    </td>
                    <td className="px-4 py-3.5 align-top text-[#2c3c36]">
                      {card.benefit}
                    </td>
                    <td className="px-4 py-3.5 align-top text-[#2c3c36]">
                      {card.eligibility}
                    </td>
                    <td className="px-4 py-3.5 text-center align-top">
                      <Link
                        href={`/social-cards?card=${card.code}#beneficiary-list`}
                        className="inline-flex items-center justify-center rounded-lg border border-[#a8dbc3] bg-[#e7f7f0] px-2.5 py-1 text-xs font-semibold text-[#0f6e4c] hover:bg-[#dcf5e8]"
                      >
                        {countsByCard
                          ? `${toBanglaDigits(count)} জন`
                          : "দেখুন →"}
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card List */}
      <div className="grid gap-3 md:hidden">
        {SOCIAL_SAFETY_CARDS.map((card) => {
          const count = countsByCard?.[card.code] ?? 0;
          return (
            <div
              key={card.code}
              className="space-y-2 rounded-2xl border border-[#dceae4] bg-white p-4 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-bold text-[#0f6e4c]">
                  {card.name}
                </h3>
                <Link
                  href={`/social-cards?card=${card.code}#beneficiary-list`}
                  className="shrink-0 rounded-lg bg-[#e7f7f0] px-2.5 py-1 text-xs font-semibold text-[#0f6e4c]"
                >
                  {countsByCard ? `${toBanglaDigits(count)} জন` : "তালিকা →"}
                </Link>
              </div>
              <div className="space-y-1 text-sm">
                <p className="text-[#2c3c36]">
                  <span className="font-semibold text-[#0f2421]">
                    মূল সুবিধা:{" "}
                  </span>
                  {card.benefit}
                </p>
                <p className="text-[#2c3c36]">
                  <span className="font-semibold text-[#0f2421]">
                    কাদের জন্য:{" "}
                  </span>
                  {card.eligibility}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
