import type { Metadata, Viewport } from "next";
import { cookies, headers } from "next/headers";
import { Hind_Siliguri, Inter } from "next/font/google";
import "./globals.css";
import { bn } from "@/lib/i18n/bn";

export const dynamic = "force-dynamic";

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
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
  themeColor: "#0d4d41",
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
      className={`${hindSiliguri.variable} ${inter.variable} notranslate${isDark ? " dark" : ""}`}
    >
      <body className="min-h-screen bg-[#f5faf8] text-[#0f2421] antialiased">
        {children}
      </body>
    </html>
  );
}
