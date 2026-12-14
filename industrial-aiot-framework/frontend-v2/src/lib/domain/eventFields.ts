import { formatNumber } from "./format";

interface EventField {
  label: string;
  format?: (value: unknown) => string;
}

const number = (unit = "", digits = 1) => (value: unknown) =>
  typeof value === "number" ? `${formatNumber(value, Number.isInteger(value) ? 0 : digits)}${unit}` : "—";
const ratio = (value: unknown) => (typeof value === "number" ? `${formatNumber(value * 100)}%` : "—");
const oneOf = (labels: Record<string, string>) => (value: unknown) => labels[String(value)] ?? String(value ?? "—");
const box = (value: unknown) =>
  Array.isArray(value) ? `${value.map((v) => (typeof v === "number" ? Math.round(v) : "—")).join(", ")} px` : "—";

/** Vietnamese name and format of the `result` fields sent by the CV service and the backend. */
const EVENT_FIELDS: Record<string, EventField> = {
  tank_id: { label: "Mã bể" },
  zone_id: { label: "Vùng giám sát" },
  // overflow
  changed_ratio: { label: "Vùng thay đổi", format: ratio },
  on_ratio: { label: "Ngưỡng cảnh báo", format: ratio },
  // foreign_object, zone_intrusion
  track_id: { label: "Mã đối tượng", format: (v) => `#${v ?? "—"}` },
  class: { label: "Loại đối tượng", format: oneOf({ foreign_object: "Vật lạ", person: "Người" }) },
  confidence: { label: "Độ tin cậy", format: ratio },
  dwell_s: { label: "Thời gian trong vùng", format: number(" giây") },
  bbox: { label: "Khung đối tượng (x1, y1, x2, y2)", format: box },
  // water_colour_change
  from_vi: { label: "Màu trước đó" },
  to_vi: { label: "Màu hiện tại" },
  hex: { label: "Mã màu" },
  balanced: { label: "Đã cân bằng màu", format: oneOf({ true: "Có", false: "Không" }) },
  // foam_high
  foam_coverage_pct: { label: "Độ phủ bọt", format: number("%") },
  threshold_pct: { label: "Ngưỡng cảnh báo", format: number("%") },
  hold_s: { label: "Kéo dài ít nhất", format: number(" giây") },
  // source_*
  state: {
    label: "Trạng thái nguồn",
    format: oneOf({ connecting: "Đang kết nối", running: "Đang chạy", reconnecting: "Đang kết nối lại", ended: "Đã kết thúc", stopped: "Đã dừng" }),
  },
  last_frame_age_s: { label: "Khung hình cuối cách đây", format: number(" giây") },
  reconnects: { label: "Số lần kết nối lại", format: number() },
  last_error: { label: "Lỗi gần nhất" },
};

export interface EventFieldRow {
  key: string;
  label: string;
  /** False: a field this UI does not know, shown under its raw name so nothing is lost. */
  known: boolean;
  value: unknown;
}

/** Rows of an event `result`; colour codes already shown in Vietnamese and raw Lab values are left out. */
export function eventFieldRows(type: string, result: Record<string, unknown>): EventFieldRow[] {
  return Object.entries(result)
    .filter(([key]) => !(key === "lab" || (key === "from" && "from_vi" in result) || (key === "to" && "to_vi" in result)))
    .map(([key, value]) => {
      const field = Object.hasOwn(EVENT_FIELDS, key) ? EVENT_FIELDS[key] : undefined;
      if (!field) return { key, label: key, known: false, value };
      const label = key === "zone_id" && type === "overflow" ? "Vùng tràn" : field.label;
      return { key, label, known: true, value: field.format && value != null ? field.format(value) : value };
    });
}
