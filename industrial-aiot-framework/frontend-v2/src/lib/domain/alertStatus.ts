import type { AlertAction, AlertStatus } from "../api/types";
import type { Tone } from "./tones";

export const ALERT_STATUS: Record<AlertStatus, { label: string; tone: Tone }> = {
  new: { label: "Mới", tone: "danger" },
  ack: { label: "Đang xử lý", tone: "warning" },
  resolved: { label: "Đã xử lý", tone: "success" },
  false_alarm: { label: "Báo nhầm", tone: "neutral" },
};

export const ACTION_TEXT: Record<AlertAction["action"], string> = {
  created: "phát hiện sự kiện",
  ack: "xác nhận và nhận xử lý",
  resolved: "đánh dấu đã xử lý",
  false_alarm: "đánh dấu báo nhầm",
  reopen: "mở lại cảnh báo",
  note: "thêm ghi chú",
};
