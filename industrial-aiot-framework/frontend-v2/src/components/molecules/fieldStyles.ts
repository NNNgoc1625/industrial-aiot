import { cn } from "@/lib/cn";

/** Shared look of every 38px control (input, select trigger, search) so they line up with buttons. */
export const controlStyles = (className?: string, multiline = false) =>
  cn(
    multiline ? "min-h-[38px] py-2" : "h-[38px]",
    "w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition-colors",
    "placeholder:text-slate-400 data-hovered:border-slate-400 hover:border-slate-400",
    "focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 data-focused:border-brand-500 data-focus-visible:ring-2 data-focus-visible:ring-brand-500/20",
    "data-invalid:border-red-400 disabled:bg-slate-50 data-disabled:bg-slate-50 data-disabled:text-slate-400",
    className,
  );

export const labelStyles = "mb-1.5 block text-xs font-medium text-slate-600";
