import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { toneSoft, toneSolid, type Tone } from "@/lib/domain/tones";

interface BadgeProps {
  tone?: Tone;
  solid?: boolean;
  icon?: LucideIcon;
  pulse?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function Badge({ tone = "neutral", solid, icon: Icon, pulse, className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium",
        solid ? cn("rounded-full px-2 py-0.5 font-semibold", toneSolid[tone]) : cn("rounded-md px-2 py-0.5 ring-1 ring-inset", toneSoft[tone]),
        className,
      )}
    >
      {pulse && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />}
      {Icon && <Icon className="h-3.5 w-3.5" />}
      {children}
    </span>
  );
}
