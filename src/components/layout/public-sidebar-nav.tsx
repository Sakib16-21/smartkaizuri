"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PhoneCall, LogIn } from "lucide-react";
import { cn } from "@/lib/utils";
import { getDict } from "@/lib/i18n";
import type { Locale } from "@/types/api";
import { getPublicNavItems, isNavItemActive } from "./public-nav-items";

export function PublicSidebarNav({ locale = "bn" }: { locale?: Locale }) {
  const pathname = usePathname();
  const dict = getDict(locale);
  const navItems = getPublicNavItems(locale);

  return (
    <aside
      aria-label="প্রধান নেভিগেশন"
      className="sticky top-[73px] hidden h-[calc(100vh-73px)] w-56 shrink-0 flex-col justify-between overflow-y-auto border-r border-[#dceae4] bg-white lg:flex xl:w-64"
    >
      <div className="flex flex-col">
        <div className="border-b border-[#dceae4] bg-[#eef9f4] px-4 py-3.5">
          <p className="text-sm font-bold text-[#0f2421]">মেনু নেভিগেশন</p>
          <p className="text-xs text-[#516a65]">প্রয়োজনীয় সেবা বেছে নিন</p>
        </div>

        <nav className="space-y-1 p-2.5" aria-label="বাম পাশের মেনু">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isNavItemActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group flex min-h-11 items-center gap-2.5 rounded-xl border-l-4 px-3 py-2 text-sm font-semibold transition-colors",
                  active
                    ? "border-[#16a36e] bg-[#e7f7f0] text-[#0f6e4c]"
                    : "border-transparent text-[#2c3c36] hover:bg-[#eef4f1] hover:text-[#0f2421]"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0 transition-colors",
                    active
                      ? "text-[#0f6e4c]"
                      : "text-[#516a65] group-hover:text-[#0f6e4c]"
                  )}
                  aria-hidden="true"
                />
                <span className="leading-snug">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-[#dceae4] p-3">
        <Link
          href="/login"
          className="flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#006a4e] px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#00523c]"
        >
          <LogIn className="h-4 w-4" aria-hidden="true" />
          <span>{dict.nav.login} / {dict.nav.register}</span>
        </Link>

        {/* Compact Emergency Call Box */}
        <div className="rounded-xl border border-[#f2c6cc] bg-[#fdf2f4] p-3">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#c8102e]">
            <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
            <span>জরুরি সহায়তা</span>
          </p>
          <div className="grid grid-cols-2 gap-2">
            <a
              href="tel:999"
              className="flex items-center justify-center rounded-lg bg-[#c8102e] px-2 py-1.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
            >
              999
            </a>
            <a
              href="tel:333"
              className="flex items-center justify-center rounded-lg bg-[#0d4d41] px-2 py-1.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
            >
              333
            </a>
          </div>
        </div>
      </div>
    </aside>
  );
}
