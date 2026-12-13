"use client";
import { Check } from "lucide-react";
import { Checkbox as AriaCheckbox, type CheckboxProps } from "react-aria-components";
import { cn } from "@/lib/cn";

export function Checkbox({ children, className, ...props }: Omit<CheckboxProps, "children" | "className"> & { children: React.ReactNode; className?: string }) {
  return (
    <AriaCheckbox {...props} className={cn("group flex cursor-default items-start gap-2.5 text-sm text-slate-700 data-disabled:opacity-50", className)}>
      <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded border border-slate-300 bg-white group-data-focus-visible:ring-2 group-data-focus-visible:ring-brand-500/40 group-data-selected:border-brand-700 group-data-selected:bg-brand-700">
        <Check className="hidden h-3 w-3 text-white group-data-selected:block" strokeWidth={3} />
      </span>
      <span>{children}</span>
    </AriaCheckbox>
  );
}
