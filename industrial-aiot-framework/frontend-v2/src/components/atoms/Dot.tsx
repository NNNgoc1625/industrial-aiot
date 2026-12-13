import { cn } from "@/lib/cn";
import { toneDot, type Tone } from "@/lib/domain/tones";

export function Dot({ tone = "neutral", pulse, className }: { tone?: Tone; pulse?: boolean; className?: string }) {
  return <span aria-hidden className={cn("inline-block h-2 w-2 shrink-0 rounded-full", toneDot[tone], pulse && "animate-pulse", className)} />;
}
