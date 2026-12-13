"use client";
import { ColourValue, FoamValue, OverflowValue } from "@/components/molecules/ReadingValues";
import { formatAgo, formatNumber } from "@/lib/domain/format";
import { isOk, type TankView } from "@/lib/domain/tankView";
import { useNow } from "@/lib/hooks/useNow";

function Reading({ label, value, note, wide }: { label: string; value: React.ReactNode; note?: React.ReactNode; wide?: boolean }) {
  return (
    <div className={`rounded-xl border border-slate-200 bg-white p-4 ${wide ? "col-span-2" : ""}`}>
      <div className="text-xs text-slate-500">{label}</div>
      <div className="mt-1 text-lg font-semibold">{value}</div>
      {note && <div className="mt-1 truncate text-xs text-slate-500">{note}</div>}
    </div>
  );
}

/** Current analyzer values of one tank (detail page side column). */
export function TankReadings({ tank }: { tank: TankView }) {
  const now = useNow();
  const { foam, overflow, colour } = tank;
  return (
    <div className="grid grid-cols-2 gap-3">
      <Reading
        wide
        label="Bọt phủ mặt bể"
        value={<FoamValue m={foam} threshold={tank.settings.foam_threshold_pct} className="text-2xl" />}
        note={isOk(foam) ? `cách đo: ${foam?.method ?? "—"} · ngưỡng ${tank.settings.foam_threshold_pct}%` : undefined}
      />
      <Reading
        label="Tràn bể"
        value={<OverflowValue m={overflow} />}
        note={isOk(overflow) ? `${overflow?.zone_id ?? "—"} · ${formatNumber((overflow?.changed_ratio ?? 0) * 100, 0)}% thay đổi` : undefined}
      />
      <Reading label="Màu nước" value={<ColourValue m={colour} />} note={isOk(colour) ? colour?.hex : undefined} />
      <Reading label="Vật lạ đang theo dõi" value={tank.objects} note="trong vùng giám sát" />
      <Reading label="Cập nhật" value={formatAgo(tank.measuredAt, now)} note="phân tích khoảng 2 lần/giây" />
    </div>
  );
}
