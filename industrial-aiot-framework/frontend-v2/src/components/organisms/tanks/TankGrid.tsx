"use client";
import { CircleOff } from "lucide-react";
import { useMemo, useState } from "react";
import { Skeleton } from "@/components/atoms/Skeleton";
import { EmptyState } from "@/components/molecules/EmptyState";
import { Notice } from "@/components/molecules/Notice";
import { Segmented } from "@/components/molecules/Segmented";
import { errorMessage } from "@/lib/api/errors";
import type { TankView } from "@/lib/domain/tankView";
import { useFoamSeries } from "@/lib/hooks/useTanks";
import { TankCard } from "./TankCard";

const ALL = "__all__";

/** Tank cards with an area filter (only shown when the tanks have areas). */
export function TankGrid({ tanks, isLoading, error }: { tanks: TankView[]; isLoading: boolean; error: unknown }) {
  const [area, setArea] = useState(ALL);
  const series = useFoamSeries("1h").data?.series ?? {};
  const areas = useMemo(() => [...new Set(tanks.map((t) => t.area).filter(Boolean) as string[])].sort(), [tanks]);
  const shown = area === ALL ? tanks : tanks.filter((t) => t.area === area);

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h2 className="font-semibold text-slate-900">Các bể</h2>
        <span className="text-xs text-slate-500">ảnh cập nhật mỗi 3 giây</span>
        {areas.length > 0 && (
          <Segmented
            ariaLabel="Lọc theo khu"
            className="ml-auto"
            options={[{ id: ALL, label: "Tất cả" }, ...areas.map((a) => ({ id: a, label: a }))]}
            value={area}
            onChange={setArea}
          />
        )}
      </div>
      {error ? <Notice tone="danger">{errorMessage(error)}</Notice> : null}
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">{[0, 1].map((i) => <Skeleton key={i} className="h-96 rounded-xl" />)}</div>
      ) : shown.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {shown.map((tank) => (
            <TankCard key={tank.sourceId} tank={tank} trend={(series[tank.sourceId] ?? []).map(([, v]) => v)} />
          ))}
        </div>
      ) : (
        !error && <EmptyState icon={CircleOff} title="Chưa có bể nào" hint="CV service chưa báo nguồn camera nào." className="rounded-xl border border-slate-200 bg-white" />
      )}
    </div>
  );
}
