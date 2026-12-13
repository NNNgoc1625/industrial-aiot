import type { Measurement, Observation, SourceHealth, SourceMetrics, Tank } from "../api/types";
import type { Tone } from "./tones";

export type TankState = "offline" | "overflow" | "foam" | "ok" | "unknown";

/** Everything the UI shows about one tank, merged from /health, /observations, /metrics and /api/tanks. */
export interface TankView {
  sourceId: string;
  name: string;
  area: string | null;
  state: TankState;
  health?: SourceHealth;
  metrics?: SourceMetrics;
  settings: Tank;
  measuredAt?: string;
  foam?: Measurement;
  overflow?: Measurement;
  colour?: Measurement;
  objects: number;
}

export const TANK_STATE: Record<TankState, { label: string; tone: Tone }> = {
  offline: { label: "Mất kết nối", tone: "neutral" },
  overflow: { label: "Đang tràn", tone: "danger" },
  foam: { label: "Bọt vượt ngưỡng", tone: "warning" },
  ok: { label: "Bình thường", tone: "success" },
  unknown: { label: "Chưa có dữ liệu", tone: "neutral" },
};

/** Text for an analyzer that has no valid value yet: never show 0 for "unknown". */
export function pendingText(measurement?: Measurement): string {
  switch (measurement?.status) {
    case "calibrating":
      return measurement.frames_left ? `Đang hiệu chuẩn (${measurement.frames_left})` : "Đang hiệu chuẩn";
    case "learning":
      return "Đang học vùng trống";
    case "no_water":
      return "Không thấy mặt nước";
    case "error":
      return "Lỗi phân tích";
    default:
      return "Chưa xác định";
  }
}

export const isOk = (measurement?: Measurement) => measurement?.status === "ok";

export const defaultTank = (sourceId: string): Tank => ({
  source_id: sourceId,
  name: null,
  area: null,
  foam_threshold_pct: 60,
  foam_hold_s: 30,
  colour_alerts: true,
});

function deriveState(health: SourceHealth | undefined, obs: Observation | undefined, foam: Measurement | undefined,
  overflow: Measurement | undefined, threshold: number): TankState {
  if (health && !health.healthy) return "offline";
  if (!obs || obs.status !== "ok") return "unknown";
  if (isOk(overflow) && overflow?.active) return "overflow";
  if (isOk(foam) && (foam?.foam_coverage_pct ?? 0) >= threshold) return "foam";
  return "ok";
}

export function buildTankViews(health: SourceHealth[] = [], observations: Record<string, Observation> = {},
  metrics: SourceMetrics[] = [], tanks: Tank[] = []): TankView[] {
  const ids = [...new Set([...health.map((h) => h.source_id), ...Object.keys(observations)])].sort();
  return ids.map((sourceId) => {
    const h = health.find((item) => item.source_id === sourceId);
    const obs = observations[sourceId];
    const settings = tanks.find((t) => t.source_id === sourceId) ?? defaultTank(sourceId);
    const analyzers = obs?.status === "ok" ? obs.analyzers ?? {} : {};
    const { foam_coverage: foam, overflow, water_colour: colour } = analyzers;
    return {
      sourceId,
      name: settings.name || sourceId,
      area: settings.area,
      state: deriveState(h, obs, foam, overflow, settings.foam_threshold_pct),
      health: h,
      metrics: metrics.find((m) => m.source_id === sourceId),
      settings,
      measuredAt: obs?.measured_at,
      foam,
      overflow,
      colour,
      objects: (obs?.tracks ?? []).filter((track) => track.zones.length > 0).length,
    };
  });
}
