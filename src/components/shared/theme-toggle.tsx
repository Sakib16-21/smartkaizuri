"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "light" | "dark";

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setTheme(isDark ? "dark" : "light");
  }, []);

  function toggleTheme() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    document.cookie = `sk_theme=${next}; path=/; max-age=31536000; SameSite=Lax`;
  }

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "দিনের মোড চালু করুন" : "রাতের মোড চালু করুন"}
      title={isDark ? "দিনের মোড" : "রাতের মোড"}
      className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#c5d4ce] bg-white px-3 py-2 text-sm font-semibold text-[#14211d] transition-colors hover:bg-[#eef4f1]"
    >
      {isDark ? (
        <>
          <Sun className="h-4 w-4 text-[#fbbf24]" aria-hidden="true" />
          <span className="hidden sm:inline">দিন</span>
        </>
      ) : (
        <>
          <Moon className="h-4 w-4 text-[#006a4e]" aria-hidden="true" />
          <span className="hidden sm:inline">রাত</span>
        </>
      )}
    </button>
  );
}
