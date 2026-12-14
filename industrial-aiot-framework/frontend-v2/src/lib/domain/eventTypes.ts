import {
  Cloud, Droplets, PackageSearch, Palette, ShieldAlert, Video, VideoOff, CircleHelp, type LucideIcon,
} from "lucide-react";
import type { Tone } from "./tones";

interface EventTypeInfo {
  label: string;
  icon: LucideIcon;
  tone: Tone;
}

export const EVENT_TYPES: Record<string, EventTypeInfo> = {
  overflow: { label: "Tràn bể", icon: Droplets, tone: "danger" },
  foreign_object: { label: "Vật lạ trên mặt bể", icon: PackageSearch, tone: "orange" },
  foam_high: { label: "Bọt vượt ngưỡng", icon: Cloud, tone: "warning" },
  water_colour_change: { label: "Đổi màu nước", icon: Palette, tone: "violet" },
  source_offline: { label: "Mất kết nối camera", icon: VideoOff, tone: "neutral" },
  source_recovered: { label: "Đã kết nối lại", icon: Video, tone: "success" },
  source_ended: { label: "Nguồn đã kết thúc", icon: VideoOff, tone: "neutral" },
  zone_intrusion: { label: "Xâm nhập vùng", icon: ShieldAlert, tone: "danger" },
};

/** Types that become alerts in the backend. */
export const ALERT_TYPES = ["overflow", "foreign_object", "foam_high", "water_colour_change", "source_offline", "zone_intrusion"];

export function eventType(type: string): EventTypeInfo {
  return EVENT_TYPES[type] ?? { label: type.replaceAll("_", " "), icon: CircleHelp, tone: "neutral" };
}

const pct = (value: unknown) => (typeof value === "number" ? `${Math.round(value * 100)}%` : "—");
const text = (value: unknown, fallback = "—") => (value === undefined || value === null ? fallback : String(value));

/** One-line Vietnamese summary of an event `result`. */
export function eventSummary(type: string, result: Record<string, unknown>): string {
  switch (type) {
    case "overflow":
      return `Vùng ${text(result.zone_id)} · ${pct(result.changed_ratio)} vùng kiểm tra thay đổi`;
    case "foreign_object":
    case "zone_intrusion":
      return `${text(result.class, "vật thể")} · tin cậy ${pct(result.confidence)} · ở lại ${text(result.dwell_s)} s`;
    case "foam_high":
      return `Bọt ${text(result.foam_coverage_pct)}% ≥ ngưỡng ${text(result.threshold_pct)}% trong ${text(result.hold_s)} s`;
    case "water_colour_change":
      return `${text(result.from_vi)} → ${text(result.to_vi)}`;
    case "source_offline":
      return `Không nhận khung hình ${text(result.last_frame_age_s)} s · ${text(result.state)}`;
    case "source_recovered":
      return `Camera hoạt động lại · đã kết nối lại ${text(result.reconnects, "0")} lần`;
    default:
      return typeof result.last_error === "string" ? result.last_error : "";
  }
}

/** The tank an event belongs to, when its camera watches several. */
export const eventTankId = (result: Record<string, unknown>) =>
  typeof result.tank_id === "string" ? result.tank_id : undefined;

export const hasEvidence = (type: string) => !type.startsWith("source_");
