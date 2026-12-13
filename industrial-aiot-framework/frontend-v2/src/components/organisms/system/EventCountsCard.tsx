"use client";
import { Card } from "@/components/atoms/Card";
import { CardHeader } from "@/components/molecules/CardHeader";
import { cn } from "@/lib/cn";
import { eventType } from "@/lib/domain/eventTypes";
import { toneSoft } from "@/lib/domain/tones";
import { useMetrics } from "@/lib/hooks/useCv";

function Count({ label, value, className }: { label: string; value: number; className: string }) {
  return (
    <div className={cn("rounded-lg p-3", className)}>
      <div className="text-xs">{label}</div>
      <div className="mt-0.5 text-xl font-semibold">{value}</div>
    </div>
  );
}

/** Events and clips counted by the CV service since it started (/metrics). */
export function EventCountsCard() {
  const metrics = useMetrics().data ?? [];
  const totals: Record<string, number> = {};
  for (const source of metrics) for (const [type, n] of Object.entries(source.events)) totals[type] = (totals[type] ?? 0) + n;
  const clips = metrics.reduce((sum, m) => sum + m.clips_written, 0);
  return (
    <Card>
      <CardHeader title="Sự kiện từ lúc CV khởi động" />
      <div className="px-5 pb-5">
        <div className="grid grid-cols-3 gap-3 text-sm">
          {Object.entries(totals).map(([type, n]) => {
            const info = eventType(type);
            return <Count key={type} label={info.label} value={n} className={toneSoft[info.tone]} />;
          })}
          <Count label="Clip đã ghi" value={clips} className="bg-slate-50 text-slate-900" />
        </div>
        <p className="mt-3 text-xs text-slate-500">Đếm lại từ 0 mỗi lần khởi động cv-api. Số liệu theo ngày xem ở Lịch sử sự kiện.</p>
      </div>
    </Card>
  );
}
