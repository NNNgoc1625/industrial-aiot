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

export function FoamChartCard({ sourceId, threshold }: { sourceId: string; threshold: number }) {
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
        {isLoading ? <Skeleton className="mx-2 h-60" /> : (
          <FoamChart points={data?.series[sourceId] ?? []} threshold={threshold} spanS={spanS} bucketS={data?.bucket_s ?? 10} />
        )}
      </div>
    </Card>
  );
}
