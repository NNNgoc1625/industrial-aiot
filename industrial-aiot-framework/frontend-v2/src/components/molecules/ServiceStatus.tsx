import { Dot } from "@/components/atoms/Dot";
import { cn } from "@/lib/cn";

/** "● Hoạt động" / "● Lỗi" label. */
export function ServiceStatus({ ok, okText = "Hoạt động", failText = "Lỗi" }: { ok: boolean; okText?: string; failText?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium", ok ? "text-emerald-700" : "text-red-600")}>
      <Dot tone={ok ? "success" : "danger"} />
      {ok ? okText : failText}
    </span>
  );
}
