import { Waves } from "lucide-react";
import { cn } from "@/lib/cn";

export function Brand({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-500/20 text-brand-500"><Waves className="h-5 w-5" /></span>
      <div>
        <div className="leading-none font-semibold tracking-wide text-white">AquaGuard</div>
        <div className="mt-1 text-[11px] text-slate-500">Giám sát bể xử lý nước thải</div>
      </div>
    </div>
  );
}
