import type { EndpointErrors, EndpointUpdatedAt, Observation, SourceHealth } from "../../shared/api/types";

export const STALE_AFTER_MS = 15_000;
export const ENDPOINT_LABELS = {
  health: "Trạng thái camera", observations: "Kết quả AI", events: "Sự kiện", metrics: "Thống kê", zones: "Cấu hình vùng giám sát",
};

export function endpointIsStale(
  endpoint: keyof EndpointUpdatedAt, updatedAt: EndpointUpdatedAt, errors: EndpointErrors, now: number,
) {
  const timestamp = updatedAt[endpoint];
  return Boolean(errors[endpoint]) || timestamp === undefined || now - timestamp > STALE_AFTER_MS;
}

export function apiConnection(updatedAt: EndpointUpdatedAt, errors: EndpointErrors, now: number, refreshing: boolean) {
  // Zone configuration is optional for monitoring; an older CV service may not expose it yet.
  const endpoints = ["health", "observations", "events", "metrics"] as const;
  const fresh = endpoints.filter((endpoint) => !endpointIsStale(endpoint, updatedAt, errors, now)).length;
  if (fresh === endpoints.length) return { label: "API đã kết nối", tone: "online" };
  if (fresh > 0) return { label: "API hoạt động một phần", tone: "partial" };
  if (refreshing && Object.keys(updatedAt).length === 0 && Object.keys(errors).length === 0) {
    return { label: "Đang kết nối API", tone: "partial" };
  }
  return { label: "API không khả dụng", tone: "offline" };
}

export function sourceStatus(
  source: SourceHealth, observation: Observation | undefined,
  healthStale: boolean, observationsStale: boolean, now: number, demoMode: boolean,
) {
  if (healthStale) return { label: "Trạng thái camera đã cũ", count: null, tone: "warning" };
  if (!source.healthy) {
    const label = source.state === "connecting" ? "Đang kết nối camera"
      : source.state === "ended" ? "Nguồn đã kết thúc"
      : source.state === "stopped" ? "Camera đã dừng" : "Camera mất kết nối";
    return { label, count: null, tone: "warning" };
  }
  if (observationsStale) return { label: "Dữ liệu AI đã cũ / chưa có", count: null, tone: "warning" };
  if (!observation || observation.status === "waiting") {
    return { label: "Đang chờ dữ liệu AI", count: null, tone: "warning" };
  }
  const measuredAt = Date.parse(observation.measured_at ?? "");
  if (!demoMode && (!Number.isFinite(measuredAt) || now - measuredAt > STALE_AFTER_MS)) {
    return { label: "Kết quả AI đã cũ", count: null, tone: "warning" };
  }
  if (observation.status === "error") return { label: "Lỗi xử lý AI", count: null, tone: "danger" };
  return {
    label: "Đang giám sát", tone: "success",
    count: Object.values(observation.counts ?? {}).reduce((total, count) => total + count, 0),
  };
}
