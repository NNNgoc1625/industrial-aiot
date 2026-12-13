/**
 * Frontend DTOs mirror the current aiot-stream-cv HTTP contract.
 * Keep these shapes aligned with aiot-stream-cv/docs/data-contract.md when the contract changes.
 */
export const EVIDENCE_STATUSES = [
  "none",
  "pending",
  "ready",
  "failed",
  "expired",
  "missing",
  "interrupted",
] as const;
export type EvidenceStatus = (typeof EVIDENCE_STATUSES)[number];

export const KNOWN_EVENT_TYPES = [
  "zone_intrusion",
  "foreign_object",
  "source_offline",
  "source_recovered",
  "source_ended",
  "overflow",
  "water_colour_change",
] as const;
export type KnownEventType = (typeof KNOWN_EVENT_TYPES)[number];

export const FOAM_COVERAGE_STATUSES = ["ok", "calibrating", "error"] as const;
export type FoamCoverageStatus = (typeof FOAM_COVERAGE_STATUSES)[number];

export const OBSERVATION_STATUSES = ["ok", "waiting", "error"] as const;
export type ObservationStatus = (typeof OBSERVATION_STATUSES)[number];

export const OVERFLOW_STATUSES = ["ok", "learning", "error"] as const;
export type OverflowStatus = (typeof OVERFLOW_STATUSES)[number];

export const WATER_COLOUR_STATUSES = ["ok", "no_water", "error"] as const;
export type WaterColourStatus = (typeof WATER_COLOUR_STATUSES)[number];

export const WATER_COLOUR_VALUES = ["black", "grey", "brown", "yellow", "green", "blue", "red"] as const;
export type WaterColour = (typeof WATER_COLOUR_VALUES)[number];

export interface EventFilters {
  source_id?: string;
  event_type?: string;
  from?: string;
  to?: string;
}

export interface IndustrialEvent {
  event_id: string;
  source_id: string;
  event_type: string;
  occurred_at: string;
  created_at: string;
  result: Record<string, unknown>;
  evidence_path: string | null;
  evidence_clip: string | null;
  image_status?: EvidenceStatus;
  clip_status?: EvidenceStatus;
  clip_error?: string | null;
  clip_playable?: boolean | null;
}

export interface EventHistoryQuery extends EventFilters {
  limit?: number;
  offset?: number;
  snapshot?: number;
}

export interface EventHistoryResponse {
  items: IndustrialEvent[];
  total: number;
  limit: number;
  offset: number;
  snapshot: number;
  source_ids: string[];
  event_types: string[];
}

export interface SourceHealth {
  source_id: string;
  uri: string;
  state: string;
  healthy: boolean;
  fps: number;
  processing_fps: number;
  frames_received: number;
  frames_dropped: number;
  buffered: number;
  reconnects: number;
  last_error: string | null;
  last_frame_age_s: number | null;
}

export interface Zone {
  zone_id: string;
  event_type?: "zone_intrusion" | "foreign_object";
  tank_id?: string | null;
  polygon: [number, number][];
  min_dwell_s: number;
  lost_timeout_s: number;
  classes: string[] | null;
}

export interface FoamCoverageMeasurement {
  status: FoamCoverageStatus;
  foam_coverage_pct?: number;
  raw_pct?: number;
  calibrated?: boolean;
  frames_left?: number;
  updated_at?: string;
  error?: string;
}

export interface OverflowMeasurement {
  status: OverflowStatus;
  zone_id?: string;
  active?: boolean;
  changed_ratio?: number;
  error?: string;
}

export interface WaterColourMeasurement {
  status?: WaterColourStatus;
  colour?: WaterColour;
  colour_vi?: string;
  lab?: [number, number, number];
  chroma?: number;
  hue_deg?: number;
  hex?: string;
  balanced?: boolean;
  pixels?: number;
  updated_at?: string;
  error?: string;
}

export interface AnalyzerMeasurements {
  foam_coverage?: FoamCoverageMeasurement;
  overflow?: OverflowMeasurement;
  water_colour?: WaterColourMeasurement;
}

export interface TankMeasurement extends AnalyzerMeasurements {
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

/** One analyzer's latest measurement (foam_coverage, overflow, water_colour). Non-"ok" status = unknown. */
export interface AnalyzerMeasurement {
  status: string;
  updated_at?: string;
  error?: string;
  foam_coverage_pct?: number;
  frames_left?: number;
  zone_id?: string;
  active?: boolean;
  changed_ratio?: number;
  colour?: string;
  colour_vi?: string;
  hex?: string;
}

export interface Observation {
  status: ObservationStatus;
  source_id: string;
  seq?: number;
  measured_at?: string;
  counts?: Record<string, number>;
  tracks?: Track[];
  infer_ms?: number;
  latency_ms?: number;
  error?: string;
  analyzers?: AnalyzerMeasurements;
  tanks?: TankMeasurement[];
}

export interface HealthResponse {
  time: string;
  sources: SourceHealth[];
}

export interface Percentiles {
  p50: number | null;
  p95: number | null;
  max: number | null;
}

export interface SourceMetrics {
  source_id: string;
  uptime_s: number;
  frames_received: number;
  frames_processed: number;
  frames_dropped: number;
  drop_rate: number | null;
  input_fps: number;
  processing_fps: number;
  infer_ms: Percentiles;
  latency_ms: Percentiles;
  reconnects: number;
  inference_errors: number;
  events: Record<string, number>;
  clips_written: number;
  clips_failed: number;
}

export interface MetricsResponse {
  time: string;
  sources: SourceMetrics[];
}

export interface ZonesResponse {
  time: string;
  sources: { source_id: string; zones: Zone[] }[];
}

export interface MonitoringData {
  health: HealthResponse | null;
  observations: Record<string, Observation> | null;
  events: IndustrialEvent[] | null;
  metrics: MetricsResponse | null;
  zones: ZonesResponse | null;
}

export type MonitoringEndpoint = keyof MonitoringData;
export type EndpointErrors = Partial<Record<MonitoringEndpoint, string>>;
export type EndpointUpdatedAt = Partial<Record<MonitoringEndpoint, number>>;
