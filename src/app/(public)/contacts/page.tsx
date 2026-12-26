import { PhoneCall } from "lucide-react";
import { listPublicEmergencyContacts } from "@/server/services/public-data.service";
import { InfoDisclaimer } from "@/components/shared/status-badge";

export const dynamic = "force-dynamic";

export default async function ContactsPage() {
  const { items } = await listPublicEmergencyContacts();

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10">
      <div>
        <h1 className="flex items-center gap-2 text-3xl font-bold text-[#14211d]">
          <PhoneCall className="h-7 w-7 text-[#c8102e]" aria-hidden="true" />
          <span>জরুরি যোগাযোগ</span>
        </h1>
        <p className="mt-1 text-base text-[#52635d]">
          এখানে কেবল যাচাইকৃত জরুরি ও সরকারি সেবা নম্বর প্রকাশ করা হয়। মোবাইলে নম্বরে ট্যাপ করেই সরাসরি কল করতে পারবেন।
        </p>
      </div>

      <InfoDisclaimer text="ইউনিয়ন পরিষদ কার্যালয়, চেয়ারম্যান ও সচিবের নিজস্ব অফিস নম্বর যাচাইয়ের পর এখানে যুক্ত করা হবে।" />

      <div className="space-y-3">
        {items.map((contact) => (
          <a
            key={contact.id}
            href={`tel:${contact.phone}`}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dce5e1] bg-white p-5 transition-colors hover:border-[#c8102e] hover:bg-[#fdf2f4]"
          >
            <div>
              <h2 className="text-lg font-bold text-[#14211d]">
                {contact.title_bn}
              </h2>
              {contact.note_bn && (
                <p className="mt-1 text-sm text-[#52635d]">{contact.note_bn}</p>
              )}
            </div>
            <span className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#c8102e] px-5 text-lg font-bold text-white">
              <PhoneCall className="h-5 w-5" />
              <span>{contact.phone}</span>
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
