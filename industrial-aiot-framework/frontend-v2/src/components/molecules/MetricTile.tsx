import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

interface MetricTileProps {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon?: LucideIcon;
  alert?: boolean;
  className?: string;
}

/** Small labelled value used inside tank cards, tank detail and system cards. */
export function MetricTile({ label, value, hint, icon: Icon, alert, className }: MetricTileProps) {
  return (
    <div className={cn("rounded-lg border px-3 py-2.5", alert ? "border-red-200 bg-red-50" : "border-slate-200 bg-slate-50/60", className)}>
      <p className="flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-slate-500 uppercase">
        {Icon && <Icon className="h-3.5 w-3.5" />}
        {label}
      </p>
      <div className={cn("mt-1 text-sm font-semibold tabular-nums", alert ? "text-red-700" : "text-slate-900")}>{value}</div>
      {hint && <p className="mt-0.5 truncate text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
