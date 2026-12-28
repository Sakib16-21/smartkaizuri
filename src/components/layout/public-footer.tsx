import Link from "next/link";
import { ShieldCheck, PhoneCall } from "lucide-react";
import { bn } from "@/lib/i18n/bn";

export function PublicFooter() {
  return (
    <footer className="border-t border-[#1d403a] bg-[#0b2421] text-[#e7f7f0]">
      <div className="mx-auto w-full px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#006a4e] text-white">
                <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-lg font-bold text-white">{bn.brand.name}</p>
                <p className="text-xs text-[#b7cfc6]">
                  {bn.brand.fullName}, {bn.brand.location}
                </p>
              </div>
            </div>
            <p className="text-sm text-[#c7dcd4]">{bn.brand.tagline}</p>
            <p className="text-xs text-[#a6c2b7]">
              জরুরি সহায়তায় কল করুন:{" "}
              <a
                href="tel:999"
                className="inline-flex items-center gap-1 font-semibold text-white hover:underline"
              >
                <PhoneCall className="h-3.5 w-3.5" /> 999
              </a>{" "}
              | সরকারি সেবা:{" "}
              <a href="tel:333" className="font-semibold text-white hover:underline">
                333
              </a>
            </p>
          </div>

          <div>
            <h2 className="mb-3 text-base font-bold text-white">দ্রুত লিংক</h2>
            <ul className="grid grid-cols-2 gap-2 text-sm text-[#c7dcd4]">
              <li>
                <Link href="/notices" className="hover:text-white hover:underline">
                  {bn.nav.notices}
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-white hover:underline">
                  {bn.nav.services}
                </Link>
              </li>
              <li>
                <Link href="/availability" className="hover:text-white hover:underline">
                  {bn.nav.availability}
                </Link>
              </li>
              <li>
                <Link href="/complaints" className="hover:text-white hover:underline">
                  {bn.nav.complaints}
                </Link>
              </li>
              <li>
                <Link href="/complaints/track" className="hover:text-white hover:underline">
                  {bn.nav.track}
                </Link>
              </li>
              <li>
                <Link href="/wards" className="hover:text-white hover:underline">
                  {bn.nav.wards}
                </Link>
              </li>
              <li>
                <Link href="/projects" className="hover:text-white hover:underline">
                  {bn.nav.projects}
                </Link>
              </li>
              <li>
                <Link href="/contacts" className="hover:text-white hover:underline">
                  {bn.nav.contacts}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2 text-sm text-[#c7dcd4]">
            <h2 className="text-base font-bold text-white">গুরুত্বপূর্ণ ঘোষণা</h2>
            <p className="text-xs leading-relaxed text-[#b7cfc6]">
              এই পোর্টালটি নাগরিকদের তথ্য সহায়তা, নোটিশ প্রচার ও অভিযোগ ব্যবস্থাপনার জন্য তৈরি। সরকারি অনুমোদন ছাড়া সরাসরি কোনো সরকারি সনদ এখান থেকে ইস্যু করা হয় না।
            </p>
            <div className="pt-2">
              <Link
                href="/privacy"
                className="text-xs font-semibold text-white underline underline-offset-4 hover:text-[#a8dbc3]"
              >
                তথ্য সুরক্ষা ও গোপনীয়তা নীতিমালা
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-[#22473c] pt-5 text-center text-xs text-[#a6c2b7]">
          © {new Date().getFullYear()} {bn.brand.fullName}, {bn.brand.location}। সর্বস্বত্ব সংরক্ষিত।
        </div>
      </div>
    </footer>
  );
}
