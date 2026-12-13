"use client";
import { createColumnHelper } from "@tanstack/react-table";
import { useMemo } from "react";
import { Card } from "@/components/atoms/Card";
import { CardHeader } from "@/components/molecules/CardHeader";
import { QueryState } from "@/components/molecules/QueryState";
import { ServiceStatus } from "@/components/molecules/ServiceStatus";
import type { Percentiles } from "@/lib/api/types";
import { formatNumber } from "@/lib/domain/format";
import type { TankView } from "@/lib/domain/tankView";
import { useTankViews } from "@/lib/hooks/useTanks";
import { DataTable } from "../DataTable";

const col = createColumnHelper<TankView>();
const ms = (p?: Percentiles) => (p?.p95 != null ? `${formatNumber(p.p95)} ms` : "—");
const num = { meta: { align: "right" as const, className: "font-mono" } };

/** Per-camera throughput and latency from /health and /metrics. */
export function CameraTable() {
  const { tanks, isLoading, error } = useTankViews();
  const columns = useMemo(
    () => [
      col.accessor("name", {
        header: "Bể / nguồn",
        cell: (c) => (
          <div>
            <div className="font-medium text-slate-900">{c.getValue()}</div>
            <div className="font-mono text-[11px] text-slate-400">{c.row.original.sourceId}</div>
          </div>
        ),
      }),
      col.display({
        id: "state",
        header: "Trạng thái",
        cell: (c) => {
          const h = c.row.original.health;
          return h ? <ServiceStatus ok={h.healthy} okText={h.state} failText={h.state} /> : "—";
        },
      }),
      col.display({ id: "fps", header: "FPS vào", ...num, cell: (c) => formatNumber(c.row.original.health?.fps) }),
      col.display({ id: "proc", header: "FPS xử lý", ...num, cell: (c) => formatNumber(c.row.original.health?.processing_fps) }),
      col.display({
        id: "drop",
        header: "Bỏ khung",
        ...num,
        cell: (c) => { const d = c.row.original.metrics?.drop_rate; return d != null ? `${formatNumber(d * 100)}%` : "—"; },
      }),
      col.display({ id: "infer", header: "YOLO p95", ...num, cell: (c) => ms(c.row.original.metrics?.infer_ms) }),
      col.display({ id: "latency", header: "Độ trễ p95", ...num, cell: (c) => ms(c.row.original.metrics?.latency_ms) }),
      col.display({ id: "foam", header: "Phân tích bọt p95", ...num, cell: (c) => ms(c.row.original.metrics?.analyzer_ms?.foam_coverage) }),
      col.display({ id: "reconnects", header: "Kết nối lại", ...num, cell: (c) => c.row.original.health?.reconnects ?? 0 }),
      col.display({ id: "clips", header: "Clip lỗi", ...num, cell: (c) => c.row.original.metrics?.clips_failed ?? "—" }),
    ],
    [],
  );
  return (
    <Card className="mt-6">
      <CardHeader title="Camera và hiệu năng xử lý" subtitle="Số liệu tính trên các khung gần nhất" />
      <QueryState isLoading={isLoading} error={error} isEmpty={!tanks.length} empty="Chưa có camera nào.">
        <DataTable data={tanks} columns={columns} rowKey={(t) => t.sourceId} />
      </QueryState>
    </Card>
  );
}
