"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ShieldCheck, LogIn } from "lucide-react";
import { cn } from "@/lib/utils";
import { getDict } from "@/lib/i18n";
import type { Locale } from "@/types/api";
import { LangSwitch } from "@/components/shared/lang-switch";

export function PublicHeader({ locale = "bn" }: { locale?: Locale }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const dict = getDict(locale);

  const navLinks = [
    { href: "/", label: dict.nav.home },
    { href: "/services", label: dict.nav.services },
    { href: "/notices", label: dict.nav.notices },
    { href: "/availability", label: dict.nav.availability },
    { href: "/wards", label: dict.nav.wards },
    { href: "/projects", label: dict.nav.projects },
    { href: "/complaints", label: dict.nav.complaints },
    { href: "/contacts", label: dict.nav.contacts },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#dce5e1] bg-white/95 backdrop-blur">
      {/* Subtle Bangladesh-inspired top ribbon */}
      <div className="h-1 w-full bg-gradient-to-r from-[#006a4e] via-[#006a4e] to-[#c8102e]" />

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#006a4e] text-white shadow-xs">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <p className="text-lg font-bold text-[#14211d]">{dict.brand.name}</p>
            <p className="text-xs text-[#52635d]">
              {dict.brand.fullName}, {dict.brand.location}
            </p>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="প্রধান মেনু">
          {navLinks.slice(0, 6).map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
                  active
                    ? "bg-[#e3f5ec] text-[#00523c]"
                    : "text-[#2c3c36] hover:bg-[#eef4f1]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <LangSwitch currentLocale={locale} />
          <Link
            href="/login"
            className="hidden min-h-10 items-center gap-1.5 rounded-lg bg-[#006a4e] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#00523c] sm:inline-flex"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>{dict.nav.login}</span>
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? "মেনু বন্ধ করুন" : "মেনু খুলুন"}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-[#c5d4ce] bg-white text-[#14211d] lg:hidden"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer menu with large villager-friendly touch targets */}
      {open && (
        <nav
          className="border-t border-[#dce5e1] bg-white px-4 py-3 lg:hidden"
          aria-label="মোবাইল মেনু"
        >
          <div className="grid gap-1.5">
            {navLinks.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex min-h-12 items-center rounded-lg px-4 text-base font-semibold transition-colors",
                    active
                      ? "bg-[#e3f5ec] text-[#00523c]"
                      : "text-[#14211d] hover:bg-[#eef4f1]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/complaints/track"
              onClick={() => setOpen(false)}
              className="flex min-h-12 items-center rounded-lg px-4 text-base font-semibold text-[#14211d] hover:bg-[#eef4f1]"
            >
              {dict.nav.track}
            </Link>
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="mt-2 flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#006a4e] px-4 text-base font-semibold text-white"
            >
              <LogIn className="h-5 w-5" />
              <span>{dict.nav.login} / {dict.nav.register}</span>
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
