import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "dark" | "ghost" | "danger" | "success";
export type ButtonSize = "md" | "sm" | "icon";

const variants: Record<ButtonVariant, string> = {
  primary: "border-brand-700 bg-brand-700 text-white data-hovered:bg-brand-800 hover:bg-brand-800",
  secondary: "border-slate-300 bg-white text-slate-700 data-hovered:bg-slate-50 hover:bg-slate-50",
  dark: "border-slate-900 bg-slate-900 text-white data-hovered:bg-slate-800 hover:bg-slate-800",
  ghost: "border-transparent text-slate-600 data-hovered:bg-slate-100 hover:bg-slate-100",
  danger: "border-red-200 bg-white text-red-600 data-hovered:bg-red-50 hover:bg-red-50",
  success: "border-emerald-600 bg-emerald-600 text-white data-hovered:bg-emerald-700 hover:bg-emerald-700",
};

const sizes: Record<ButtonSize, string> = {
  md: "h-[38px] px-3.5 text-sm gap-2",
  sm: "h-8 px-2.5 text-xs gap-1.5",
  icon: "h-9 w-9 justify-center",
};

/** Shared by <Button>, <LinkButton> and anything that must look like a button (38px like inputs). */
export function buttonStyles(variant: ButtonVariant = "secondary", size: ButtonSize = "md", className?: string) {
  return cn(
    "inline-flex shrink-0 items-center rounded-lg border font-medium whitespace-nowrap transition-colors outline-none",
    "focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1 data-focus-visible:ring-2 data-focus-visible:ring-brand-500",
    "disabled:cursor-not-allowed disabled:opacity-50 data-disabled:cursor-not-allowed data-disabled:opacity-50",
    variants[variant],
    sizes[size],
    className,
  );
}
