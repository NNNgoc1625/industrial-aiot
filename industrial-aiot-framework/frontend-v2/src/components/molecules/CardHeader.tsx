import type { LucideIcon } from "lucide-react";

interface CardHeaderProps {
  title: string;
  subtitle?: React.ReactNode;
  icon?: LucideIcon;
  actions?: React.ReactNode;
}

export function CardHeader({ title, subtitle, icon: Icon, actions }: CardHeaderProps) {
  return (
    <header className="flex flex-wrap items-center gap-3 px-5 pt-4 pb-3">
      {Icon && <Icon className="h-4 w-4 text-slate-400" />}
      <div className="min-w-0 flex-1">
        <h2 className="text-[15px] font-semibold text-slate-900">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </header>
  );
}
