"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ShieldCheck, LogIn, Bell, ArrowRight } from "lucide-react";
import { cn, formatBanglaDateTime, toBanglaDigits } from "@/lib/utils";
import { getDict } from "@/lib/i18n";
import { NOTICE_CATEGORY_LABELS } from "@/lib/constants/labels";
import type { Locale } from "@/types/api";
import type { PublicNotice } from "@/server/services/fallback-data";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { getPublicNavItems, isNavItemActive } from "./public-nav-items";

interface PublicHeaderProps {
  locale?: Locale;
  notices?: PublicNotice[];
}

export function PublicHeader({
  locale = "bn",
  notices = [],
}: PublicHeaderProps) {
  const [drawer, setDrawer] = useState<"none" | "nav" | "notices">("none");
  const pathname = usePathname();
  const dict = getDict(locale);
  const navItems = getPublicNavItems(locale);

  const navOpen = drawer === "nav";
  const noticesOpen = drawer === "notices";

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-[#dce5e1] bg-white/95 backdrop-blur">
      {/* Subtle teal-emerald-sky civic ribbon */}
      <div className="h-1 w-full bg-gradient-to-r from-[#0d4d41] via-[#16a36e] to-[#0284c7]" />

      <div className="mx-auto flex max-w-[1560px] items-center justify-between gap-3 px-3 py-3 sm:px-4 lg:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => setDrawer((d) => (d === "nav" ? "none" : "nav"))}
            aria-expanded={navOpen}
            aria-label={navOpen ? "মেনু বন্ধ করুন" : "মেনু খুলুন"}
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg border border-[#c5d4ce] bg-white text-[#14211d] lg:hidden"
          >
            {navOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>

          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0d4d41] text-white shadow-xs">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-lg font-bold text-[#0f2421]">
                {dict.brand.name}
              </p>
              <p className="truncate text-xs text-[#516a65]">
                {dict.brand.fullName}, {dict.brand.location}
              </p>
            </div>
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {/* Mobile/tablet Notice Board quick toggle (desktop shows right sidebar) */}
          <button
            type="button"
            onClick={() =>
              setDrawer((d) => (d === "notices" ? "none" : "notices"))
            }
            aria-expanded={noticesOpen}
            aria-label={
              noticesOpen ? "নোটিশ বোর্ড বন্ধ করুন" : "নোটিশ বোর্ড খুলুন"
            }
            className="relative inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#f2c6cc] bg-[#fdf2f4] px-2.5 py-2 text-sm font-semibold text-[#c8102e] lg:hidden"
          >
            {noticesOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Bell className="h-4 w-4" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">নোটিশ</span>
            {!noticesOpen && notices.length > 0 && (
              <span className="rounded-full bg-[#c8102e] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                {toBanglaDigits(notices.length)}
              </span>
            )}
          </button>

          <ThemeToggle />
          <Link
            href="/login"
            className="hidden min-h-10 items-center gap-1.5 rounded-lg bg-[#006a4e] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#00523c] sm:inline-flex"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>{dict.nav.login}</span>
          </Link>
        </div>
      </div>
    </header>

      {/* Mobile left-side navigation drawer */}
      {navOpen && (
        <div className="fixed inset-x-0 bottom-0 top-[73px] z-50 flex lg:hidden">
          <nav
            aria-label="মোবাইল মেনু"
            className="flex h-full w-72 max-w-[85vw] flex-col overflow-y-auto border-r border-[#dceae4] bg-white p-3 shadow-xl"
          >
            <p className="px-3 pb-2 text-xs font-bold text-[#516a65]">
              মেনু নেভিগেশন
            </p>
            <div className="grid gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isNavItemActive(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawer("none")}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-12 items-center gap-3 rounded-xl border-l-4 px-3.5 text-base font-semibold transition-colors",
                      active
                        ? "border-[#16a36e] bg-[#e7f7f0] text-[#0f6e4c]"
                        : "border-transparent text-[#14211d] hover:bg-[#eef4f1]"
                    )}
                  >
                    <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
            <Link
              href="/login"
              onClick={() => setDrawer("none")}
              className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#006a4e] px-4 text-base font-semibold text-white"
            >
              <LogIn className="h-5 w-5" />
              <span>
                {dict.nav.login} / {dict.nav.register}
              </span>
            </Link>
          </nav>
          <button
            type="button"
            aria-label="মেনু বন্ধ করুন"
            onClick={() => setDrawer("none")}
            className="flex-1 bg-black/30"
          />
        </div>
      )}

      {/* Mobile right-side notice board drawer */}
      {noticesOpen && (
        <div className="fixed inset-x-0 bottom-0 top-[73px] z-50 flex justify-end lg:hidden">
          <button
            type="button"
            aria-label="নোটিশ বোর্ড বন্ধ করুন"
            onClick={() => setDrawer("none")}
            className="flex-1 bg-black/30"
          />
          <aside
            aria-label="মোবাইল নোটিশ বোর্ড"
            className="flex h-full w-80 max-w-[88vw] flex-col border-l border-[#dceae4] bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#dceae4] bg-[#fdf2f4] px-4 py-3">
              <div className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-[#c8102e]" aria-hidden="true" />
                <h2 className="text-base font-bold text-[#0f2421]">
                  নোটিশ বোর্ড
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawer("none")}
                aria-label="বন্ধ করুন"
                className="rounded-lg p-1 text-[#516a65] hover:bg-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 divide-y divide-[#dceae4] overflow-y-auto p-2">
              {notices.length === 0 ? (
                <p className="p-5 text-center text-sm text-[#516a65]">
                  এই মুহূর্তে কোনো নোটিশ প্রকাশ করা হয়নি।
                </p>
              ) : (
                notices.map((notice) => (
                  <Link
                    key={notice.id}
                    href={`/notices/${notice.id}`}
                    onClick={() => setDrawer("none")}
                    className="block rounded-xl p-3 transition-colors hover:bg-[#eef4f1]"
                  >
                    <div className="mb-1 flex flex-wrap items-center gap-1.5">
                      {notice.is_important && (
                        <span className="rounded-full bg-[#fdf2f4] px-2 py-0.5 text-[11px] font-bold text-[#c8102e]">
                          জরুরি
                        </span>
                      )}
                      <span className="rounded-full bg-[#eef4f1] px-2 py-0.5 text-[11px] font-semibold text-[#2d473e]">
                        {NOTICE_CATEGORY_LABELS[notice.category] ?? "সাধারণ"}
                      </span>
                    </div>
                    <h3 className="line-clamp-2 text-sm font-bold leading-snug text-[#0f2421]">
                      {notice.title_bn}
                    </h3>
                    {notice.published_at && (
                      <p className="mt-1 text-[11px] text-[#516a65]">
                        {formatBanglaDateTime(notice.published_at)}
                      </p>
                    )}
                  </Link>
                ))
              )}
            </div>
            <div className="border-t border-[#dceae4] bg-[#f8faf9] p-3">
              <Link
                href="/notices"
                onClick={() => setDrawer("none")}
                className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[#0d4d41] px-3 py-2 text-sm font-semibold text-white"
              >
                <span>সকল নোটিশ দেখুন</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
