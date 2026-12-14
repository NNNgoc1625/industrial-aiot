"use client";
import { Dot } from "@/components/atoms/Dot";
import { NavLink } from "@/components/molecules/NavLink";
import { NavSection } from "@/components/molecules/NavSection";
import { formatNumber } from "@/lib/domain/format";
import { highestFoam, isOk, TANK_STATE } from "@/lib/domain/tankView";
import { useTankViews } from "@/lib/hooks/useTanks";

export function SidebarTanks({ pathname }: { pathname: string }) {
  const { tanks, isLoading } = useTankViews();
  return (
    <NavSection title="Bể giám sát">
      {isLoading && <p className="px-3 py-2 text-xs text-slate-500">Đang tải…</p>}
      {!isLoading && !tanks.length && <p className="px-3 py-2 text-xs text-slate-500">Chưa có camera nào.</p>}
      {tanks.map((tank) => {
        const foam = highestFoam(tank);
        const href = `/tanks/${encodeURIComponent(tank.sourceId)}`;
        return (
          <NavLink
            key={tank.sourceId}
            href={href}
            active={pathname === href}
            leading={<Dot tone={TANK_STATE[tank.state].tone} />}
            trailing={
              <span className="text-[11px] text-slate-500 tabular-nums">
                {isOk(foam) ? `${formatNumber(foam?.foam_coverage_pct, 0)}%` : "—"}
              </span>
            }
          >
            {tank.name}
          </NavLink>
        );
      })}
    </NavSection>
  );
}
