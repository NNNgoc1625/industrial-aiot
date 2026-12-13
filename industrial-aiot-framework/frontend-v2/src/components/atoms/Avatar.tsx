import { cn } from "@/lib/cn";
import { initials } from "@/lib/domain/format";

const looks = { soft: "bg-brand-100 text-brand-800", solid: "bg-brand-700 text-white", muted: "bg-slate-100 text-slate-400" };
const sizes = { sm: "h-8 w-8 text-xs", md: "h-9 w-9 text-sm", lg: "h-14 w-14 text-lg" };

export function Avatar({ name, look = "soft", size = "sm" }: { name: string; look?: keyof typeof looks; size?: keyof typeof sizes }) {
  return <span className={cn("grid shrink-0 place-items-center rounded-full font-semibold", looks[look], sizes[size])}>{initials(name)}</span>;
}
