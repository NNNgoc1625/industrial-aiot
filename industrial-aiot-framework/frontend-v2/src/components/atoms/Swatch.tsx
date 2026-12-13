import { cn } from "@/lib/cn";

export function Swatch({ color, className }: { color?: string; className?: string }) {
  return <span aria-hidden className={cn("inline-block h-3.5 w-3.5 shrink-0 rounded ring-1 ring-black/10", className)} style={{ background: color ?? "#cbd5e1" }} />;
}
