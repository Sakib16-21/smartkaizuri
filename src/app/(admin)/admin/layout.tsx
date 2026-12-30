import Link from "next/link";
import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  Bell,
  Clock,
  FileText,
  MessageSquareWarning,
  ClipboardList,
  MapPin,
  Hammer,
  PhoneCall,
  Users,
  ShieldAlert,
  Settings,
  ShieldCheck,
  Lightbulb,
  ReceiptText,
  CreditCard,
} from "lucide-react";
import { getOptionalServerUser } from "@/lib/auth/session";
import { isStaffRole, PERMISSIONS } from "@/lib/auth/permissions";
import { LogoutButton } from "@/components/shared/logout-button";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getOptionalServerUser();
  if (!user) redirect("/login?next=/admin");
  if (!isStaffRole(user.role)) redirect("/citizen");

  const can = (perm: string) =>
    user.role === "SUPER_ADMIN" || user.permissions.includes(perm);

  const menu = [
    { href: "/admin", label: "সারাংশ (Overview)", icon: LayoutDashboard, show: true },
    {
      href: "/admin/notices",
      label: "নোটিশ ব্যবস্থাপনা",
      icon: Bell,
      show:
        can(PERMISSIONS.NOTICES_READ_ALL) ||
        can(PERMISSIONS.NOTICES_CREATE) ||
        can(PERMISSIONS.NOTICES_CREATE_WARD),
    },
    {
      href: "/admin/availability",
      label: "উপস্থিতি হালনাগাদ",
      icon: Clock,
      show:
        can(PERMISSIONS.AVAILABILITY_UPDATE_OWN) ||
        can(PERMISSIONS.AVAILABILITY_UPDATE_ANY),
    },
    {
      href: "/admin/services",
      label: "নাগরিক সেবা",
      icon: FileText,
      show: can(PERMISSIONS.SERVICES_MANAGE),
    },
    {
      href: "/admin/complaints",
      label: "অভিযোগসমূহ",
      icon: MessageSquareWarning,
      show:
        can(PERMISSIONS.COMPLAINTS_VIEW_ALL) ||
        can(PERMISSIONS.COMPLAINTS_VIEW_ASSIGNED),
    },
    {
      href: "/admin/applications",
      label: "আবেদনসমূহ",
      icon: ClipboardList,
      show:
        can(PERMISSIONS.APPLICATIONS_VIEW_ALL) ||
        can(PERMISSIONS.APPLICATIONS_MANAGE),
    },
    {
      href: "/admin/wards",
      label: "ওয়ার্ড ব্যবস্থাপনা",
      icon: MapPin,
      show:
        can(PERMISSIONS.WARDS_MANAGE) || can(PERMISSIONS.WARDS_EDIT_ASSIGNED),
    },
    {
      href: "/admin/projects",
      label: "উন্নয়ন প্রকল্প",
      icon: Hammer,
      show: can(PERMISSIONS.PROJECTS_MANAGE),
    },
    {
      href: "/admin/contacts",
      label: "জরুরি যোগাযোগ",
      icon: PhoneCall,
      show: can(PERMISSIONS.CONTACTS_MANAGE),
    },
    {
      href: "/admin/holding-tax",
      label: "হোল্ডিং ট্যাক্স",
      icon: ReceiptText,
      show: ["SUPER_ADMIN", "CHAIRMAN", "SECRETARY"].includes(user.role),
    },
    {
      href: "/admin/social-cards",
      label: "সরকারি কার্ড ও ভাতা",
      icon: CreditCard,
      show: ["SUPER_ADMIN", "CHAIRMAN", "SECRETARY"].includes(user.role),
    },
    {
      href: "/admin/suggestions",
      label: "নাগরিক পরামর্শ",
      icon: Lightbulb,
      show: ["SUPER_ADMIN", "CHAIRMAN", "SECRETARY"].includes(user.role),
    },
    {
      href: "/admin/users",
      label: "ব্যবহারকারী ও রোল",
      icon: Users,
      show: can(PERMISSIONS.USERS_MANAGE),
    },
    {
      href: "/admin/audit-logs",
      label: "অডিট লগ",
      icon: ShieldAlert,
      show: can(PERMISSIONS.AUDIT_VIEW),
    },
    {
      href: "/admin/settings",
      label: "সিস্টেম সেটিংস",
      icon: Settings,
      show: can(PERMISSIONS.SETTINGS_MANAGE),
    },
  ].filter((item) => item.show);

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7f5] lg:flex-row">
      <aside className="border-b border-[#dce5e1] bg-[#0e2d24] text-[#e6f0ec] lg:min-h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-2 border-b border-[#22473c] px-4 py-4">
          <Link href="/admin" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#006a4e] text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-bold text-white">স্মার্ট কৈজুরী</p>
              <p className="text-xs text-[#a6c2b7]">{user.roleNameBn}</p>
            </div>
          </Link>
        </div>

        <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-col lg:overflow-visible">
          {menu.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex min-h-10 shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#d3e5de] transition-colors hover:bg-[#19473a] hover:text-white"
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden border-t border-[#22473c] p-3 lg:block">
          <Link
            href="/"
            className="mb-2 block rounded-lg px-3 py-2 text-xs font-medium text-[#b7cfc6] hover:bg-[#19473a] hover:text-white"
          >
            ← মূল ওয়েবসাইটে ফিরে যান
          </Link>
          <LogoutButton className="flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#19473a] px-3 text-sm font-semibold text-white hover:bg-[#c8102e]" />
        </div>
      </aside>

      <div className="flex-1">
        <header className="flex items-center justify-between gap-3 border-b border-[#dce5e1] bg-white px-4 py-3 lg:px-8">
          <p className="text-sm font-semibold text-[#14211d]">
            {user.fullNameBn || user.email} ({user.roleNameBn})
          </p>
          <div className="flex items-center gap-2 lg:hidden">
            <Link href="/" className="text-xs font-semibold text-[#006a4e]">
              মূল সাইট
            </Link>
            <LogoutButton />
          </div>
        </header>
        <main className="mx-auto max-w-6xl p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
