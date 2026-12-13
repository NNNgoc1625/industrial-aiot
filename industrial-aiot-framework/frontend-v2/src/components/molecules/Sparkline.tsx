import { cn } from "@/lib/cn";

interface SparklineProps {
  values: number[];
  max?: number;
  threshold?: number;
  className?: string;
}

/** Tiny foam trend for tank cards: 0..max on a fixed-height SVG, dashed threshold line. */
export function Sparkline({ values, max = 100, threshold, className }: SparklineProps) {
  if (values.length < 2) return <div className={cn("grid h-10 place-items-center text-[11px] text-slate-400", className)}>Chưa đủ dữ liệu xu hướng</div>;
  const w = 200;
  const h = 40;
  const y = (v: number) => h - (Math.min(max, Math.max(0, v)) / max) * (h - 4) - 2;
  const step = w / (values.length - 1);
  const line = values.map((v, i) => `${i ? "L" : "M"}${(i * step).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className={cn("h-10 w-full", className)} aria-hidden>
      <path d={`${line} L${w},${h} L0,${h} Z`} className="fill-brand-500/10" />
      <path d={line} className="fill-none stroke-brand-600" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
      {threshold !== undefined && (
        <line x1={0} x2={w} y1={y(threshold)} y2={y(threshold)} className="stroke-amber-500" strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
      )}
    </svg>
  );
}
