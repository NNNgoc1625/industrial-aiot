import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { ColourValue, FoamValue, OverflowValue } from "@/components/molecules/ReadingValues";
import { MetricTile } from "@/components/molecules/MetricTile";
import { Sparkline } from "@/components/molecules/Sparkline";
import { TankStateBadge } from "@/components/molecules/TankStateBadge";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/domain/format";
import type { TankView } from "@/lib/domain/tankView";
import { RefreshChip, TankSnapshot } from "./TankSnapshot";

/** Overview card: live snapshot, state, the three readings and the last hour of foam. */
export function TankCard({ tank, trend }: { tank: TankView; trend: number[] }) {
  const latency = tank.metrics?.latency_ms.p50;
  return (
    <Link
      href={`/tanks/${encodeURIComponent(tank.sourceId)}`}
      className={cn(
        "group overflow-hidden rounded-xl border bg-white transition outline-none hover:shadow-lg hover:shadow-slate-200/70 focus-visible:ring-2 focus-visible:ring-brand-500",
        tank.state === "overflow" ? "border-red-300 ring-2 ring-red-100" : "border-slate-200",
      )}
    >
      <TankSnapshot sourceId={tank.sourceId} offline={tank.state === "offline"}>
        <div className="absolute inset-x-0 top-0 flex items-center gap-2 bg-gradient-to-b from-black/55 to-transparent p-2.5">
          <TankStateBadge state={tank.state} />
          <span className="ml-auto"><RefreshChip>3 s</RefreshChip></span>
        </div>
        {tank.health && (
          <div className="absolute bottom-2 left-2.5 rounded bg-black/50 px-1.5 py-0.5 font-mono text-[11px] text-white/90">
            {formatNumber(tank.health.fps)} fps{latency != null && ` · ${Math.round(latency)} ms`}
          </div>
        )}
      </TankSnapshot>
      <div className="p-4">
        <div className="flex items-start gap-2">
          <div className="min-w-0">
            <div className="font-semibold text-slate-900 group-hover:text-brand-700">{tank.name}</div>
            <div className="truncate font-mono text-[11px] text-slate-400">{tank.area ? `${tank.area} · ` : ""}{tank.sourceId}</div>
          </div>
          <ChevronRight className="mt-1 ml-auto h-4 w-4 text-slate-300 group-hover:text-brand-600" />
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <MetricTile label="Bọt" value={<FoamValue m={tank.foam} threshold={tank.settings.foam_threshold_pct} />} />
          <MetricTile label="Tràn" alert={tank.state === "overflow"} value={<OverflowValue m={tank.overflow} />} />
          <MetricTile label="Màu nước" value={<ColourValue m={tank.colour} />} />
        </div>
        <Sparkline values={trend} threshold={tank.settings.foam_threshold_pct} className="mt-3" />
        <div className="-mt-0.5 flex justify-between text-[10px] text-slate-400">
          <span>60 phút trước</span>
          <span>ngưỡng {tank.settings.foam_threshold_pct}% ┄</span>
          <span>bây giờ</span>
        </div>
      </div>
    </Link>
  );
}
