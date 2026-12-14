import { Swatch } from "@/components/atoms/Swatch";
import { cn } from "@/lib/cn";
import type { Measurement } from "@/lib/api/types";
import { formatNumber } from "@/lib/domain/format";
import { isOk, overflowSummary, pendingText } from "@/lib/domain/tankView";

const Pending = ({ m }: { m?: Measurement }) => <span className="text-sm font-medium text-slate-400">{pendingText(m)}</span>;

/** Foam coverage; amber when at or above the tank threshold. */
export function FoamValue({ m, threshold, className }: { m?: Measurement; threshold: number; className?: string }) {
  if (!isOk(m)) return <Pending m={m} />;
  const high = (m!.foam_coverage_pct ?? 0) >= threshold;
  return <span className={cn(high ? "text-amber-600" : "text-slate-900", className)}>{formatNumber(m!.foam_coverage_pct)}%</span>;
}

/** Overflow state over all check zones of a tank. */
export function OverflowValue({ zones, className }: { zones?: Measurement[]; className?: string }) {
  const m = overflowSummary(zones);
  if (!isOk(m)) return <Pending m={m} />;
  return <span className={cn(m!.active ? "text-red-600" : "text-emerald-700", className)}>{m!.active ? "Đang tràn" : "Không tràn"}</span>;
}

export function ColourValue({ m, className }: { m?: Measurement; className?: string }) {
  if (!isOk(m)) return <Pending m={m} />;
  return (
    <span className={cn("flex items-center gap-1.5 text-slate-900", className)}>
      <Swatch color={m!.hex} />
      {m!.colour_vi ?? m!.colour ?? "—"}
    </span>
  );
}
