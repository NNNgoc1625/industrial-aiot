import { Swatch } from "@/components/atoms/Swatch";
import { cn } from "@/lib/cn";
import { eventFieldRows } from "@/lib/domain/eventFields";

const show = (value: unknown): React.ReactNode => {
  if (value === null || value === undefined) return "—";
  if (typeof value === "number") return Number.isInteger(value) ? value : value.toLocaleString("vi-VN", { maximumFractionDigits: 3 });
  if (typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value)) return <span className="inline-flex items-center gap-1.5"><Swatch color={value} />{value}</span>;
  if (typeof value === "object") return <span className="font-mono text-xs">{JSON.stringify(value)}</span>;
  return String(value);
};

/** Analyzer result of an event with Vietnamese field names. */
export function ResultList({ type, result }: { type: string; result: Record<string, unknown> }) {
  const rows = eventFieldRows(type, result);
  if (!rows.length) return <p className="text-sm text-slate-500">Không có dữ liệu.</p>;
  return (
    <dl className="divide-y divide-slate-100 rounded-lg border border-slate-200 text-sm">
      {rows.map(({ key, label, known, value }) => (
        <div key={key} className="flex gap-3 px-3 py-2">
          <dt className={cn("self-center text-xs text-slate-500", !known && "font-mono")}>{label}</dt>
          <dd className="ml-auto text-right font-medium break-words">{show(value)}</dd>
        </div>
      ))}
    </dl>
  );
}
