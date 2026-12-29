import fs from "fs";
import path from "path";
import Link from "next/link";
import { HeroSlideshow } from "@/components/home/hero-slideshow";
import { HoldingTaxSection } from "@/components/home/holding-tax-section";
import { SuggestionSection } from "@/components/home/suggestion-section";
import {
  FileText,
  MessageSquareWarning,
  SearchCheck,
  Bell,
  Clock,
  PhoneCall,
  MapPin,
  Hammer,
  ArrowRight,
  UserCheck,
  Award,
  Briefcase,
  FileCheck2,
  HelpCircle,
} from "lucide-react";
import {
  listPublicAvailability,
  listPublicEmergencyContacts,
  listPublicNotices,
  listPublicProjects,
  listPublicServices,
  listPublicWards,
} from "@/server/services/public-data.service";
import {
  AVAILABILITY_META,
  NOTICE_CATEGORY_LABELS,
  PROJECT_STATUS_META,
} from "@/lib/constants/labels";
import { formatBanglaDateTime, toBanglaDigits } from "@/lib/utils";
import {
  InfoDisclaimer,
  PlaceholderBanner,
  StatusBadge,
} from "@/components/shared/status-badge";
import { getServerLocale } from "@/lib/i18n/server";
import { getDict } from "@/lib/i18n";

export const revalidate = 60;

function getServiceIcon(slug: string) {
  if (slug.includes("birth") || slug.includes("death")) return FileCheck2;
  if (slug.includes("trade")) return Briefcase;
  if (slug.includes("other")) return HelpCircle;
  return Award;
}

function getHeroSlides(): { src: string; alt: string }[] {
  const dir = path.join(process.cwd(), "public", "images", "hero");
  try {
    const files = fs
      .readdirSync(dir)
      .filter((name) => /^[a-zA-Z0-9._-]+\.(jpe?g|png|webp|avif)$/i.test(name))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    return files.map((file, idx) => ({
      src: `/images/hero/${encodeURIComponent(file)}`,
      alt: `কৈজুরী ইউনিয়ন পরিষদ ছবি ${idx + 1}`,
    }));
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const locale = await getServerLocale();
  const dict = getDict(locale);
  const heroSlides = getHeroSlides();

  const [noticesRes, availRes, servicesRes, wardsRes, projectsRes, contactsRes] =
    await Promise.all([
      listPublicNotices({ limit: 4 }),
      listPublicAvailability(),
      listPublicServices(),
      listPublicWards(),
      listPublicProjects(),
      listPublicEmergencyContacts(),
    ]);

  const chairman =
    availRes.items.find((a) => a.representative.role_type === "CHAIRMAN") ??
    availRes.items[0];
  const anyFallback = noticesRes.isFallback || availRes.isFallback;

  return (
    <div className="space-y-8 pb-6">
      {/* 1. Hero Section — Smart Union Deep Pine-Teal & Emerald Palette with Subtle Red Accent */}
      <section className="relative overflow-hidden rounded-2xl border border-[#dceae4] bg-gradient-to-br from-[#0f2d2c] via-[#0d4d41] to-[#0a3a33] text-white shadow-xs">
        {/* Subtle Bangladesh rising-sun red motif on the right (pure CSS, zero extra load) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-1/2 h-[380px] w-[380px] -translate-y-1/2 rounded-full bg-[#16a36e]/20 blur-3xl sm:h-[460px] sm:w-[460px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-6 top-1/2 hidden h-52 w-52 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-[#da291c]/80 shadow-2xl 2xl:flex"
        >
          <div className="h-40 w-40 rounded-full border border-white/15" />
        </div>

        <div className="relative z-10 px-5 py-8 sm:px-8 sm:py-12">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-medium text-[#e7f7f0] sm:text-sm">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full bg-[#f42a41] ring-2 ring-white/40"
              />
              <span>
                {dict.brand.fullName}, {dict.brand.location}
              </span>
            </span>
            <h1 className="mt-4 text-2xl font-bold leading-snug sm:text-4xl">
              {dict.brand.name} – {dict.brand.subtitle}
            </h1>
            <div className="mt-4 border-l-4 border-[#49d19f] pl-4">
              <p className="text-sm font-bold tracking-wide text-[#a8f0ce] sm:text-base">
                মোঃ আঃ খালেকের প্রতিশ্রুতি
              </p>
              <p className="mt-1 text-xl font-bold leading-snug text-white sm:text-3xl">
                ঘরে ঘরে বসেই হবে কাজ। পরিষদ হবে হাতের মুঠোয়।
              </p>
            </div>
            <p className="mt-3 text-sm text-[#c4e0d8]">
              নোটিশ, নাগরিক সেবার কাগজপত্র, চেয়ারম্যানের উপস্থিতি ও অভিযোগের অবস্থা জানতে লগইন করার প্রয়োজন নেই।
            </p>

            {/* 3 Primary Villager Actions */}
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <Link
                href="/services"
                className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-[#0d4d41] shadow-sm transition-transform hover:-translate-y-0.5 sm:text-base"
              >
                <FileText className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>নাগরিক সেবা দেখুন</span>
              </Link>
              <Link
                href="/complaints"
                className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#16a36e] px-4 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#10865a] sm:text-base"
              >
                <MessageSquareWarning className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>অভিযোগ জানান</span>
              </Link>
              <Link
                href="/complaints/track"
                className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/40 bg-white/10 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-white/20 sm:text-base"
              >
                <SearchCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>অবস্থা দেখুন</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom teal-emerald-red ribbon */}
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-gradient-to-r from-[#0f2d2c] via-[#16a36e] to-[#c8102e]"
        />
      </section>

      {/* 1b. Standalone Banner Slideshow (exact 16:7 ratio, zero text overlay) */}
      <HeroSlideshow slides={heroSlides} />

      {/* 1c. Online Holding Tax Lookup, Payment & Receipt Section */}
      <HoldingTaxSection />

      <div className="space-y-10">
        {anyFallback && <PlaceholderBanner />}

        {/* 2. Today's Office Status & Chairman Quick Card */}
        <section aria-labelledby="office-status-heading">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2
              id="office-status-heading"
              className="flex items-center gap-2 text-2xl font-bold text-[#14211d]"
            >
              <Clock className="h-6 w-6 text-[#006a4e]" aria-hidden="true" />
              <span>আজকের অফিস অবস্থা</span>
            </h2>
            <Link
              href="/availability"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#006a4e] hover:underline"
            >
              <span>সব দেখুন</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {availRes.items.slice(0, 2).map((item) => {
              const meta =
                AVAILABILITY_META[item.status] ?? AVAILABILITY_META.OFFICE_CLOSED;
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[#dce5e1] bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#e3f5ec] text-[#006a4e]">
                        <UserCheck className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-lg font-bold text-[#14211d]">
                          {item.representative.name_bn}
                        </p>
                        <p className="text-sm text-[#52635d]">
                          {item.representative.designation_bn}
                        </p>
                      </div>
                    </div>
                    <StatusBadge meta={meta} />
                  </div>
                  <div className="text-xs text-[#52635d]">
                    সর্বশেষ আপডেট: {formatBanglaDateTime(item.updated_at)}
                    {item.status_note_bn ? ` — ${item.status_note_bn}` : ""}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-3">
            <InfoDisclaimer text={dict.common.availabilityDisclaimer} />
          </div>
        </section>

        {/* 3. Important Notices (shown inline on mobile/tablet; desktop uses right Notice Board sidebar) */}
        <section aria-labelledby="notices-heading" className="lg:hidden">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2
              id="notices-heading"
              className="flex items-center gap-2 text-2xl font-bold text-[#14211d]"
            >
              <Bell className="h-6 w-6 text-[#c8102e]" aria-hidden="true" />
              <span>গুরুত্বপূর্ণ নোটিশ</span>
            </h2>
            <Link
              href="/notices"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#006a4e] hover:underline"
            >
              <span>সকল নোটিশ</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {noticesRes.items.length === 0 ? (
              <div className="col-span-full rounded-xl border border-[#dce5e1] bg-white p-6 text-center text-[#52635d]">
                এই মুহূর্তে কোনো নোটিশ প্রকাশ করা হয়নি।
              </div>
            ) : (
              noticesRes.items.map((notice) => (
                <Link
                  key={notice.id}
                  href={`/notices/${notice.id}`}
                  className="block rounded-xl border border-[#dce5e1] bg-white p-5 transition-colors hover:border-[#006a4e]"
                >
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    {notice.is_important && (
                      <span className="rounded-full bg-[#fdf2f4] px-2.5 py-0.5 text-xs font-bold text-[#c8102e]">
                        জরুরি
                      </span>
                    )}
                    <span className="rounded-full bg-[#eef4f1] px-2.5 py-0.5 text-xs font-semibold text-[#2d473e]">
                      {NOTICE_CATEGORY_LABELS[notice.category] ?? "সাধারণ"}
                    </span>
                    {notice.published_at && (
                      <span className="text-xs text-[#52635d]">
                        {formatBanglaDateTime(notice.published_at)}
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-[#14211d]">
                    {notice.title_bn}
                  </h3>
                  {notice.summary_bn && (
                    <p className="mt-1.5 line-clamp-2 text-sm text-[#52635d]">
                      {notice.summary_bn}
                    </p>
                  )}
                </Link>
              ))
            )}
          </div>
        </section>

        {/* 4. Citizen Services (8 core cards) */}
        <section aria-labelledby="services-heading">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2
              id="services-heading"
              className="flex items-center gap-2 text-2xl font-bold text-[#14211d]"
            >
              <FileText className="h-6 w-6 text-[#006a4e]" aria-hidden="true" />
              <span>নাগরিক সেবা সমূহ</span>
            </h2>
            <Link
              href="/services"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#006a4e] hover:underline"
            >
              <span>বিস্তারিত দেখুন</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
            {servicesRes.items.slice(0, 8).map((svc) => {
              const Icon = getServiceIcon(svc.slug);
              return (
                <Link
                  key={svc.id}
                  href={`/services/${svc.slug}`}
                  className="group flex flex-col gap-3 rounded-xl border border-[#dce5e1] bg-white p-5 transition-all hover:border-[#006a4e] hover:shadow-xs"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#e3f5ec] text-[#006a4e] transition-colors group-hover:bg-[#006a4e] group-hover:text-white">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#14211d]">
                      {svc.name_bn}
                    </h3>
                    {svc.short_desc_bn && (
                      <p className="mt-1 line-clamp-2 text-sm text-[#52635d]">
                        {svc.short_desc_bn}
                      </p>
                    )}
                  </div>
                  <span className="mt-auto text-sm font-semibold text-[#006a4e]">
                    কাগজপত্র ও ফি দেখুন →
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 5. Chairman Info & 9 Wards Grid */}
        <section className="grid gap-6 xl:grid-cols-3">
          <div className="rounded-xl border border-[#dce5e1] bg-white p-6">
            <h2 className="text-xl font-bold text-[#14211d]">চেয়ারম্যানের তথ্য</h2>
            <div className="mt-4 flex flex-col items-center text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#e3f5ec] text-[#006a4e]">
                <UserCheck className="h-10 w-10" aria-hidden="true" />
              </div>
              <p className="mt-3 text-lg font-bold text-[#14211d]">
                {chairman?.representative.name_bn ?? "তথ্য যাচাইয়ের অপেক্ষায়"}
              </p>
              <p className="text-sm text-[#52635d]">
                {chairman?.representative.designation_bn ??
                  "চেয়ারম্যান, কৈজুরী ইউনিয়ন পরিষদ"}
              </p>
              {chairman && (
                <div className="mt-3">
                  <StatusBadge
                    meta={
                      AVAILABILITY_META[chairman.status] ??
                      AVAILABILITY_META.OFFICE_CLOSED
                    }
                  />
                </div>
              )}
              <Link
                href="/availability"
                className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-[#006a4e] px-4 text-sm font-semibold text-[#006a4e] hover:bg-[#e3f5ec]"
              >
                উপস্থিতির বিস্তারিত দেখুন
              </Link>
            </div>
          </div>

          <div className="rounded-xl border border-[#dce5e1] bg-white p-6 xl:col-span-2">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-xl font-bold text-[#14211d]">
                <MapPin className="h-5 w-5 text-[#006a4e]" aria-hidden="true" />
                <span>৯টি ওয়ার্ডের তথ্য ও প্রতিনিধি</span>
              </h2>
              <Link
                href="/wards"
                className="text-sm font-semibold text-[#006a4e] hover:underline"
              >
                সব ওয়ার্ড →
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {wardsRes.items.map((ward) => (
                <Link
                  key={ward.id}
                  href={`/wards/${ward.ward_number}`}
                  className="flex min-h-16 flex-col items-center justify-center rounded-xl border border-[#dce5e1] bg-[#f8faf9] p-3 text-center transition-colors hover:border-[#006a4e] hover:bg-[#e3f5ec]"
                >
                  <span className="text-lg font-bold text-[#006a4e]">
                    ওয়ার্ড {toBanglaDigits(ward.ward_number)}
                  </span>
                  <span className="text-xs text-[#52635d]">বিস্তারিত দেখুন</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Recent Development Activities */}
        <section aria-labelledby="projects-heading">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2
              id="projects-heading"
              className="flex items-center gap-2 text-2xl font-bold text-[#14211d]"
            >
              <Hammer className="h-6 w-6 text-[#006a4e]" aria-hidden="true" />
              <span>সাম্প্রতিক উন্নয়ন কার্যক্রম</span>
            </h2>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#006a4e] hover:underline"
            >
              <span>সকল প্রকল্প</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
            {projectsRes.items.slice(0, 3).map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="flex flex-col gap-3 rounded-xl border border-[#dce5e1] bg-white p-5 transition-colors hover:border-[#006a4e]"
              >
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge meta={PROJECT_STATUS_META[project.status]} />
                  {project.is_placeholder && (
                    <span className="text-xs font-medium text-[#8a5200]">
                      নমুনা তথ্য
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-bold text-[#14211d]">
                  {project.title_bn}
                </h3>
                <p className="line-clamp-2 text-sm text-[#52635d]">
                  {project.description_bn}
                </p>
                <div className="mt-auto pt-2">
                  <div className="mb-1 flex justify-between text-xs text-[#52635d]">
                    <span>অগ্রগতি</span>
                    <span>{toBanglaDigits(project.progress_percent)}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#e6efeb]">
                    <div
                      className="h-full rounded-full bg-[#006a4e]"
                      style={{ width: `${project.progress_percent}%` }}
                    />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 7. Citizen Website Improvement Suggestions */}
        <SuggestionSection />

        {/* 8. Verified Emergency Contacts */}
        <section aria-labelledby="emergency-heading">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2
              id="emergency-heading"
              className="flex items-center gap-2 text-2xl font-bold text-[#14211d]"
            >
              <PhoneCall className="h-6 w-6 text-[#c8102e]" aria-hidden="true" />
              <span>জরুরি যোগাযোগ</span>
            </h2>
            <Link
              href="/contacts"
              className="text-sm font-semibold text-[#006a4e] hover:underline"
            >
              সব নম্বর →
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
            {contactsRes.items.slice(0, 3).map((contact) => (
              <a
                key={contact.id}
                href={`tel:${contact.phone}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#f2c6cc] bg-white p-5 transition-colors hover:bg-[#fdf2f4]"
              >
                <div>
                  <p className="text-sm font-bold text-[#14211d]">
                    {contact.title_bn}
                  </p>
                  {contact.note_bn && (
                    <p className="mt-1 text-xs text-[#52635d]">{contact.note_bn}</p>
                  )}
                </div>
                <span className="shrink-0 rounded-lg bg-[#c8102e] px-3.5 py-2 text-lg font-bold text-white">
                  {contact.phone}
                </span>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
