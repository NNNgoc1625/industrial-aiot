"use client";
import { ColourValue, FoamValue, OverflowValue } from "@/components/molecules/ReadingValues";
import { TankStateBadge } from "@/components/molecules/TankStateBadge";
import { formatAgo, formatNumber } from "@/lib/domain/format";
import { hasSeveralTanks, isOk, overflowSummary, type TankUnit, type TankView } from "@/lib/domain/tankView";
import { useNow } from "@/lib/hooks/useNow";

function Reading({ label, value, note, error, wide }: { label: string; value: React.ReactNode; note?: React.ReactNode; error?: string; wide?: boolean }) {
  return (
    <div className={`rounded-xl border border-slate-200 bg-white p-4 ${wide ? "col-span-2" : ""}`}>
      <div className="text-xs text-slate-500">{label}</div>
      <div className="mt-1 text-lg font-semibold">{value}</div>
      {error ? <div className="mt-1 text-xs break-words text-red-600">{error}</div> : note && <div className="mt-1 truncate text-xs text-slate-500">{note}</div>}
    </div>
  );
}

function UnitReadings({ unit, threshold }: { unit: TankUnit; threshold: number }) {
  const { foam, colour } = unit;
  const overflow = overflowSummary(unit.overflow);
  const zones = unit.overflow?.length ?? 0;
  return (
    <>
      <Reading
        wide
        label="Bọt phủ mặt bể"
        value={<FoamValue m={foam} threshold={threshold} className="text-2xl" />}
        note={isOk(foam) ? `cách đo: ${foam?.method ?? "—"} · ngưỡng ${threshold}%` : undefined}
        error={foam?.error}
      />
      <Reading
        label={zones > 1 ? `Tràn bể · ${zones} vùng` : "Tràn bể"}
        value={<OverflowValue zones={unit.overflow} />}
        note={isOk(overflow) ? `${overflow?.zone_id ?? "—"} · ${formatNumber((overflow?.changed_ratio ?? 0) * 100, 0)}% thay đổi` : undefined}
        error={overflow?.error}
      />
      <Reading label="Màu nước" value={<ColourValue m={colour} />} note={isOk(colour) ? colour?.hex : undefined} error={colour?.error} />
    </>
  );
}

/** Current analyzer values of one camera, grouped by tank when it watches several (detail page side column). */
export function TankReadings({ tank }: { tank: TankView }) {
  const now = useNow();
  const threshold = tank.settings.foam_threshold_pct;
  return (
    <div className="grid grid-cols-2 gap-3">
      {tank.units.map((unit) => (
        <section key={unit.tankId ?? ""} aria-label={unit.name} className="col-span-2 grid grid-cols-2 gap-3">
          {hasSeveralTanks(tank) && (
            <div className="col-span-2 flex items-center gap-2 pt-1">
              <h3 className="min-w-0 truncate font-semibold text-slate-900">{unit.name}</h3>
              <span className="ml-auto"><TankStateBadge state={unit.state} /></span>
            </div>
          )}
          <UnitReadings unit={unit} threshold={threshold} />
        </section>
      ))}
      <Reading
        label="Vật lạ đang theo dõi"
        value={tank.objects ?? "—"}
        note={tank.detection?.status === "waiting" ? "đang chờ kết quả nhận diện" : "trong vùng giám sát"}
        error={tank.detection?.status === "error" ? `Lỗi nhận diện: ${tank.detection.error ?? "không rõ nguyên nhân"}` : undefined}
      />
      <Reading label="Cập nhật" value={formatAgo(tank.measuredAt, now)} note="phân tích khoảng 2 lần/giây" />
    </div>
  );
}
