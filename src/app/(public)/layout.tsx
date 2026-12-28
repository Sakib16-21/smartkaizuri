import { PublicHeader } from "@/components/layout/public-header";
import { PublicSidebarNav } from "@/components/layout/public-sidebar-nav";
import { PublicNoticeBoard } from "@/components/layout/public-notice-board";
import { PublicFooter } from "@/components/layout/public-footer";
import { getServerLocale } from "@/lib/i18n/server";
import { listPublicNotices } from "@/server/services/public-data.service";

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [locale, noticesRes] = await Promise.all([
    getServerLocale(),
    listPublicNotices({ limit: 8 }),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-[#f8faf9]">
      <PublicHeader locale={locale} notices={noticesRes.items} />
      <div className="flex w-full flex-1 items-start">
        <PublicSidebarNav locale={locale} />
        <main className="min-w-0 flex-1 px-3 py-4 sm:px-5 lg:px-6 lg:py-6">
          {children}
        </main>
        <PublicNoticeBoard
          notices={noticesRes.items}
          isFallback={noticesRes.isFallback}
        />
      </div>
      <PublicFooter />
    </div>
  );
}
