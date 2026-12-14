import type { IndustrialEvent, KnownEventType } from "../../shared/api/types";

const LABELS: Record<KnownEventType, string> = {
  zone_intrusion: "Xâm nhập vùng",
  foreign_object: "Dị vật",
  overflow: "Tràn bể",
  source_offline: "Mất kết nối",
  source_recovered: "Đã kết nối lại",
  source_ended: "Nguồn đã kết thúc",
  water_colour_change: "Thay đổi màu nước",
};

function isKnownEventType(eventType: string): eventType is KnownEventType {
  return Object.prototype.hasOwnProperty.call(LABELS, eventType);
}

export function eventLabel(eventType: string): string {
  return isKnownEventType(eventType) ? LABELS[eventType] : eventType.replaceAll("_", " ");
}

export function eventTone(eventType: string): "danger" | "warning" | "success" | "neutral" {
  if (eventType === "zone_intrusion" || eventType === "foreign_object" || eventType === "overflow") return "danger";
  if (eventType === "water_colour_change") return "warning";
  if (eventType === "source_offline") return "warning";
  if (eventType === "source_recovered") return "success";
  return "neutral";
}

export function eventSummary(event: IndustrialEvent): string {
  const result = event.result;
  if (event.event_type === "zone_intrusion" || event.event_type === "foreign_object") {
    const zone = typeof result.zone_id === "string" ? result.zone_id : "—";
    const objectClass = typeof result.class === "string" ? result.class : "";
    const className = objectClass ? ` · ${objectClass === "foreign_object" ? "Dị vật" : objectClass}` : "";
    const confidence = typeof result.confidence === "number" ? `${Math.round(result.confidence * 100)}%` : "—";
    return `Vùng ${zone}${className} · Tin cậy ${confidence}`;
  }
  if (event.event_type === "overflow") {
    const zone = typeof result.zone_id === "string" ? result.zone_id : "—";
    const tankId = typeof result.tank_id === "string" ? result.tank_id : undefined;
    const changed = typeof result.changed_ratio === "number"
      && result.changed_ratio >= 0 && result.changed_ratio <= 1
      ? `${(result.changed_ratio * 100).toFixed(1)}%` : "—";
    return `${tankId ? `Bể ${tankId} · ` : ""}Vùng ${zone} · Thay đổi ${changed}`;
  }
  if (event.event_type === "water_colour_change") {
    const from = typeof result.from_vi === "string" ? result.from_vi : typeof result.from === "string" ? result.from : "—";
    const to = typeof result.to_vi === "string" ? result.to_vi : typeof result.to === "string" ? result.to : "—";
    const tank = typeof result.tank_id === "string" ? ` · Bể ${result.tank_id}` : "";
    return `${from} → ${to}${tank}`;
  }
  if (event.event_type === "foreign_object") {
    const name = typeof result.class === "string" ? result.class : "vật lạ";
    const confidence = typeof result.confidence === "number" ? `${Math.round(result.confidence * 100)}%` : "—";
    return `${name} trên vùng ${typeof result.zone_id === "string" ? result.zone_id : "—"} · Tin cậy ${confidence}`;
  }
  if (event.event_type === "overflow") {
    const zone = typeof result.zone_id === "string" ? result.zone_id : "—";
    const tankId = typeof result.tank_id === "string" ? result.tank_id : undefined;
    const changed = typeof result.changed_ratio === "number"
      && result.changed_ratio >= 0 && result.changed_ratio <= 1
      ? `${(result.changed_ratio * 100).toFixed(1)}%` : "—";
    return `${tankId ? `Bể ${tankId} · ` : ""}Vùng ${zone} · Thay đổi ${changed}`;
  }
  if (event.event_type === "water_colour_change") {
    const from = typeof result.from_vi === "string" ? result.from_vi : typeof result.from === "string" ? result.from : "—";
    const to = typeof result.to_vi === "string" ? result.to_vi : typeof result.to === "string" ? result.to : "—";
    const tank = typeof result.tank_id === "string" ? ` · Bể ${result.tank_id}` : "";
    return `${from} → ${to}${tank}`;
  }
  if (typeof result.last_error === "string") return result.last_error;
  return `Trạng thái ${typeof result.state === "string" ? result.state : "—"}`;
}

export function formatTime(value: string | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Thời gian không hợp lệ";
  return new Intl.DateTimeFormat("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(date);
}

export function formatDateTime(value: string | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Thời gian không hợp lệ";
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "medium",
  }).format(date);
}
