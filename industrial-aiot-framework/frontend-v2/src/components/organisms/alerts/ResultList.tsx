import { Swatch } from "@/components/atoms/Swatch";

const show = (value: unknown): React.ReactNode => {
  if (value === null || value === undefined) return "—";
  if (typeof value === "number") return Number.isInteger(value) ? value : value.toLocaleString("vi-VN", { maximumFractionDigits: 3 });
  if (typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value)) return <span className="inline-flex items-center gap-1.5"><Swatch color={value} />{value}</span>;
  if (typeof value === "object") return <span className="font-mono text-xs">{JSON.stringify(value)}</span>;
  return String(value);
};

/** Raw analyzer result of an event (keys as the CV service sends them). */
export function ResultList({ result }: { result: Record<string, unknown> }) {
  const entries = Object.entries(result);
  if (!entries.length) return <p className="text-sm text-slate-500">Không có dữ liệu.</p>;
  return (
    <dl className="divide-y divide-slate-100 rounded-lg border border-slate-200 text-sm">
      {entries.map(([key, value]) => (
        <div key={key} className="flex gap-3 px-3 py-2">
          <dt className="self-center font-mono text-xs text-slate-500">{key}</dt>
          <dd className="ml-auto text-right font-medium break-all">{show(value)}</dd>
        </div>
      ))}
    </dl>
  );
}
