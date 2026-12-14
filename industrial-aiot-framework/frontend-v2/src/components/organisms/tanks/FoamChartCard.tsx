"use client";
import { useState } from "react";
import { Card } from "@/components/atoms/Card";
import { Skeleton } from "@/components/atoms/Skeleton";
import { CardHeader } from "@/components/molecules/CardHeader";
import { Segmented } from "@/components/molecules/Segmented";
import type { SeriesRange } from "@/lib/api/tanks";
import { useFoamSeries } from "@/lib/hooks/useTanks";
import { FoamChart } from "./FoamChart";

const RANGES: { id: SeriesRange; label: string; spanS: number }[] = [
  { id: "1h", label: "1 giờ", spanS: 3600 },
  { id: "6h", label: "6 giờ", spanS: 21600 },
  { id: "24h", label: "24 giờ", spanS: 86400 },
];

/** `unavailable`: foam is measured per tank, which the backend does not store. */
export function FoamChartCard({ sourceId, threshold, unavailable }: { sourceId: string; threshold: number; unavailable?: boolean }) {
  const [range, setRange] = useState<SeriesRange>("1h");
  const { data, isLoading } = useFoamSeries(range, sourceId);
  const spanS = RANGES.find((r) => r.id === range)!.spanS;
  return (
    <Card>
      <CardHeader
        title="Độ phủ bọt theo thời gian"
        subtitle={data ? `Trung bình mỗi ${data.bucket_s} giây · backend lưu mỗi 10 giây` : "Backend lưu mỗi 10 giây"}
        actions={<Segmented ariaLabel="Khoảng thời gian" options={RANGES} value={range} onChange={setRange} />}
      />
      <div className="px-3 pb-4">
        {unavailable ? (
          <p className="px-2 py-6 text-sm text-slate-500">Hệ thống chưa lưu xu hướng bọt riêng từng bể. Xem mức bọt hiện tại ở phần số liệu của từng bể.</p>
        ) : isLoading ? <Skeleton className="mx-2 h-60" /> : (
          <FoamChart points={data?.series[sourceId] ?? []} threshold={threshold} spanS={spanS} bucketS={data?.bucket_s ?? 10} />
        )}
      </div>
    </Card>
  );
}
