"use client";
import { Menu } from "lucide-react";
import { usePathname } from "next/navigation";
import { LiveIndicator } from "@/components/molecules/LiveIndicator";
import { useObservations } from "@/lib/hooks/useCv";
import { useTankName } from "@/lib/hooks/useTanks";
import { isActive, OPERATION_NAV, PROFILE_PAGE, SYSTEM_NAV } from "./navigation";
import { NotificationBell } from "./NotificationBell";

function usePageTitle(): { title: string; section: string } {
  const pathname = usePathname();
  const tankName = useTankName();
  if (pathname.startsWith("/tanks/")) {
    return { title: tankName(decodeURIComponent(pathname.split("/")[2] ?? "")), section: "Bể giám sát" };
  }
  const page = [...OPERATION_NAV, ...SYSTEM_NAV, PROFILE_PAGE].find((item) => isActive(pathname, item.href));
  return page ? { title: page.label, section: page.section } : { title: "AquaGuard", section: "" };
}

export function Topbar({ menuOpen, onMenu }: { menuOpen: boolean; onMenu: () => void }) {
  const { title, section } = usePageTitle();
  const { dataUpdatedAt } = useObservations();
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white px-4 md:gap-4 md:px-6">
      <button
        type="button"
        onClick={onMenu}
        aria-label="Mở menu"
        aria-controls="app-sidebar"
        aria-expanded={menuOpen}
        className="-ml-1 grid h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-600 outline-none hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-brand-500 md:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>
      <div className="min-w-0">
        <div className="text-xs text-slate-400">{section}</div>
        <h1 className="truncate leading-tight font-semibold text-slate-900">{title}</h1>
      </div>
      <div className="ml-auto flex items-center gap-3">
        <span className="hidden rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 md:inline-flex">
          <LiveIndicator updatedAt={dataUpdatedAt || undefined} />
        </span>
        <NotificationBell />
      </div>
    </header>
  );
}
