"use client";
import { Group, Input, NumberField as AriaNumberField, type NumberFieldProps as AriaNumberFieldProps } from "react-aria-components";
import { cn } from "@/lib/cn";
import { FieldHelp, FieldLabel } from "./FieldLabel";
import { controlStyles } from "./fieldStyles";

interface NumberFieldProps extends Omit<AriaNumberFieldProps, "className"> {
  label?: string;
  hint?: string;
  unit?: string;
  className?: string;
}

export function NumberField({ label, hint, unit, className, ...props }: NumberFieldProps) {
  return (
    <AriaNumberField {...props} className={cn("block", className)}>
      <FieldLabel label={label} />
      <Group className="relative">
        <Input className={controlStyles(unit ? "pr-12" : undefined)} />
        {unit && <span className="pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-sm text-slate-400">{unit}</span>}
      </Group>
      <FieldHelp hint={hint} />
    </AriaNumberField>
  );
}
