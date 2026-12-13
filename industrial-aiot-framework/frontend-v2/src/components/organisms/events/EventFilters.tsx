"use client";
import { Calendar, FileJson, FileSpreadsheet, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/atoms/Button";
import { FilterBar } from "@/components/molecules/FilterBar";
import { Select } from "@/components/molecules/Select";
import { exportUrl } from "@/lib/api/urls";
import { buttonStyles } from "@/components/atoms/buttonStyles";
import { EVENT_TYPES } from "@/lib/domain/eventTypes";
import { ALL, filterValue, TankSelect, TypeSelect } from "../TankFilterSelects";
import { presetFrom, TIME_PRESETS, type TimePreset } from "./timePresets";

export interface EventFilterValues {
  source: string;
  type: string;
  preset: TimePreset;
}

export const DEFAULT_EVENT_FILTERS: EventFilterValues = { source: ALL, type: ALL, preset: "today" };

/** Draft filters applied with "Lọc"; export links use the applied filters. */
export function EventFilters({ applied, onApply }: { applied: EventFilterValues; onApply: (values: EventFilterValues) => void }) {
  const [draft, setDraft] = useState(applied);
  const set = (patch: Partial<EventFilterValues>) => setDraft((d) => ({ ...d, ...patch }));
  const exportParams = { source_id: filterValue(applied.source), event_type: filterValue(applied.type), from: presetFrom(applied.preset) };
  const link = buttonStyles("secondary");
  return (
    <FilterBar>
      <TankSelect label="Bể" value={draft.source} onChange={(source) => set({ source })} />
      <TypeSelect label="Loại sự kiện" types={Object.keys(EVENT_TYPES)} value={draft.type} onChange={(type) => set({ type })} />
      <Select label="Khoảng thời gian" icon={Calendar} className="w-44" options={TIME_PRESETS} value={draft.preset} onChange={(preset) => set({ preset })} />
      <Button variant="dark" onPress={() => onApply(draft)}><Search className="h-4 w-4" />Lọc</Button>
      <Button variant="ghost" onPress={() => { setDraft(DEFAULT_EVENT_FILTERS); onApply(DEFAULT_EVENT_FILTERS); }}>Xóa lọc</Button>
      <div className="ml-auto flex gap-2">
        <a className={link} href={exportUrl(exportParams, "csv")} download><FileSpreadsheet className="h-4 w-4" />CSV</a>
        <a className={link} href={exportUrl(exportParams, "json")} download><FileJson className="h-4 w-4" />JSON</a>
      </div>
    </FilterBar>
  );
}
