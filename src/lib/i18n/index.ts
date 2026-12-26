import { bn } from "./bn";
import { en } from "./en";
import type { Locale } from "@/types/api";

export const DEFAULT_LOCALE: Locale = "bn";

export function normalizeLocale(input?: string | null): Locale {
  return input === "en" ? "en" : "bn";
}

export function getDict(locale?: string | null) {
  return normalizeLocale(locale) === "en" ? en : bn;
}
