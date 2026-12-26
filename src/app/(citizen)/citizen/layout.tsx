import Link from "next/link";
import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  MessageSquareWarning,
  FileText,
  Bell,
  User,
  ShieldCheck,
} from "lucide-react";
import { getOptionalServerUser } from "@/lib/auth/session";
import { LogoutButton } from "@/components/shared/logout-button";

export const dynamic = "force-dynamic";

export default async function CitizenLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getOptionalServerUser();
  if (!user) redirect("/login?next=/citizen");

  const navItems = [
    { href: "/citizen", label: "মূল পাতা", icon: LayoutDashboard },
    { href: "/citizen/complaints", label: "আমার অভিযোগ", icon: MessageSquareWarning },
    { href: "/citizen/applications", label: "আমার আবেদন", icon: FileText },
    { href: "/citizen/notifications", label: "নোটিফিকেশন", icon: Bell },
    { href: "/citizen/profile", label: "প্রোফাইল", icon: User },
  ];

  return (
    <div className="min-h-screen bg-[#f8faf9]">
      <header className="border-b border-[#dce5e1] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#006a4e] text-white">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <p className="text-base font-bold leading-tight text-[#14211d]">
                স্মার্ট কৈজুরী
              </p>
              <p className="text-xs text-[#52635d]">নাগরিক ড্যাশবোর্ড</p>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            {user.role !== "CITIZEN" && (
              <Link
                href="/admin"
                className="rounded-lg bg-[#e3f5ec] px-3 py-2 text-sm font-semibold text-[#00523c]"
              >
                অফিস প্যানেল
              </Link>
            )}
            <LogoutButton />
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold text-[#2a3b35] hover:bg-[#eef4f1]"
              >
                <Icon className="h-4 w-4 text-[#006a4e]" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
