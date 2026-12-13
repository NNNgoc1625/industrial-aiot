import { Ban, CircleCheck, Cpu, MessageSquare, RotateCcw, UserCheck, type LucideIcon } from "lucide-react";
import type { AlertAction } from "@/lib/api/types";
import { ACTION_TEXT } from "@/lib/domain/alertStatus";
import { formatDateTime } from "@/lib/domain/format";

const ICONS: Record<AlertAction["action"], LucideIcon> = {
  created: Cpu,
  ack: UserCheck,
  resolved: CircleCheck,
  false_alarm: Ban,
  reopen: RotateCcw,
  note: MessageSquare,
};

/** Who did what on an alert, oldest first. */
export function AlertTimeline({ actions }: { actions: AlertAction[] }) {
  return (
    <ol className="relative ml-3 space-y-4 border-l border-slate-200">
      {actions.map((step) => {
        const Icon = ICONS[step.action];
        return (
          <li key={step.id} className="ml-5">
            <span className="absolute -left-3 grid h-6 w-6 place-items-center rounded-full bg-white text-slate-500 ring-1 ring-slate-200">
              <Icon className="h-3.5 w-3.5" />
            </span>
            <div className="text-sm">
              <b className="font-medium text-slate-900">{step.user?.display_name ?? "Hệ thống"}</b> {ACTION_TEXT[step.action]}{" "}
              <span className="text-xs text-slate-400">· {formatDateTime(step.created_at)}</span>
            </div>
            {step.note && <div className="mt-1 rounded-lg bg-slate-50 px-3 py-2 text-sm whitespace-pre-line text-slate-600">{step.note}</div>}
          </li>
        );
      })}
    </ol>
  );
}
