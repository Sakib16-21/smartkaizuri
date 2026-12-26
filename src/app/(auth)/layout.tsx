import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { bn } from "@/lib/i18n/bn";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f8faf9] px-4 py-10">
      <Link
        href="/"
        className="mb-6 flex items-center gap-3 text-center transition-opacity hover:opacity-90"
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#006a4e] text-white">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="text-left">
          <p className="text-xl font-bold leading-tight text-[#14211d]">
            {bn.brand.name}
          </p>
          <p className="text-sm text-[#52635d]">
            {bn.brand.fullName}, {bn.brand.location}
          </p>
        </div>
      </Link>
      <div className="w-full max-w-md">{children}</div>
      <Link
        href="/"
        className="mt-6 text-sm font-medium text-[#006a4e] hover:underline"
      >
        ← {bn.common.backHome}
      </Link>
    </div>
  );
}
