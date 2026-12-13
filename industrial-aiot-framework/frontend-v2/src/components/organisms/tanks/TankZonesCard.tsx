"use client";
import { Card } from "@/components/atoms/Card";
import { CardHeader } from "@/components/molecules/CardHeader";
import { formatNumber } from "@/lib/domain/format";
import { eventType } from "@/lib/domain/eventTypes";
import { isOk, type TankView } from "@/lib/domain/tankView";
import { useZones } from "@/lib/hooks/useCv";

function ZoneItem({ colour, name, kind, detail }: { colour: string; name: string; kind: string; detail: string }) {
  return (
    <li className="rounded-lg border border-slate-200 p-3">
      <div className="flex items-center gap-2">
        <span className={`h-2.5 w-2.5 rounded-sm ${colour}`} />
        <b className="font-medium">{name}</b>
        <span className="ml-auto text-xs text-slate-500">{kind}</span>
      </div>
      <div className="mt-1 text-xs text-slate-500">{detail}</div>
    </li>
  );
}

/** Object zones from /zones plus the overflow check zone reported by the analyzer. */
export function TankZonesCard({ tank }: { tank: TankView }) {
  const zones = useZones().data?.find((s) => s.source_id === tank.sourceId)?.zones ?? [];
  const overflow = tank.overflow;
  return (
    <Card>
      <CardHeader title="Vùng đã cấu hình" />
      <ul className="space-y-2 px-5 pb-4 text-sm">
        {zones.map((zone) => (
          <ZoneItem
            key={zone.zone_id}
            colour="bg-orange-500"
            name={zone.zone_id}
            kind={eventType(zone.event_type).label.toLowerCase()}
            detail={`Ở lại ≥ ${zone.min_dwell_s} s · mất dấu sau ${zone.lost_timeout_s} s · lớp: ${zone.classes?.join(", ") ?? "tất cả"}`}
          />
        ))}
        {overflow?.zone_id && (
          <ZoneItem
            colour="bg-red-500"
            name={overflow.zone_id}
            kind="vùng kiểm tra tràn"
            detail={isOk(overflow) ? `Hiện ${formatNumber((overflow.changed_ratio ?? 0) * 100, 0)}% vùng thay đổi` : "Đang học vùng trống"}
          />
        )}
        {!zones.length && !overflow?.zone_id && <li className="text-slate-500">Chưa có vùng nào.</li>}
      </ul>
      <p className="px-5 pb-4 text-xs text-slate-400">Sửa vùng trong file cấu hình CV rồi khởi động lại cv-api.</p>
    </Card>
  );
}
