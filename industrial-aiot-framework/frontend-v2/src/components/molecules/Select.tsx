"use client";
import { Check, ChevronDown, type LucideIcon } from "lucide-react";
import { Button, ListBox, ListBoxItem, Popover, Select as AriaSelect, SelectValue, type Key } from "react-aria-components";
import { cn } from "@/lib/cn";
import { FieldHelp, FieldLabel } from "./FieldLabel";
import { controlStyles } from "./fieldStyles";

export interface SelectOption<K extends string = string> {
  id: K;
  label: string;
  hint?: string;
}

interface SelectProps<K extends string> {
  label?: string;
  ariaLabel?: string;
  hint?: string;
  icon?: LucideIcon;
  options: SelectOption<K>[];
  value: K;
  onChange: (value: K) => void;
  isDisabled?: boolean;
  className?: string;
}

/** Single-choice dropdown, 38px like the buttons, with an optional leading icon and a check on the chosen row. */
export function Select<K extends string>({ label, ariaLabel, hint, icon: Icon, options, value, onChange, isDisabled, className }: SelectProps<K>) {
  return (
    <AriaSelect
      aria-label={label ? undefined : ariaLabel ?? "Chọn"}
      value={value}
      onChange={(key: Key | null) => key !== null && onChange(String(key) as K)}
      isDisabled={isDisabled}
      className={cn("block min-w-0", className)}
    >
      <FieldLabel label={label} />
      <Button className={controlStyles("flex cursor-default items-center gap-2 text-left data-pressed:border-brand-500")}>
        {Icon && <Icon className="h-4 w-4 shrink-0 text-slate-400" />}
        <SelectValue className="flex-1 truncate">{({ selectedText, isPlaceholder }) => (isPlaceholder ? "Chọn…" : selectedText)}</SelectValue>
        <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
      </Button>
      <FieldHelp hint={hint} />
      <Popover className="min-w-(--trigger-width) rounded-xl border border-slate-200 bg-white p-1 shadow-lg outline-none data-entering:animate-in data-entering:fade-in">
        <ListBox items={options} className="max-h-72 overflow-auto outline-none">
          {(option) => (
            <ListBoxItem
              id={option.id}
              textValue={option.label}
              className="group flex cursor-default items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-slate-700 outline-none data-focused:bg-slate-100 data-selected:font-medium data-selected:text-brand-800"
            >
              <span className="flex-1">
                {option.label}
                {option.hint && <span className="block text-xs font-normal text-slate-500">{option.hint}</span>}
              </span>
              <Check className="invisible h-4 w-4 text-brand-700 group-data-selected:visible" />
            </ListBoxItem>
          )}
        </ListBox>
      </Popover>
    </AriaSelect>
  );
}
