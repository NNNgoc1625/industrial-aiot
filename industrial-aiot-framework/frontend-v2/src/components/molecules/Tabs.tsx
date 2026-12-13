"use client";
import { Tab, TabList, Tabs as AriaTabs, type Key } from "react-aria-components";
import { cn } from "@/lib/cn";

interface TabsProps<K extends string> {
  tabs: { id: K; label: string; count?: number }[];
  value: K;
  onChange: (value: K) => void;
  ariaLabel: string;
  className?: string;
}

/** Pill tab bar with counters (alert inbox); the panels are rendered by the caller. */
export function Tabs<K extends string>({ tabs, value, onChange, ariaLabel, className }: TabsProps<K>) {
  return (
    <AriaTabs selectedKey={value} onSelectionChange={(key: Key) => onChange(String(key) as K)} className={className}>
      <TabList aria-label={ariaLabel} className="inline-flex rounded-lg bg-slate-200/70 p-1">
        {tabs.map((tab) => (
          <Tab
            key={tab.id}
            id={tab.id}
            className={cn(
              "flex cursor-default items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-slate-600 outline-none",
              "data-hovered:text-slate-900 data-focus-visible:ring-2 data-focus-visible:ring-brand-500 data-selected:bg-white data-selected:font-medium data-selected:text-slate-900 data-selected:shadow-sm",
            )}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span className="text-xs font-normal text-slate-400">{tab.count}</span>
            )}
          </Tab>
        ))}
      </TabList>
    </AriaTabs>
  );
}
