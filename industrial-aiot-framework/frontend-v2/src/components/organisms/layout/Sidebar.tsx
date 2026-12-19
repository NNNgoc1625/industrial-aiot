"use client";
import { X } from "lucide-react";
import { usePathname } from "next/navigation";
import { NavLink } from "@/components/molecules/NavLink";
import { NavSection } from "@/components/molecules/NavSection";
import type { User } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { isAdmin } from "@/lib/domain/roles";
import { useAlerts } from "@/lib/hooks/useAlerts";
import { Brand } from "./Brand";
import { isActive, OPERATION_NAV, SYSTEM_NAV, type NavItem } from "./navigation";
import { SidebarTanks } from "./SidebarTanks";
import { SidebarUser } from "./SidebarUser";

interface SidebarProps {
  user: User;
  /** Below md the sidebar is a drawer: shown only while open. */
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ user, open, onClose }: SidebarProps) {
  const pathname = usePathname();
  const newAlerts = useAlerts({ status: "new", limit: 1 }).data?.total ?? 0;
  const link = (item: NavItem, trailing?: React.ReactNode) => (
    <NavLink key={item.href} href={item.href} icon={item.icon} active={isActive(pathname, item.href)} trailing={trailing}>
      {item.label}
    </NavLink>
  );
  return (
    <>
      <div
        aria-hidden
        onClick={onClose}
        className={cn("fixed inset-0 z-40 bg-ink-900/60 transition-opacity md:hidden", open ? "opacity-100" : "pointer-events-none opacity-0")}
      />
      <aside
        id="app-sidebar"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex h-screen w-64 shrink-0 flex-col bg-ink-900 text-slate-300 transition-[transform,visibility] duration-200",
          "md:sticky md:top-0 md:z-auto md:translate-x-0",
          open ? "translate-x-0" : "invisible -translate-x-full md:visible",
        )}
      >
        <div className="flex h-16 items-center border-b border-white/5 pr-3">
          <Brand className="min-w-0 flex-1 px-5" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng menu"
            className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 outline-none hover:bg-white/5 hover:text-white focus-visible:ring-2 focus-visible:ring-brand-500 md:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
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
    </>
  );
}
