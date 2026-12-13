import { Activity, History, LayoutDashboard, Siren, Users, type LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  section: string;
  icon: LucideIcon;
  adminOnly?: boolean;
}

export const OPERATION_NAV: NavItem[] = [
  { href: "/", label: "Tổng quan", section: "Vận hành", icon: LayoutDashboard },
  { href: "/alerts", label: "Cảnh báo", section: "Vận hành", icon: Siren },
  { href: "/events", label: "Lịch sử sự kiện", section: "Vận hành", icon: History },
];

export const SYSTEM_NAV: NavItem[] = [
  { href: "/system", label: "Tình trạng hệ thống", section: "Hệ thống", icon: Activity },
  { href: "/users", label: "Tài khoản", section: "Hệ thống", icon: Users, adminOnly: true },
];

export const PROFILE_PAGE = { href: "/profile", label: "Hồ sơ của tôi", section: "Tài khoản" };

export const isActive = (pathname: string, href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
