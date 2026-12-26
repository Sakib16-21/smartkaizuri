import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { getServerLocale } from "@/lib/i18n/server";

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getServerLocale();

  return (
    <div className="flex min-h-screen flex-col bg-[#f8faf9]">
      <PublicHeader locale={locale} />
      <main className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  );
}
