const timeFmt = new Intl.DateTimeFormat("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
const dateFmt = new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
const dateTimeFmt = new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short" });
const shortTimeFmt = new Intl.DateTimeFormat("vi-VN", { hour: "2-digit", minute: "2-digit" });

const valid = (value?: string | number | null) => value !== undefined && value !== null && !Number.isNaN(new Date(value).getTime());

export const formatTime = (value?: string | null) => (valid(value) ? timeFmt.format(new Date(value!)) : "—");
export const formatDate = (value?: string | null) => (valid(value) ? dateFmt.format(new Date(value!)) : "—");
export const formatDateTime = (value?: string | null) => (valid(value) ? dateTimeFmt.format(new Date(value!)) : "—");
export const formatClock = (value: number | Date) => shortTimeFmt.format(value);

/** Number with a Vietnamese decimal comma; "—" for unknown. */
export function formatNumber(value: number | null | undefined, digits = 1): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return value.toLocaleString("vi-VN", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function formatAgo(value: string | number | null | undefined, now = Date.now()): string {
  if (!valid(value)) return "—";
  const seconds = Math.max(0, Math.round((now - new Date(value!).getTime()) / 1000));
  if (seconds < 60) return `${seconds} giây trước`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)} phút trước`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} giờ trước`;
  return `${Math.floor(seconds / 86400)} ngày trước`;
}

export function formatDuration(seconds: number | null | undefined): string {
  if (!seconds && seconds !== 0) return "—";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h ? `${h} giờ ${m} phút` : `${m} phút`;
}

export function initials(name: string): string {
  return name.trim().split(/\s+/).slice(-2).map((word) => word[0]?.toUpperCase() ?? "").join("");
}

/** "Chrome · macOS" from a user agent string. */
export function describeAgent(agent: string | null): string {
  if (!agent) return "Trình duyệt không rõ";
  const browser = /Edg\//.test(agent) ? "Edge" : /Chrome\//.test(agent) ? "Chrome" : /Firefox\//.test(agent) ? "Firefox" : /Safari\//.test(agent) ? "Safari" : "Trình duyệt";
  const os = /iPhone|iPad/.test(agent) ? "iOS" : /Android/.test(agent) ? "Android" : /Mac OS X|Macintosh/.test(agent) ? "macOS" : /Windows/.test(agent) ? "Windows" : /Linux/.test(agent) ? "Linux" : "";
  return os ? `${browser} · ${os}` : browser;
}
