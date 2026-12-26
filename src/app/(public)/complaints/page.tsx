import { MessageSquareWarning } from "lucide-react";
import { listPublicWards } from "@/server/services/public-data.service";
import { ComplaintForm } from "@/components/forms/complaint-form";

export const dynamic = "force-dynamic";

export default async function ComplaintsPage() {
  const { items: wards } = await listPublicWards();

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <div>
        <h1 className="flex items-center gap-2 text-3xl font-bold text-[#14211d]">
          <MessageSquareWarning className="h-7 w-7 text-[#006a4e]" />
          <span>অভিযোগ বা মতামত জানান</span>
        </h1>
        <p className="mt-1 text-base text-[#52635d]">
          রাস্তাঘাট, ড্রেনেজ, পানি সরবরাহ বা যেকোনো স্থানীয় সমস্যা সহজ ভাষায় জানান। লগইন ছাড়াই অভিযোগ জমা দেওয়া যায়।
        </p>
      </div>
      <ComplaintForm wards={wards} />
    </div>
  );
}
