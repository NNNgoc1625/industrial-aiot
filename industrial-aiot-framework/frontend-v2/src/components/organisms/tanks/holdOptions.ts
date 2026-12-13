import type { SelectOption } from "@/components/molecules/Select";

export const HOLD_OPTIONS: SelectOption[] = [
  { id: "0", label: "Ngay lập tức" },
  { id: "10", label: "10 giây" },
  { id: "30", label: "30 giây" },
  { id: "60", label: "1 phút" },
  { id: "120", label: "2 phút" },
  { id: "300", label: "5 phút" },
  { id: "600", label: "10 phút" },
];

export const holdLabel = (seconds: number) =>
  HOLD_OPTIONS.find((o) => o.id === String(seconds))?.label ?? `${seconds} giây`;
