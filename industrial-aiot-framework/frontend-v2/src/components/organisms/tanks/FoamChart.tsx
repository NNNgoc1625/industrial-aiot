import { formatClock } from "@/lib/domain/format";

interface FoamChartProps {
  points: [string, number][];
  threshold: number;
  spanS: number;
  bucketS: number;
}

const W = 760, H = 240, L = 36, R = 8, T = 10, B = 22;
const x0 = L, x1 = W - R;

/** Foam coverage over the last `spanS` seconds (0–100 %), threshold band, gaps where no data was stored. */
export function FoamChart({ points, threshold, spanS, bucketS }: FoamChartProps) {
  const end = Date.now();
  const start = end - spanS * 1000;
  const x = (t: number) => x0 + ((t - start) / (end - start)) * (x1 - x0);
  const y = (v: number) => T + (1 - Math.min(100, Math.max(0, v)) / 100) * (H - T - B);

  // Split the line where consecutive buckets are more than two buckets apart (camera offline, backend stopped).
  const segments: [number, number][][] = [];
  let prev = -Infinity;
  for (const [iso, value] of points) {
    const t = new Date(iso).getTime();
    if (t < start) continue;
    if (t - prev > bucketS * 2000 || !segments.length) segments.push([]);
    segments[segments.length - 1].push([t, value]);
    prev = t;
  }
  const path = (seg: [number, number][]) => seg.map(([t, v], i) => `${i ? "L" : "M"}${x(t).toFixed(1)},${y(v).toFixed(1)}`).join("");
  const last = segments.at(-1)?.at(-1);
  const ticks = [0, 1, 2, 3, 4].map((i) => start + (i / 4) * (end - start));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Biểu đồ độ phủ bọt">
      {[0, 25, 50, 75, 100].map((v) => (
        <g key={v}>
          <line x1={x0} x2={x1} y1={y(v)} y2={y(v)} className="stroke-slate-200" />
          <text x={x0 - 8} y={y(v) + 3} textAnchor="end" fontSize={10} className="fill-slate-400">{v}%</text>
        </g>
      ))}
      {ticks.map((t, i) => (
        <text key={i} x={x(t)} y={H - 4} textAnchor={i === 0 ? "start" : i === 4 ? "end" : "middle"} fontSize={10} className="fill-slate-400">{formatClock(t)}</text>
      ))}
      <rect x={x0} y={y(100)} width={x1 - x0} height={y(threshold) - y(100)} className="fill-amber-100" opacity={0.45} />
      <line x1={x0} x2={x1} y1={y(threshold)} y2={y(threshold)} className="stroke-amber-500" strokeDasharray="4 4" />
      <text x={x1 - 2} y={y(threshold) - 5} textAnchor="end" fontSize={10} className="fill-amber-600">Ngưỡng {threshold}%</text>
      {segments.map((seg, i) => (
        <g key={i}>
          {seg.length > 1 && <path d={`${path(seg)}L${x(seg.at(-1)![0])},${y(0)}L${x(seg[0][0])},${y(0)}Z`} className="fill-brand-500" opacity={0.1} />}
          <path d={path(seg)} fill="none" className="stroke-brand-600" strokeWidth={1.8} />
        </g>
      ))}
      {last && <circle cx={x(last[0])} cy={y(last[1])} r={4} className="fill-brand-600 stroke-white" strokeWidth={2} />}
      {!segments.length && (
        <text x={(x0 + x1) / 2} y={H / 2} textAnchor="middle" fontSize={12} className="fill-slate-400">Chưa có số liệu trong khoảng này</text>
      )}
    </svg>
  );
}
