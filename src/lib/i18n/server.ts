import { cookies } from "next/headers";
import { normalizeLocale } from "@/lib/i18n";
import type { Locale } from "@/types/api";

export async function getServerLocale(): Promise<Locale> {
  const store = await cookies();
  return normalizeLocale(store.get("sk_locale")?.value);
}
