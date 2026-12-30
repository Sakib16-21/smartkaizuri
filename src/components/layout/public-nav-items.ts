import {
  Home,
  FileText,
  CreditCard,
  ReceiptText,
  Bell,
  Clock,
  MapPin,
  Hammer,
  MessageSquareWarning,
  SearchCheck,
  PhoneCall,
  type LucideIcon,
} from "lucide-react";
import { getDict } from "@/lib/i18n";
import type { Locale } from "@/types/api";

export interface PublicNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export function getPublicNavItems(locale: Locale = "bn"): PublicNavItem[] {
  const dict = getDict(locale);
  return [
    { href: "/", label: dict.nav.home, icon: Home },
    { href: "/services", label: dict.nav.services, icon: FileText },
    { href: "/social-cards", label: dict.nav.socialCards, icon: CreditCard },
    { href: "/holding-tax", label: dict.nav.holdingTax, icon: ReceiptText },
    { href: "/notices", label: dict.nav.notices, icon: Bell },
    { href: "/availability", label: dict.nav.availability, icon: Clock },
    { href: "/wards", label: dict.nav.wards, icon: MapPin },
    { href: "/projects", label: dict.nav.projects, icon: Hammer },
    { href: "/complaints", label: dict.nav.complaints, icon: MessageSquareWarning },
    { href: "/complaints/track", label: dict.nav.track, icon: SearchCheck },
    { href: "/contacts", label: dict.nav.contacts, icon: PhoneCall },
  ];
}

export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/complaints") {
    return pathname === "/complaints";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
