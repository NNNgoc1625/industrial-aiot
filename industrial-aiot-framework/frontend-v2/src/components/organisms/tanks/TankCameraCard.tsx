import { Card } from "@/components/atoms/Card";
import { CardHeader } from "@/components/molecules/CardHeader";
import { MetricTile } from "@/components/molecules/MetricTile";
import { ServiceStatus } from "@/components/molecules/ServiceStatus";
import { formatDuration, formatNumber } from "@/lib/domain/format";
import type { TankView } from "@/lib/domain/tankView";

export function TankCameraCard({ tank }: { tank: TankView }) {
  const { health, metrics } = tank;
  return (
    <Card>
      <CardHeader title="Camera" actions={health && <ServiceStatus ok={health.healthy} okText={health.state} failText={health.state} />} />
      <div className="grid grid-cols-2 gap-2 px-5 pb-4">
        <MetricTile label="FPS vào / xử lý" value={`${formatNumber(health?.fps)} / ${formatNumber(health?.processing_fps)}`} />
        <MetricTile label="Độ trễ p95" value={metrics?.latency_ms.p95 != null ? `${Math.round(metrics.latency_ms.p95)} ms` : "—"} />
        <MetricTile label="Khung bị bỏ" value={metrics?.drop_rate != null ? `${formatNumber(metrics.drop_rate * 100)}%` : "—"} />
        <MetricTile label="Kết nối lại" value={`${health?.reconnects ?? 0} lần`} />
        <MetricTile label="Đã chạy" value={formatDuration(metrics?.uptime_s)} className="col-span-2" hint={health?.last_error ?? undefined} />
      </div>
    </Card>
  );
}
