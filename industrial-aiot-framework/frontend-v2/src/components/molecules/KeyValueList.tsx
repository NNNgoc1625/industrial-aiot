import { cn } from "@/lib/cn";

/** Two-column list of labelled values (event result, camera info, profile). */
export function KeyValueList({ items, className }: { items: [React.ReactNode, React.ReactNode][]; className?: string }) {
  return (
    <dl className={cn("divide-y divide-slate-100 text-sm", className)}>
      {items.map(([key, value], index) => (
        <div key={index} className="flex items-start justify-between gap-4 py-2">
          <dt className="text-slate-500">{key}</dt>
          <dd className="min-w-0 text-right font-medium break-words text-slate-900">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
