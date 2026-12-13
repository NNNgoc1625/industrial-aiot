import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { toneSoft, type Tone } from "@/lib/domain/tones";

export function IconTile({ icon: Icon, tone = "neutral", size = "md" }: { icon: LucideIcon; tone?: Tone; size?: "sm" | "md" }) {
  return (
    <span className={cn("grid shrink-0 place-items-center rounded-lg ring-1 ring-inset", toneSoft[tone], size === "sm" ? "h-8 w-8" : "h-10 w-10")}>
      <Icon className={size === "sm" ? "h-4 w-4" : "h-5 w-5"} />
    </span>
  );
}
