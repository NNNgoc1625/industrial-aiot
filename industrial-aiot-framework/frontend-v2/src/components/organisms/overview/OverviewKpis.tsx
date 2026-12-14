"use client";
import { CalendarClock, Cctv, Cloud, Siren } from "lucide-react";
import { KpiCard } from "@/components/molecules/KpiCard";
import { formatNumber } from "@/lib/domain/format";
import { isOk, type TankView } from "@/lib/domain/tankView";
import { useAlerts } from "@/lib/hooks/useAlerts";
import { useTodayEventCounts } from "@/lib/hooks/useEventCounts";

export function OverviewKpis({ tanks }: { tanks: TankView[] }) {
  const counts = useAlerts({ status: "open", limit: 1 }).data?.counts;
  const today = useTodayEventCounts();
  const units = tanks.flatMap((t) => t.units);
  const watched = tanks.filter((t) => t.live).flatMap((t) => t.units).length;
  const offline = tanks.filter((t) => t.state === "offline").length;
  const silent = tanks.filter((t) => !t.live).length - offline;
  const foams = units.filter((u) => isOk(u.foam)).map((u) => u.foam!.foam_coverage_pct ?? 0);
  const avgFoam = foams.length ? foams.reduce((a, b) => a + b, 0) / foams.length : null;
  // By value, not by state: a tank that overflows can be above its foam threshold too.
  const overFoam = tanks.flatMap((t) => t.units.filter((u) => isOk(u.foam) && (u.foam!.foam_coverage_pct ?? 0) >= t.settings.foam_threshold_pct)).length;
  const others = today.all !== undefined ? today.all - (today.overflow ?? 0) - (today.objects ?? 0) : undefined;
  const open = counts ? counts.new + counts.ack : undefined;

  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      <KpiCard
        icon={Cctv}
        tone="brand"
        label="Bể đang giám sát"
        value={<>{watched}<span className="text-base text-slate-400">/{units.length}</span></>}
        hint={[offline && `${offline} camera mất kết nối`, silent && `${silent} camera chưa có dữ liệu`].filter(Boolean).join(" · ") || (tanks.length ? "Tất cả camera trực tuyến" : "Chưa có camera nào")}
      />
      <KpiCard
        icon={Siren}
        tone="danger"
        label="Cảnh báo chưa xử lý"
        value={open ?? "—"}
        hint={counts ? `${counts.new} mới · ${counts.ack} đang xử lý` : undefined}
      />
      <KpiCard
        icon={Cloud}
        tone="warning"
        label="Bọt trung bình"
        value={avgFoam === null ? "—" : `${formatNumber(avgFoam)}%`}
        hint={avgFoam === null ? "Chưa có số liệu" : overFoam ? `${overFoam} bể vượt ngưỡng` : "Không bể nào vượt ngưỡng"}
      />
      <KpiCard
        icon={CalendarClock}
        tone="neutral"
        label="Sự kiện hôm nay"
        value={today.all ?? "—"}
        hint={today.all !== undefined ? `${today.overflow ?? 0} tràn · ${today.objects ?? 0} vật lạ · ${others ?? 0} khác` : undefined}
      />
    </div>
  );
}
