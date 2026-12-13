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
  const online = tanks.filter((t) => t.state !== "offline").length;
  const foams = tanks.filter((t) => isOk(t.foam)).map((t) => t.foam!.foam_coverage_pct ?? 0);
  const avgFoam = foams.length ? foams.reduce((a, b) => a + b, 0) / foams.length : null;
  const overFoam = tanks.filter((t) => t.state === "foam").length;
  const others = today.all !== undefined ? today.all - (today.overflow ?? 0) - (today.objects ?? 0) : undefined;
  const open = counts ? counts.new + counts.ack : undefined;

  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      <KpiCard
        icon={Cctv}
        tone="brand"
        label="Bể đang giám sát"
        value={<>{online}<span className="text-base text-slate-400">/{tanks.length}</span></>}
        hint={online === tanks.length ? "Tất cả camera trực tuyến" : `${tanks.length - online} camera mất kết nối`}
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
        hint={overFoam ? `${overFoam} bể vượt ngưỡng` : "Không bể nào vượt ngưỡng"}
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
