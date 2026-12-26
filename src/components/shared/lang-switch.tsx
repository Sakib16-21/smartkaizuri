"use client";

import { useRouter } from "next/navigation";
import { Globe } from "lucide-react";
import type { Locale } from "@/types/api";

export function LangSwitch({ currentLocale }: { currentLocale: Locale }) {
  const router = useRouter();

  function toggleLocale() {
    const next: Locale = currentLocale === "bn" ? "en" : "bn";
    document.cookie = `sk_locale=${next}; path=/; max-age=31536000; SameSite=Lax`;
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={toggleLocale}
      aria-label="ভাষা পরিবর্তন করুন"
      className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#c5d4ce] bg-white px-3 py-1.5 text-sm font-semibold text-[#14211d] transition-colors hover:bg-[#eef4f1]"
    >
      <Globe className="h-4 w-4 text-[#006a4e]" aria-hidden="true" />
      <span>{currentLocale === "bn" ? "EN" : "বাংলা"}</span>
    </button>
  );
}
