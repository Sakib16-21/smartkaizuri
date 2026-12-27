import type { Metadata, Viewport } from "next";
import { cookies, headers } from "next/headers";
import { Noto_Sans_Bengali } from "next/font/google";
import "./globals.css";
import { bn } from "@/lib/i18n/bn";

export const dynamic = "force-dynamic";

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sans-bengali",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${bn.brand.name} – ${bn.brand.subtitle}`,
  description: `${bn.brand.fullName}, ${bn.brand.location} — ${bn.brand.tagline}`,
  applicationName: bn.brand.name,
  other: {
    google: "notranslate",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#006a4e",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Forces dynamic rendering so Next.js stamps every response with the fresh CSP nonce.
  await headers();
  const cookieStore = await cookies();
  const isDark = cookieStore.get("sk_theme")?.value === "dark";
  return (
    <html
      lang="bn"
      translate="no"
      className={`${notoSansBengali.variable} notranslate${isDark ? " dark" : ""}`}
    >
      <body className="min-h-screen bg-[#f8faf9] text-[#14211d] antialiased">
        {children}
      </body>
    </html>
  );
}
