import { ChevronRight } from "lucide-react";
import { IconTile } from "@/components/atoms/IconTile";
import { cn } from "@/lib/cn";
import type { Alert } from "@/lib/api/types";
import { eventSummary, eventType } from "@/lib/domain/eventTypes";
import { formatAgo } from "@/lib/domain/format";
import { AlertStatusBadge } from "./AlertStatusBadge";

interface AlertListItemProps {
  alert: Alert;
  tankName: string;
  now: number;
  selected?: boolean;
  onSelect: (alert: Alert) => void;
}

/** One alert row: type icon, status, tank + summary, age and assignee. Used by the inbox, the overview and the bell. */
export function AlertListItem({ alert, tankName, now, selected, onSelect }: AlertListItemProps) {
  const info = eventType(alert.event_type);
  return (
    <li className={cn("border-l-2", selected ? "border-brand-600 bg-brand-50/60" : "border-transparent")}>
      <button type="button" onClick={() => onSelect(alert)} className="flex w-full gap-3 px-5 py-3 text-left outline-none hover:bg-slate-50 focus-visible:bg-slate-50">
        <IconTile icon={info.icon} tone={info.tone} size="sm" />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="text-sm font-medium text-slate-900">{info.label}</span>
            <AlertStatusBadge status={alert.status} />
          </span>
          <span className="mt-0.5 block truncate text-xs text-slate-500">
            {tankName} · {eventSummary(alert.event_type, alert.result)}
          </span>
          <span className="mt-0.5 block text-[11px] text-slate-400">
            {formatAgo(alert.last_occurred_at, now)}
            {alert.repeat_count > 0 && ` · lặp lại ${alert.repeat_count} lần`}
            {alert.assignee && ` · ${alert.assignee.display_name}`}
          </span>
        </span>
        <ChevronRight className="mt-2 h-4 w-4 shrink-0 text-slate-300" />
      </button>
    </li>
  );
}
