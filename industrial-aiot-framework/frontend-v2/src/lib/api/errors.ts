import { isAxiosError } from "axios";

/** Readable Vietnamese message from an API error (FastAPI `detail`, a string or a validation list). */
export function errorMessage(error: unknown, fallback = "Đã có lỗi xảy ra. Hãy thử lại."): string {
  if (!isAxiosError(error)) return fallback;
  if (!error.response) return "Không kết nối được máy chủ.";
  const detail = (error.response.data as { detail?: unknown } | undefined)?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) return "Dữ liệu chưa hợp lệ: " + detail.map((d) => d?.msg ?? "").join("; ");
  return fallback;
}
