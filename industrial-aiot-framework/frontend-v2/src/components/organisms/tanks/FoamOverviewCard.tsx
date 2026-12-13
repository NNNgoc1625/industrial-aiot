"use client";
import { Card } from "@/components/atoms/Card";
import { CardHeader } from "@/components/molecules/CardHeader";
import { FoamValue } from "@/components/molecules/ReadingValues";
import { Sparkline } from "@/components/molecules/Sparkline";
import type { TankView } from "@/lib/domain/tankView";
import { useFoamSeries } from "@/lib/hooks/useTanks";

/** Small foam trend per tank for the overview side column. */
export function FoamOverviewCard({ tanks }: { tanks: TankView[] }) {
  const series = useFoamSeries("1h").data?.series ?? {};
  return (
    <Card>
      <CardHeader title="Bọt theo bể · 1 giờ" />
      <div className="space-y-3 px-5 pb-5">
        {tanks.map((tank) => (
          <div key={tank.sourceId}>
            <div className="mb-1 flex text-xs">
              <span className="truncate text-slate-600">{tank.name}</span>
              <span className="ml-auto font-medium"><FoamValue m={tank.foam} threshold={tank.settings.foam_threshold_pct} /></span>
            </div>
            <Sparkline values={(series[tank.sourceId] ?? []).map(([, v]) => v)} threshold={tank.settings.foam_threshold_pct} className="h-8" />
          </div>
        ))}
        {!tanks.length && <p className="text-sm text-slate-500">Chưa có bể nào.</p>}
      </div>
    </Card>
  );
}
