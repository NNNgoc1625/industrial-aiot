import type { SelectOption } from "@/components/molecules/Select";

export type TimePreset = "today" | "24h" | "7d" | "30d" | "all";

export const TIME_PRESETS: SelectOption<TimePreset>[] = [
  { id: "today", label: "Hôm nay" },
  { id: "24h", label: "24 giờ qua" },
  { id: "7d", label: "7 ngày qua" },
  { id: "30d", label: "30 ngày qua" },
  { id: "all", label: "Tất cả" },
];

/** ISO start time of a preset, or undefined for "all". */
export function presetFrom(preset: TimePreset): string | undefined {
  const now = new Date();
  const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600_000).toISOString();
  switch (preset) {
    case "today":
      now.setHours(0, 0, 0, 0);
      return now.toISOString();
    case "24h":
      return hoursAgo(24);
    case "7d":
      return hoursAgo(24 * 7);
    case "30d":
      return hoursAgo(24 * 30);
    default:
      return undefined;
  }
}
