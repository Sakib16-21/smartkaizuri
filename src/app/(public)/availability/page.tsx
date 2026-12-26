import { Clock, UserCheck } from "lucide-react";
import { listPublicAvailability } from "@/server/services/public-data.service";
import { AVAILABILITY_META } from "@/lib/constants/labels";
import { formatBanglaDateTime } from "@/lib/utils";
import {
  InfoDisclaimer,
  PlaceholderBanner,
  StatusBadge,
} from "@/components/shared/status-badge";
import { bn } from "@/lib/i18n/bn";

export const dynamic = "force-dynamic";

export default async function AvailabilityPage() {
  const { items, isFallback } = await listPublicAvailability();

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10">
      <div>
        <h1 className="flex items-center gap-2 text-3xl font-bold text-[#14211d]">
          <Clock className="h-7 w-7 text-[#006a4e]" aria-hidden="true" />
          <span>চেয়ারম্যান ও সদস্যদের উপস্থিতি</span>
        </h1>
        <p className="mt-1 text-base text-[#52635d]">
          অফিসে যাওয়ার আগে সংশ্লিষ্ট প্রতিনিধির সর্বশেষ জানানো অবস্থা দেখে নিন।
        </p>
      </div>

      <InfoDisclaimer text={bn.common.availabilityDisclaimer} />
      {isFallback && <PlaceholderBanner />}

      <div className="grid gap-4 md:grid-cols-2">
        {items.length === 0 ? (
          <div className="col-span-full rounded-xl border border-[#dce5e1] bg-white p-10 text-center text-[#52635d]">
            এখনো কোনো উপস্থিতির তথ্য হালনাগাদ করা হয়নি।
          </div>
        ) : (
          items.map((item) => {
            const meta =
              AVAILABILITY_META[item.status] ?? AVAILABILITY_META.OFFICE_CLOSED;
            return (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-xl border border-[#dce5e1] bg-white p-6 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#e3f5ec] text-[#006a4e]">
                      <UserCheck className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-[#14211d]">
                        {item.representative.name_bn}
                      </h2>
                      <p className="text-sm text-[#52635d]">
                        {item.representative.designation_bn}
                      </p>
                    </div>
                  </div>
                  <StatusBadge meta={meta} />
                </div>

                {item.status_note_bn && (
                  <p className="rounded-lg bg-[#f8faf9] p-3 text-sm text-[#31443d]">
                    {item.status_note_bn}
                  </p>
                )}

                <div className="space-y-1 text-xs text-[#52635d]">
                  <p>সর্বশেষ আপডেট: {formatBanglaDateTime(item.updated_at)}</p>
                  {item.expected_return_at && (
                    <p>
                      সম্ভাব্য উপস্থিতি: {formatBanglaDateTime(item.expected_return_at)}
                    </p>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
