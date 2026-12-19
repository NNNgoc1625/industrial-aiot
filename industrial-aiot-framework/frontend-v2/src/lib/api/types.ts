// Shapes of the CV service (proxied by the backend) and of the backend's own API.

export type Role = "admin" | "operator";
export type AlertStatus = "new" | "ack" | "resolved" | "false_alarm";

export interface User {
  id: string;
  display_name: string;
  email: string;
  role: Role;
  is_active: boolean;
  created_at: string;
}

export interface Page<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

/* ---------- CV service ---------- */
export interface SourceHealth {
  source_id: string;
  state: "connecting" | "running" | "reconnecting" | "ended" | "stopped";
  healthy: boolean;
  fps: number;
  processing_fps: number;
  frames_received: number;
  frames_dropped: number;
  reconnects: number;
  last_frame_age_s: number | null;
  last_error: string | null;
}

export interface Measurement {
  status: "ok" | "calibrating" | "learning" | "no_water" | "error" | "stale" | string;
  error?: string;
  updated_at?: string;
  foam_coverage_pct?: number;
  method?: string;
  frames_left?: number;
  zone_id?: string;
  active?: boolean;
  changed_ratio?: number;
  colour?: string;
  colour_vi?: string;
  hex?: string;
}

/** Measurements by analyzer; a missing key means that analyzer is not configured. */
export interface Analyzers {
  foam_coverage?: Measurement;
  /** A list when the tank has several check zones. */
  overflow?: Measurement | Measurement[];
  water_colour?: Measurement;
}

/** One tank of a camera that watches several. */
export interface ObservationTank extends Analyzers {
  tank_id: string;
  name?: string;
}

export interface Track {
  track_id: number;
  class: string;
  confidence: number;
  bbox: number[];
  zones: string[];
}

export interface Observation {
  source_id: string;
  /** Object detector only. `analyzers` and `tanks` stay valid when it is "waiting" or "error": check each one's own status. */
  status: "ok" | "error" | "waiting";
  measured_at?: string;
  tracks?: Track[];
  analyzers?: Analyzers & { tanks?: ObservationTank[] };
  tanks?: ObservationTank[];
  error?: string;
}

export interface Percentiles {
  p50: number | null;
  p95: number | null;
  max: number | null;
}

export interface SourceMetrics {
  source_id: string;
  uptime_s: number;
  analyze_fps: number | null;
  drop_rate: number | null;
  input_fps: number;
  processing_fps: number;
  infer_ms: Percentiles;
  latency_ms: Percentiles;
  analyzer_ms: Record<string, Percentiles>;
  reconnects: number;
  events: Record<string, number>;
  clips_written: number;
  clips_failed: number;
}

export interface Zone {
  zone_id: string;
  event_type: string;
  tank_id?: string | null;
  polygon: number[][];
  min_dwell_s: number;
  lost_timeout_s: number;
  classes: string[] | null;
}

export interface CvEvent {
  event_id: string;
  source_id: string;
  event_type: string;
  occurred_at: string;
  result: Record<string, unknown>;
  evidence_path: string | null;
  evidence_clip: string | null;
  image_status?: string;
  clip_status?: string;
  clip_playable?: boolean | null;
}

/* ---------- Backend ---------- */
export interface Tank {
  source_id: string;
  name: string | null;
  area: string | null;
  foam_threshold_pct: number;
  foam_hold_s: number;
  colour_alerts: boolean;
}

export type TankSettings = Omit<Tank, "source_id">;

export interface Series {
  range: string;
  bucket_s: number;
  series: Record<string, [string, number][]>;
}

export interface UserRef {
  id: string;
  display_name: string;
}

export interface Alert {
  event_id: string;
  source_id: string;
  event_type: string;
  occurred_at: string;
  /** Later events of the same problem are merged into the alert while it is open. */
  last_occurred_at: string;
  repeat_count: number;
  /** The requested `event_ids` that were merged into this alert. */
  repeat_event_ids: string[];
  result: Record<string, unknown>;
  evidence_path: string | null;
  evidence_clip: string | null;
  has_image: boolean;
  status: AlertStatus;
  assignee: UserRef | null;
  updated_at: string;
}

export interface AlertAction {
  id: string;
  action: "created" | "ack" | "resolved" | "false_alarm" | "reopen" | "note";
  note: string | null;
  user: UserRef | null;
  created_at: string;
}

export interface AlertDetail extends Alert {
  actions: AlertAction[];
}

export interface AlertPage {
  items: Alert[];
  total: number;
  counts: Record<AlertStatus, number>;
}

export interface LoginSession {
  id: string;
  user_agent: string | null;
  created_at: string;
  expires_at: string;
  current: boolean;
}

export interface SystemStatus {
  backend: { ok: boolean };
  database: { ok: boolean; version?: string; latency_ms?: number; error?: string };
  cv: { ok: boolean; sources?: number; latency_ms?: number; error?: string };
  worker: { events_synced_at: string | null; readings_synced_at: string | null; last_error: string | null };
}
