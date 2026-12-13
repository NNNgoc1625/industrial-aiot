import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/atoms/Card";
import { IconTile } from "@/components/atoms/IconTile";
import { ServiceStatus } from "@/components/molecules/ServiceStatus";

export function ServiceCard({ name, icon, ok, detail }: { name: string; icon: LucideIcon; ok?: boolean; detail: React.ReactNode }) {
  return (
    <Card className="flex items-center gap-4 p-4">
      <IconTile icon={icon} tone={ok === undefined ? "neutral" : ok ? "success" : "danger"} />
      <div className="min-w-0">
        <div className="font-medium text-slate-900">{name}</div>
        <div className="truncate text-xs text-slate-500">{detail}</div>
      </div>
      <div className="ml-auto">{ok === undefined ? <span className="text-xs text-slate-400">Đang kiểm tra…</span> : <ServiceStatus ok={ok} />}</div>
    </Card>
  );
}
