"use client";
import { ToggleButton, ToggleButtonGroup, type Key } from "react-aria-components";
import { cn } from "@/lib/cn";

interface SegmentedProps<K extends string> {
  options: { id: K; label: string }[];
  value: K;
  onChange: (value: K) => void;
  ariaLabel: string;
  className?: string;
}

/** Exclusive 38px toggle group (chart range, area filter). */
export function Segmented<K extends string>({ options, value, onChange, ariaLabel, className }: SegmentedProps<K>) {
  return (
    <ToggleButtonGroup
      aria-label={ariaLabel}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[value]}
      onSelectionChange={(keys: Set<Key>) => {
        const [first] = keys;
        if (first !== undefined) onChange(String(first) as K);
      }}
      className={cn("inline-flex h-[38px] items-center rounded-lg border border-slate-300 bg-white p-[3px] text-sm", className)}
    >
      {options.map((option) => (
        <ToggleButton
          key={option.id}
          id={option.id}
          className="h-full rounded-md px-3 text-slate-600 outline-none data-focus-visible:ring-2 data-focus-visible:ring-brand-500 data-hovered:not-data-selected:bg-slate-100 data-selected:bg-slate-900 data-selected:font-medium data-selected:text-white"
        >
          {option.label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
