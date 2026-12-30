"use client";

import { useMemo, useState } from "react";
import { Users, MapPin, Search, AlertCircle } from "lucide-react";
import {
  SOCIAL_CARD_MAP,
  SOCIAL_SAFETY_CARDS,
} from "@/lib/constants/social-cards";
import { toBanglaDigits } from "@/lib/utils";
import type { PublicSocialBeneficiary } from "@/server/services/social-cards.service";

interface SocialCardsDirectoryProps {
  status: "ready" | "migration_pending" | "unconfigured";
  beneficiaries: PublicSocialBeneficiary[];
  countsByCard: Record<string, number>;
  countsByWard: Record<number, number>;
  initialCard?: string;
  initialWard?: number;
}

const WARDS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export function SocialCardsDirectory({
  status,
  beneficiaries,
  countsByCard,
  countsByWard,
  initialCard = "",
  initialWard = 0,
}: SocialCardsDirectoryProps) {
  const [selectedCard, setSelectedCard] = useState(initialCard);
  const [selectedWard, setSelectedWard] = useState<number>(initialWard);
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return beneficiaries.filter((row) => {
      if (selectedCard && row.card_type !== selectedCard) return false;
      if (selectedWard > 0 && row.ward_number !== selectedWard) return false;
      if (q) {
        const hay = [
          row.beneficiary_name_bn,
          row.guardian_name_bn ?? "",
          row.village_bn ?? "",
          row.card_number ?? "",
          SOCIAL_CARD_MAP[row.card_type]?.name ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [beneficiaries, selectedCard, selectedWard, searchTerm]);

  // Group strictly by ward number (1..9)
  const groupedByWard = useMemo(() => {
    const map = new Map<number, PublicSocialBeneficiary[]>();
    for (const row of filtered) {
      const list = map.get(row.ward_number) ?? [];
      list.push(row);
      map.set(row.ward_number, list);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a - b);
  }, [filtered]);

  return (
    <section
      id="beneficiary-list"
      aria-labelledby="beneficiary-list-heading"
      className="space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="beneficiary-list-heading"
            className="flex items-center gap-2 text-2xl font-bold text-[#0f2421]"
          >
            <Users className="h-6 w-6 text-[#0f6e4c]" aria-hidden="true" />
            <span>ওয়ার্ড ভিত্তিক কার্ডধারীদের তালিকা</span>
          </h2>
          <p className="mt-1 text-sm text-[#516a65]">
            কোন কার্ড কারা পেয়েছেন তা ওয়ার্ড অনুযায়ী (১–৯) সাজানো রয়েছে। ব্যক্তিগত নিরাপত্তার কারণে মোবাইল নম্বর গোপন রাখা হয়েছে।
          </p>
        </div>
        <span className="rounded-full bg-[#e7f7f0] px-3.5 py-1 text-sm font-bold text-[#0f6e4c]">
          মোট দেখাচ্ছে: {toBanglaDigits(filtered.length)} জন
        </span>
      </div>

      {/* Filters */}
      <div className="space-y-4 rounded-2xl border border-[#dceae4] bg-white p-4 shadow-xs sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="card-filter"
              className="mb-1 block text-xs font-semibold text-[#516a65]"
            >
              কার্ডের ধরন নির্বাচন করুন
            </label>
            <select
              id="card-filter"
              value={selectedCard}
              onChange={(e) => setSelectedCard(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-[#c5d4ce] bg-white px-3 text-sm font-semibold text-[#0f2421] focus-visible:border-[#16a36e] focus-visible:outline-none"
            >
              <option value="">
                সকল কার্ড ({toBanglaDigits(beneficiaries.length)} জন)
              </option>
              {SOCIAL_SAFETY_CARDS.map((card) => (
                <option key={card.code} value={card.code}>
                  {card.name} ({toBanglaDigits(countsByCard[card.code] ?? 0)} জন)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="beneficiary-search"
              className="mb-1 block text-xs font-semibold text-[#516a65]"
            >
              নাম, গ্রাম বা কার্ড নম্বর দিয়ে খুঁজুন
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-[#516a65]"
                aria-hidden="true"
              />
              <input
                id="beneficiary-search"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="যেমন: রহিমা, কৈজুরী বা কার্ড নং..."
                className="min-h-11 w-full rounded-xl border border-[#c5d4ce] bg-white pl-10 pr-3 text-sm text-[#0f2421] focus-visible:border-[#16a36e] focus-visible:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Ward Buttons (1-9) */}
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#516a65]">
            <MapPin className="h-3.5 w-3.5 text-[#0f6e4c]" aria-hidden="true" />
            <span>ওয়ার্ড অনুযায়ী বাছাই করুন</span>
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedWard(0)}
              className={`min-h-9 rounded-xl border px-3 text-xs font-bold transition-colors ${
                selectedWard === 0
                  ? "border-[#16a36e] bg-[#16a36e] text-white"
                  : "border-[#c5d4ce] bg-white text-[#2c3c36] hover:bg-[#eef4f1]"
              }`}
            >
              সকল ওয়ার্ড ({toBanglaDigits(beneficiaries.length)})
            </button>
            {WARDS.map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setSelectedWard(w)}
                className={`min-h-9 rounded-xl border px-3 text-xs font-bold transition-colors ${
                  selectedWard === w
                    ? "border-[#16a36e] bg-[#16a36e] text-white"
                    : "border-[#c5d4ce] bg-white text-[#2c3c36] hover:bg-[#eef4f1]"
                }`}
              >
                ওয়ার্ড {toBanglaDigits(w)} ({toBanglaDigits(countsByWard[w] ?? 0)})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Status Notices */}
      {status === "unconfigured" && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#f5d599] bg-[#fff6e5] p-4 text-sm text-[#8a5200]">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <p>ডাটাবেস সংযোগ এখনো সম্পন্ন হয়নি। সংযোগ সম্পন্ন হলে এখানে ওয়ার্ড ভিত্তিক তালিকা দেখা যাবে।</p>
        </div>
      )}

      {status === "migration_pending" && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#f5d599] bg-[#fff6e5] p-4 text-sm text-[#8a5200]">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <p>
            উপকারভোগী তালিকা ডাটাবেস টেবিল এখনো চালু হয়নি। অ্যাডমিনকে Supabase SQL Editor-এ{" "}
            <code className="font-mono">
              supabase/migrations/202612300014_social_card_beneficiaries.sql
            </code>{" "}
            মাইগ্রেশনটি রান করতে হবে।
          </p>
        </div>
      )}

      {/* Ward-by-Ward Results */}
      {status === "ready" && groupedByWard.length === 0 ? (
        <div className="rounded-2xl border border-[#dceae4] bg-white p-10 text-center text-sm text-[#516a65]">
          <Users className="mx-auto mb-2 h-9 w-9 text-[#516a65]" />
          <p className="font-semibold text-[#0f2421]">
            {beneficiaries.length === 0
              ? "এখনো কোনো যাচাইকৃত কার্ডধারীর তালিকা প্রকাশ করা হয়নি।"
              : "এই ফিল্টারে কোনো তথ্য পাওয়া যায়নি।"}
          </p>
          <p className="mt-1 text-xs">
            ইউনিয়ন পরিষদ অফিস প্যানেল থেকে ওয়ার্ড ভিত্তিক যাচাইকৃত তালিকা যুক্ত করলে এখানে সঙ্গে সঙ্গে দেখা যাবে।
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {groupedByWard.map(([wardNumber, rows]) => (
            <div
              key={wardNumber}
              className="overflow-hidden rounded-2xl border border-[#dceae4] bg-white shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#dceae4] bg-[#eef9f4] px-4 py-3 sm:px-5">
                <h3 className="flex items-center gap-2 text-base font-bold text-[#0f2421]">
                  <MapPin
                    className="h-4 w-4 text-[#0f6e4c]"
                    aria-hidden="true"
                  />
                  <span>ওয়ার্ড নং {toBanglaDigits(wardNumber)}</span>
                </h3>
                <span className="rounded-full bg-white px-3 py-0.5 text-xs font-bold text-[#0f6e4c]">
                  {toBanglaDigits(rows.length)} জন কার্ডধারী
                </span>
              </div>

              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#dceae4] bg-[#f8faf9] text-xs font-semibold text-[#516a65]">
                      <th className="px-4 py-2.5">ক্রমিক</th>
                      <th className="px-4 py-2.5">কার্ড / কর্মসূচি</th>
                      <th className="px-4 py-2.5">নাম</th>
                      <th className="px-4 py-2.5">পিতা / স্বামী</th>
                      <th className="px-4 py-2.5">গ্রাম / পাড়া</th>
                      <th className="px-4 py-2.5">কার্ড নম্বর</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#dceae4]">
                    {rows.map((row, idx) => (
                      <tr key={row.id} className="hover:bg-[#eef4f1]">
                        <td className="px-4 py-3 text-xs text-[#516a65]">
                          {toBanglaDigits(idx + 1)}
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-full bg-[#e7f7f0] px-2.5 py-0.5 text-xs font-semibold text-[#0f6e4c]">
                            {SOCIAL_CARD_MAP[row.card_type]?.shortName ??
                              row.card_type}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-bold text-[#0f2421]">
                          {row.beneficiary_name_bn}
                        </td>
                        <td className="px-4 py-3 text-[#2c3c36]">
                          {row.guardian_name_bn || "—"}
                        </td>
                        <td className="px-4 py-3 text-[#2c3c36]">
                          {row.village_bn || "—"}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-[#2c3c36]">
                          {row.card_number || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="divide-y divide-[#dceae4] md:hidden">
                {rows.map((row, idx) => (
                  <div key={row.id} className="space-y-1.5 p-4 text-sm">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-bold text-[#0f2421]">
                        {toBanglaDigits(idx + 1)}. {row.beneficiary_name_bn}
                      </p>
                      <span className="shrink-0 rounded-full bg-[#e7f7f0] px-2 py-0.5 text-[11px] font-semibold text-[#0f6e4c]">
                        {SOCIAL_CARD_MAP[row.card_type]?.shortName ??
                          row.card_type}
                      </span>
                    </div>
                    {row.guardian_name_bn && (
                      <p className="text-xs text-[#516a65]">
                        পিতা/স্বামী: {row.guardian_name_bn}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-[#516a65]">
                      {row.village_bn && <span>গ্রাম: {row.village_bn}</span>}
                      {row.card_number && (
                        <span className="font-mono">
                          কার্ড নং: {row.card_number}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
