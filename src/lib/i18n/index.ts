import { bn } from "./bn";
import type { Locale } from "@/types/api";

export const DEFAULT_LOCALE: Locale = "bn";

/**
 * Strictly Bangla-only across the entire website.
 */
export function normalizeLocale(_input?: string | null): Locale {
  return "bn";
}

export function getDict(_locale?: string | null) {
  return bn;
}
