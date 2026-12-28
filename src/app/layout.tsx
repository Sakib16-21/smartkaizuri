import type { Metadata, Viewport } from "next";
import { cookies, headers } from "next/headers";
import { Noto_Serif_Bengali, Noto_Serif } from "next/font/google";
import "./globals.css";
import { bn } from "@/lib/i18n/bn";

export const dynamic = "force-dynamic";

const notoSerifBengali = Noto_Serif_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-serif-bengali",
  display: "swap",
});

const notoSerif = Noto_Serif({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-serif",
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
      className={`${notoSerifBengali.variable} ${notoSerif.variable} notranslate${isDark ? " dark" : ""}`}
    >
      <body className="min-h-screen bg-[#f5faf8] text-[#0f2421] antialiased">
        {children}
      </body>
    </html>
  );
}
