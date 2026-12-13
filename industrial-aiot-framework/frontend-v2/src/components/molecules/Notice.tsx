import { AlertTriangle, CheckCircle2, Info, XCircle, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

type NoticeTone = "info" | "success" | "warning" | "danger";

const styles: Record<NoticeTone, { box: string; icon: LucideIcon }> = {
  info: { box: "border-sky-200 bg-sky-50 text-sky-800", icon: Info },
  success: { box: "border-emerald-200 bg-emerald-50 text-emerald-800", icon: CheckCircle2 },
  warning: { box: "border-amber-200 bg-amber-50 text-amber-800", icon: AlertTriangle },
  danger: { box: "border-red-200 bg-red-50 text-red-700", icon: XCircle },
};

/** Inline message box for errors, results of an action, or explanations. */
export function Notice({ tone = "info", children, className }: { tone?: NoticeTone; children: React.ReactNode; className?: string }) {
  const { box, icon: Icon } = styles[tone];
  return (
    <div role={tone === "danger" ? "alert" : "status"} className={cn("flex items-start gap-2.5 rounded-lg border px-3 py-2.5 text-sm", box, className)}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
