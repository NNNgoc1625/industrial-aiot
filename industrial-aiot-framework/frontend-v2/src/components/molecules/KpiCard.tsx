import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/atoms/Card";
import { IconTile } from "@/components/atoms/IconTile";
import type { Tone } from "@/lib/domain/tones";

interface KpiCardProps {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon: LucideIcon;
  tone?: Tone;
}

export function KpiCard({ label, value, hint, icon, tone = "brand" }: KpiCardProps) {
  return (
    <Card className="flex items-start gap-4 p-5">
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">{value}</p>
        {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
      </div>
      <IconTile icon={icon} tone={tone} />
    </Card>
  );
}
