import { ShieldCheck } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10">
      <h1 className="flex items-center gap-2 text-3xl font-bold text-[#14211d]">
        <ShieldCheck className="h-7 w-7 text-[#006a4e]" aria-hidden="true" />
        <span>তথ্য সুরক্ষা ও গোপনীয়তা নীতিমালা</span>
      </h1>

      <div className="space-y-5 rounded-xl border border-[#dce5e1] bg-white p-6 text-base leading-relaxed text-[#253630] sm:p-8">
        <section className="space-y-2">
          <h2 className="text-xl font-bold text-[#14211d]">১. ব্যক্তিগত তথ্যের নিরাপত্তা</h2>
          <p>
            নাগরিকদের মোবাইল নম্বর, নাম, অভিযোগের বিবরণ ও সংযুক্ত কাগজপত্র সর্বসাধারণের জন্য প্রকাশ করা হয় না। কেবল অনুমোদিত দায়িত্বশীল কর্মকর্তা এবং সংশ্লিষ্ট নাগরিক নিজেই নিজের তথ্য দেখতে পারেন।
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-bold text-[#14211d]">২. সরকারি সনদ ও সীমাবদ্ধতা</h2>
          <p>
            সরকারি অনুমোদন ছাড়া এই ওয়েবসাইট সরাসরি কোনো সরকারি সনদ ইস্যু করে না এবং কোনো অননুমোদিত সরকারি ডাটাবেসের সাথে যুক্ত নয়।
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-bold text-[#14211d]">৩. উপস্থিতির তথ্য</h2>
          <p>
            চেয়ারম্যান ও সদস্যদের উপস্থিতির তথ্য অনুমোদিত কর্মকর্তা ম্যানুয়ালি হালনাগাদ করেন। এখানে কোনো স্বয়ংক্রিয় অবস্থান ট্র্যাকিং (GPS) ব্যবহার করা হয় না।
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-bold text-[#14211d]">৪. তথ্য সংরক্ষণ ও মুছে ফেলার অনুরোধ</h2>
          <p>
            নিবন্ধিত নাগরিকগণ যেকোনো সময় অ্যাকাউন্ট মুছে ফেলার অনুরোধ করতে পারবেন। আইনগত নিরীক্ষার জন্য পরিচয়বিহীন লগ ও পরিসংখ্যান সংরক্ষিত রেখে ব্যক্তিগত যোগাযোগের তথ্য মুছে ফেলা বা গোপন করা হয়।
          </p>
        </section>
      </div>
    </div>
  );
}
