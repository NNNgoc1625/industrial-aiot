import type { Analyzers, Measurement, Observation, SourceHealth, SourceMetrics, Tank } from "../api/types";
import type { Tone } from "./tones";

export type TankState = "offline" | "overflow" | "foam" | "fault" | "ok" | "unknown";

/** Analyzer readings of one tank. A reading is undefined when that analyzer is not configured for the tank. */
export interface TankUnit {
  /** null: analyzers set on the camera itself (one camera, one tank). */
  tankId: string | null;
  name: string;
  state: TankState;
  foam?: Measurement;
  /** One entry per overflow check zone. */
  overflow?: Measurement[];
  colour?: Measurement;
}

/** Everything the UI shows about one camera, merged from /health, /observations, /metrics and /api/tanks. */
export interface TankView {
  sourceId: string;
  name: string;
  area: string | null;
  /** The most serious state of its tanks. */
  state: TankState;
  /** False when the readings are too old to describe the tank now. */
  live: boolean;
  health?: SourceHealth;
  metrics?: SourceMetrics;
  settings: Tank;
  measuredAt?: string;
  /** At least one; several when the camera watches several tanks. */
  units: TankUnit[];
  /** Objects inside a zone; null when unknown. */
  objects: number | null;
  /** State of the object detector, which is independent of the analyzers; undefined when too old or never reported. */
  detection?: Pick<Observation, "status" | "error">;
}

export const TANK_STATE: Record<TankState, { label: string; tone: Tone }> = {
  offline: { label: "Mất kết nối", tone: "neutral" },
  overflow: { label: "Đang tràn", tone: "danger" },
  foam: { label: "Bọt vượt ngưỡng", tone: "warning" },
  fault: { label: "Lỗi phân tích", tone: "orange" },
  ok: { label: "Bình thường", tone: "success" },
  unknown: { label: "Chưa có dữ liệu", tone: "neutral" },
};

/** Most serious first. */
const SEVERITY: TankState[] = ["offline", "overflow", "foam", "fault", "unknown", "ok"];

/** Readings older than this no longer describe the tank. */
export const STALE_AFTER_MS = 15_000;

/** Text for an analyzer that has no valid value: never show 0 for "unknown". */
export function pendingText(measurement?: Measurement): string {
  if (!measurement) return "Không cấu hình";
  switch (measurement.status) {
    case "calibrating":
      return measurement.frames_left ? `Đang hiệu chuẩn (${measurement.frames_left})` : "Đang hiệu chuẩn";
    case "learning":
      return "Đang học vùng trống";
    case "no_water":
      return "Không thấy mặt nước";
    case "error":
      return "Lỗi phân tích";
    case "stale":
      return "Không có dữ liệu mới";
    default:
      return "Chưa xác định";
  }
}

export const isOk = (measurement?: Measurement) => measurement?.status === "ok";

/** The zone that decides the overflow state: one that overflows, else one without a valid value, else the most changed. */
export function overflowSummary(zones?: Measurement[]): Measurement | undefined {
  if (!zones?.length) return undefined;
  return zones.find((z) => isOk(z) && z.active)
    ?? zones.find((z) => !isOk(z))
    ?? zones.reduce((a, b) => ((b.changed_ratio ?? 0) > (a.changed_ratio ?? 0) ? b : a));
}

/** Highest valid foam reading of a camera, else the reason why there is none. */
export function highestFoam(view: TankView): Measurement | undefined {
  const readings = view.units.flatMap((u) => u.foam ?? []);
  const valid = readings.filter(isOk);
  if (!valid.length) return readings[0];
  return valid.reduce((a, b) => ((b.foam_coverage_pct ?? 0) > (a.foam_coverage_pct ?? 0) ? b : a));
}

export const hasSeveralTanks = (view: TankView) => view.units.length > 1;

/** Foam is only measured per tank: the backend stores no trend and raises no foam_high alert for it. */
export const foamOnlyPerTank = (view: TankView) =>
  view.units.some((u) => u.tankId !== null && u.foam) && !view.units.some((u) => u.tankId === null && u.foam);

export const defaultTank = (sourceId: string): Tank => ({
  source_id: sourceId,
  name: null,
  area: null,
  foam_threshold_pct: 60,
  foam_hold_s: 30,
  colour_alerts: true,
});

function readingState(foam: Measurement | undefined, overflow: Measurement[] | undefined, threshold: number): TankState {
  if (overflow?.some((z) => isOk(z) && z.active)) return "overflow";
  if (isOk(foam) && (foam?.foam_coverage_pct ?? 0) >= threshold) return "foam";
  const readings = [...(foam ? [foam] : []), ...(overflow ?? [])];
  if (readings.some((m) => m.status === "error")) return "fault";
  return readings.every(isOk) ? "ok" : "unknown";
}

type Readings = Pick<TankUnit, "foam" | "overflow" | "colour">;

/** `overflow` is one object, or a list when the tank has several check zones. */
function readingsOf(analyzers: Analyzers): Readings {
  const { foam_coverage: foam, overflow, water_colour: colour } = analyzers;
  const zones = Array.isArray(overflow) ? overflow : overflow ? [overflow] : [];
  return { foam, overflow: zones.length ? zones : undefined, colour };
}

/** Keeps which analyzers and zones exist, drops their old values. */
function withoutValues({ foam, overflow, colour }: Readings): Readings {
  const stale = (m: Measurement): Measurement => ({ status: "stale", zone_id: m.zone_id });
  return { foam: foam && stale(foam), overflow: overflow?.map(stale), colour: colour && stale(colour) };
}

const UNKNOWN: Measurement = { status: "unknown" };

const hasAnalyzers = ({ foam, overflow, colour }: Readings) => Boolean(foam || overflow || colour);

function buildUnits(obs: Observation | undefined, name: string, threshold: number, notLive: TankState | null): TankUnit[] {
  const unit = (tankId: string | null, unitName: string, raw: Readings): TankUnit => {
    const readings = notLive ? withoutValues(raw) : raw;
    return { tankId, name: unitName, state: notLive ?? readingState(raw.foam, raw.overflow, threshold), ...readings };
  };
  const tanks = obs?.tanks ?? obs?.analyzers?.tanks ?? [];
  const units = tanks.map((tank) => unit(tank.tank_id, tank.name || tank.tank_id, readingsOf(tank)));
  const own = readingsOf(obs?.analyzers ?? {});
  // obs.status only describes the object detector: analyzer values are valid whatever it says.
  if (obs?.status !== "ok" && !units.length && !hasAnalyzers(own)) {
    return [{ tankId: null, name, state: notLive ?? "unknown", foam: UNKNOWN, overflow: [UNKNOWN], colour: UNKNOWN }];
  }
  // A camera may have analyzers of its own next to its tanks.
  if (!units.length) return [unit(null, name, own)];
  return hasAnalyzers(own) ? [unit(null, "Chung cả camera", own), ...units] : units;
}

interface TankViewInput {
  health?: SourceHealth[];
  /** Time of the CV service when it answered /health; compared with `measured_at` (same clock). */
  healthTime?: string;
  observations?: Record<string, Observation>;
  metrics?: SourceMetrics[];
  tanks?: Tank[];
  /** False when /health or /observations stopped answering. */
  fresh?: boolean;
}

export function buildTankViews({ health = [], healthTime, observations = {}, metrics = [], tanks = [], fresh = true }: TankViewInput): TankView[] {
  const ids = [...new Set([...health.map((h) => h.source_id), ...Object.keys(observations)])].sort();
  return ids.map((sourceId) => {
    const h = health.find((item) => item.source_id === sourceId);
    const obs: Observation | undefined = observations[sourceId] ?? undefined;
    const settings = tanks.find((t) => t.source_id === sourceId) ?? defaultTank(sourceId);
    const name = settings.name || sourceId;
    const age = healthTime && obs?.measured_at ? Date.parse(healthTime) - Date.parse(obs.measured_at) : 0;
    const notLive: TankState | null = !fresh ? "unknown" : h && !h.healthy ? "offline" : age > STALE_AFTER_MS ? "unknown" : null;
    const units = buildUnits(obs, name, settings.foam_threshold_pct, notLive);
    const detection = notLive === null && obs ? { status: obs.status, error: obs.error } : undefined;
    const detected = detection?.status === "ok";
    const hasReadings = units.some((u) => [u.foam, u.colour, ...(u.overflow ?? [])].some((m) => m && m !== UNKNOWN));
    const states = units.map((u) => u.state);
    // A broken detector must not look normal, but it never hides an overflow or high foam.
    if (detection?.status === "error") states.push("fault");
    return {
      sourceId,
      name,
      area: settings.area,
      state: SEVERITY.find((state) => states.includes(state)) ?? "unknown",
      live: notLive === null && (detected || hasReadings),
      health: h,
      metrics: metrics.find((m) => m.source_id === sourceId),
      settings,
      measuredAt: obs?.measured_at,
      units,
      objects: detected ? (obs?.tracks ?? []).filter((track) => track.zones.length > 0).length : null,
      detection,
    };
  });
}
