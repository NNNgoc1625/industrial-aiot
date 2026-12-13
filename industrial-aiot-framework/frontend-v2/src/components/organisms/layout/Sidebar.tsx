"use client";
import { usePathname } from "next/navigation";
import { NavLink } from "@/components/molecules/NavLink";
import { NavSection } from "@/components/molecules/NavSection";
import type { User } from "@/lib/api/types";
import { isAdmin } from "@/lib/domain/roles";
import { useAlerts } from "@/lib/hooks/useAlerts";
import { Brand } from "./Brand";
import { isActive, OPERATION_NAV, SYSTEM_NAV, type NavItem } from "./navigation";
import { SidebarTanks } from "./SidebarTanks";
import { SidebarUser } from "./SidebarUser";

export function Sidebar({ user }: { user: User }) {
  const pathname = usePathname();
  const newAlerts = useAlerts({ status: "new", limit: 1 }).data?.total ?? 0;
  const link = (item: NavItem, trailing?: React.ReactNode) => (
    <NavLink key={item.href} href={item.href} icon={item.icon} active={isActive(pathname, item.href)} trailing={trailing}>
      {item.label}
    </NavLink>
  );
  return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col bg-ink-900 text-slate-300">
      <Brand className="h-16 border-b border-white/5 px-5" />
      <nav className="scroll-thin flex-1 space-y-6 overflow-y-auto px-3 py-4 text-sm">
        <NavSection title="Vận hành">
          {OPERATION_NAV.map((item) =>
            link(item, item.href === "/alerts" && newAlerts > 0 && (
              <span className="min-w-5 rounded-full bg-red-500 px-1.5 text-center text-[11px] font-semibold text-white">{newAlerts}</span>
            )),
          )}
        </NavSection>
        <SidebarTanks pathname={pathname} />
        <NavSection title="Hệ thống">
          {SYSTEM_NAV.filter((item) => !item.adminOnly || isAdmin(user)).map((item) => link(item))}
        </NavSection>
      </nav>
      <SidebarUser user={user} />
    </aside>
  );
}
