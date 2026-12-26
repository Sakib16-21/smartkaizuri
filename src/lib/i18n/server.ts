import type { Locale } from "@/types/api";

/**
 * Smart Kaijuri is strictly Bangla-only by project requirement.
 * Any stale `sk_locale=en` cookie in old browsers is intentionally ignored.
 */
export async function getServerLocale(): Promise<Locale> {
  return "bn";
}
