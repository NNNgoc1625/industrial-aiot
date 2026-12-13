"use client";
import { Filter, Waves } from "lucide-react";
import { Select } from "@/components/molecules/Select";
import { eventType } from "@/lib/domain/eventTypes";
import { useTankSettings } from "@/lib/hooks/useTanks";

export const ALL = "*";

/** Filter value for the API: "*" (everything) becomes undefined. */
export const filterValue = (value: string) => (value === ALL ? undefined : value);

/** "Bể" and "Loại" dropdowns shared by the alert inbox and the event history. */
export function TankSelect({ value, onChange, label }: { value: string; onChange: (v: string) => void; label?: string }) {
  const tanks = useTankSettings().data ?? [];
  return (
    <Select
      label={label}
      ariaLabel="Bể"
      icon={Waves}
      className="w-52"
      options={[{ id: ALL, label: "Tất cả bể" }, ...tanks.map((t) => ({ id: t.source_id, label: t.name || t.source_id }))]}
      value={value}
      onChange={onChange}
    />
  );
}

export function TypeSelect({ value, onChange, types, label }: { value: string; onChange: (v: string) => void; types: string[]; label?: string }) {
  return (
    <Select
      label={label}
      ariaLabel="Loại sự kiện"
      icon={Filter}
      className="w-56"
      options={[{ id: ALL, label: "Tất cả loại" }, ...types.map((t) => ({ id: t, label: eventType(t).label }))]}
      value={value}
      onChange={onChange}
    />
  );
}
