import type {
  HealthResponse,
  IndustrialEvent,
  MetricsResponse,
  MonitoringData,
  Observation,
} from "../../shared/api/types";

/**
 * Fixed sample timeline keeps demo event IDs and timestamps deterministic.
 * These fixtures are display-only and must never be confused with live API data.
 */
const now = new Date("2026-10-23T11:04:12+07:00").getTime();
const at = (offsetMinutes: number) => new Date(now - offsetMinutes * 60_000).toISOString();

const events: IndustrialEvent[] = [
  {
    event_id: "cam01-20261023T110112-a1b2c3",
    source_id: "cam01",
    event_type: "zone_intrusion",
    occurred_at: at(3),
    created_at: at(3),
    result: { zone_id: "restricted_a", track_id: 7, class: "person", confidence: 0.94, dwell_s: 2.4 },
    evidence_path: null,
    evidence_clip: null,
  },
  {
    event_id: "cam01-20261023T110312-a7b8c9",
    source_id: "cam01",
    event_type: "overflow",
    occurred_at: at(1),
    created_at: at(1),
    result: { tank_id: "tank_b", zone_id: "tray_front", changed_ratio: 0.32, on_ratio: 0.15 },
    evidence_path: null,
    evidence_clip: null,
  },
  {
    event_id: "cam01-20261023T110212-b7c8d9",
    source_id: "cam01",
    event_type: "foreign_object",
    occurred_at: at(2),
    created_at: at(2),
    result: { tank_id: "tank_b", zone_id: "tray_front", track_id: 12, class: "foreign_object", confidence: 0.91, dwell_s: 1.2, bbox: [400, 180, 440, 280] },
    evidence_path: null,
    evidence_clip: null,
  },
  {
    event_id: "cam01-20261023T110012-e5f6a7",
    source_id: "cam01",
    event_type: "water_colour_change",
    occurred_at: at(4),
    created_at: at(4),
    result: { tank_id: "tank_b", from: "grey", to: "brown", from_vi: "Xám", to_vi: "Nâu", lab: [42.1, 8.3, 12.7], hex: "#79634d", balanced: true },
    evidence_path: null,
    evidence_clip: null,
  },
  {
    event_id: "cam02-20261023T105512-c4d5e6",
    source_id: "cam02",
    event_type: "source_offline",
    occurred_at: at(9),
    created_at: at(9),
    result: { state: "reconnecting", reconnects: 2, last_error: "Connection timed out" },
    evidence_path: null,
    evidence_clip: null,
  },
  {
    event_id: "cam01-20261023T104512-f7a8b9",
    source_id: "cam01",
    event_type: "zone_intrusion",
    occurred_at: at(19),
    created_at: at(19),
    result: { zone_id: "restricted_a", track_id: 4, class: "person", confidence: 0.89, dwell_s: 1.7 },
    evidence_path: null,
    evidence_clip: null,
  },
  {
    event_id: "cam02-20261023T104012-d0e1f2",
    source_id: "cam02",
    event_type: "source_recovered",
    occurred_at: at(24),
    created_at: at(24),
    result: { state: "running", reconnects: 2, last_error: null },
    evidence_path: null,
    evidence_clip: null,
  },
];

const health: HealthResponse = {
  time: new Date(now).toISOString(),
  sources: [
    {
      source_id: "cam01",
      uri: "data/vtest.avi",
      state: "running",
      healthy: true,
      fps: 10.1,
      processing_fps: 9.8,
      frames_received: 602,
      frames_dropped: 11,
      buffered: 1,
      reconnects: 0,
      last_error: null,
      last_frame_age_s: 0.2,
    },
    {
      source_id: "cam02",
      uri: "rtsp://camera-02/stream",
      state: "reconnecting",
      healthy: false,
      fps: 0,
      processing_fps: 0,
      frames_received: 0,
      frames_dropped: 0,
      buffered: 0,
      reconnects: 2,
      last_error: "Connection timed out",
      last_frame_age_s: 84.4,
    },
  ],
};

const observations: Record<string, Observation> = {
  cam01: {
    status: "ok",
    source_id: "cam01",
    seq: 1532,
    measured_at: at(0),
    counts: { foreign_object: 1 },
    tracks: [
      { track_id: 12, class: "foreign_object", confidence: 0.91, bbox: [400, 180, 440, 280], zones: ["tray_front"] },
    ],
    infer_ms: 46.9,
    latency_ms: 49.6,
    tanks: [
      {
        tank_id: "tank_a",
        name: "Bể sục khí",
        foam_coverage: {
          status: "ok",
          foam_coverage_pct: 94.3,
          raw_pct: 96.6,
          calibrated: true,
          updated_at: at(0),
        },
        water_colour: {
          status: "ok",
          colour: "grey",
          colour_vi: "Xám",
          lab: [55.2, 1.1, 3.4],
          chroma: 3.6,
          hue_deg: 72.5,
          hex: "#858582",
          balanced: true,
          pixels: 12500,
          updated_at: at(1),
        },
      },
      {
        tank_id: "tank_b",
        name: "Bể lắng",
        foam_coverage: {
          status: "ok",
          foam_coverage_pct: 58.2,
          updated_at: at(0),
        },
        overflow: {
          status: "ok",
          zone_id: "tray_front",
          active: true,
          changed_ratio: 0.32,
        },
        water_colour: {
          status: "ok",
          colour: "brown",
          colour_vi: "Nâu",
          lab: [42.1, 8.3, 12.7],
          chroma: 15.2,
          hue_deg: 57.4,
          hex: "#79634d",
          balanced: true,
          pixels: 10120,
          updated_at: at(0),
        },
      },
    ],
  },
  cam02: {
    status: "error",
    source_id: "cam02",
    measured_at: at(1),
    error: "Source is reconnecting; no current frame.",
    analyzers: {
      foam_coverage: {
        status: "error",
        error: "Không nhận được khung hình mới để tính độ phủ bọt.",
      },
    },
  },
};

const metrics: MetricsResponse = {
  time: new Date(now).toISOString(),
  sources: [
    {
      source_id: "cam01",
      uptime_s: 3600,
      frames_received: 602,
      frames_processed: 590,
      frames_dropped: 11,
      drop_rate: 0.018,
      input_fps: 10.1,
      processing_fps: 9.8,
      infer_ms: { p50: 46.9, p95: 67.9, max: 1520 },
      latency_ms: { p50: 49.6, p95: 77, max: 1515 },
      reconnects: 0,
      inference_errors: 0,
      events: { zone_intrusion: 2, foreign_object: 1, overflow: 1, water_colour_change: 1 },
      clips_written: 23,
      clips_failed: 0,
    },
    {
      source_id: "cam02",
      uptime_s: 3600,
      frames_received: 0,
      frames_processed: 0,
      frames_dropped: 0,
      drop_rate: null,
      input_fps: 0,
      processing_fps: 0,
      infer_ms: { p50: null, p95: null, max: null },
      latency_ms: { p50: null, p95: null, max: null },
      reconnects: 2,
      inference_errors: 0,
      events: { source_offline: 1 },
      clips_written: 0,
      clips_failed: 0,
    },
  ],
};

export const demoMonitoringData: MonitoringData = {
  health,
  observations,
  events,
  metrics,
  zones: {
    time: new Date(now).toISOString(),
    sources: [
      { source_id: "cam01", zones: [{
        zone_id: "tray_front", polygon: [[380, 215], [560, 215], [580, 330], [360, 330]],
        event_type: "foreign_object", tank_id: "tank_b", min_dwell_s: 1, lost_timeout_s: 2, classes: ["foreign_object"],
      }] },
      { source_id: "cam02", zones: [] },
    ],
  },
};
