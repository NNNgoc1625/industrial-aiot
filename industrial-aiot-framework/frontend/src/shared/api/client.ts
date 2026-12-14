import {
  EVIDENCE_STATUSES,
  FOAM_COVERAGE_STATUSES,
  OBSERVATION_STATUSES,
  OVERFLOW_STATUSES,
  WATER_COLOUR_STATUSES,
  WATER_COLOUR_VALUES,
} from "./types";
import type {
  HealthResponse,
  EvidenceStatus,
  AnalyzerMeasurements,
  EventHistoryQuery,
  EventHistoryResponse,
  FoamCoverageMeasurement,
  IndustrialEvent,
  MetricsResponse,
  Observation,
  OverflowMeasurement,
  Percentiles,
  SourceHealth,
  SourceMetrics,
  TankMeasurement,
  WaterColourMeasurement,
  ZonesResponse,
} from "./types";

import { apiBaseUrl, apiRequest } from "./http";

/**
 * Runtime guards for untrusted JSON payloads returned by the CV service.
 * These prevent malformed responses from being silently treated as valid UI data.
 */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requiredString(value: unknown, field: string): string {
  if (typeof value !== "string") {
    throw new Error(`Invalid API response: "${field}" must be a string.`);
  }
  return value;
}

function requiredNumber(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error(`Invalid API response: "${field}" must be a finite number.`);
  }
  return value;
}

function parseNullableNumber(value: unknown, field: string): number | null {
  if (value === null) return null;
  return requiredNumber(value, field);
}

function optionalFiniteNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function parseFoamCoverage(value: unknown): FoamCoverageMeasurement | undefined {
  if (!isRecord(value) || value.status === undefined) return undefined;
  const status = FOAM_COVERAGE_STATUSES.find((candidate) => candidate === value.status);
  if (status === undefined) {
    throw new Error("Invalid foam coverage status.");
  }
  return {
    status,
    foam_coverage_pct: optionalFiniteNumber(value.foam_coverage_pct),
    raw_pct: optionalFiniteNumber(value.raw_pct),
    calibrated: typeof value.calibrated === "boolean" ? value.calibrated : undefined,
    frames_left: optionalFiniteNumber(value.frames_left),
    updated_at: typeof value.updated_at === "string" ? value.updated_at : undefined,
    error: typeof value.error === "string" ? value.error : undefined,
  };
}

function parseOverflow(value: unknown): OverflowMeasurement | undefined {
  if (!isRecord(value) || value.status === undefined) return undefined;
  const status = OVERFLOW_STATUSES.find((candidate) => candidate === value.status);
  if (status === undefined) {
    throw new Error("Invalid overflow analyzer status.");
  }
  return {
    status,
    zone_id: typeof value.zone_id === "string" ? value.zone_id : undefined,
    active: typeof value.active === "boolean" ? value.active : undefined,
    changed_ratio: optionalFiniteNumber(value.changed_ratio),
    error: typeof value.error === "string" ? value.error : undefined,
  };
}

function parseWaterColour(value: unknown): WaterColourMeasurement | undefined {
  if (!isRecord(value)) return undefined;
  const status = value.status === undefined
    ? undefined
    : WATER_COLOUR_STATUSES.find((candidate) => candidate === value.status);
  if (value.status !== undefined && status === undefined) {
    throw new Error("Invalid water colour analyzer status.");
  }
  let lab: [number, number, number] | undefined;
  if (value.lab !== undefined) {
    if (!Array.isArray(value.lab) || value.lab.length !== 3) {
      throw new Error("Invalid water colour Lab measurement.");
    }
    lab = [
      requiredNumber(value.lab[0], "water_colour.lab[0]"),
      requiredNumber(value.lab[1], "water_colour.lab[1]"),
      requiredNumber(value.lab[2], "water_colour.lab[2]"),
    ];
  }
  const colour = value.colour === undefined
    ? undefined
    : WATER_COLOUR_VALUES.find((candidate) => candidate === value.colour);
  if (value.colour !== undefined && colour === undefined) {
    throw new Error("Invalid water colour value.");
  }
  return {
    status,
    colour,
    colour_vi: typeof value.colour_vi === "string" ? value.colour_vi : undefined,
    lab,
    chroma: optionalFiniteNumber(value.chroma),
    hue_deg: optionalFiniteNumber(value.hue_deg),
    hex: typeof value.hex === "string" ? value.hex : undefined,
    balanced: typeof value.balanced === "boolean" ? value.balanced : undefined,
    pixels: optionalFiniteNumber(value.pixels),
    updated_at: typeof value.updated_at === "string" ? value.updated_at : undefined,
    error: typeof value.error === "string" ? value.error : undefined,
  };
}

function parseAnalyzers(value: unknown): AnalyzerMeasurements | undefined {
  if (!isRecord(value)) return undefined;
  const foamCoverage = parseFoamCoverage(value.foam_coverage);
  const overflow = parseOverflow(value.overflow);
  const waterColour = parseWaterColour(value.water_colour);
  return {
    ...(foamCoverage ? { foam_coverage: foamCoverage } : {}),
    ...(overflow ? { overflow } : {}),
    ...(waterColour ? { water_colour: waterColour } : {}),
  };
}

function parseTanks(value: unknown): TankMeasurement[] | undefined {
  if (value === undefined) return undefined;
  if (!Array.isArray(value)) throw new Error('Invalid API response: "tanks" must be an array.');
  const tanks = value.map((tank, index) => {
    if (!isRecord(tank)) throw new Error(`Invalid tank at index ${index}.`);
    const tankAnalyzers = isRecord(tank.analyzers) ? tank.analyzers : {};
    const foamCoverage = parseFoamCoverage(tank.foam_coverage ?? tankAnalyzers.foam_coverage);
    const overflow = parseOverflow(tank.overflow ?? tankAnalyzers.overflow);
    const waterColour = parseWaterColour(tank.water_colour ?? tankAnalyzers.water_colour);
    return {
      tank_id: requiredString(tank.tank_id, `tanks[${index}].tank_id`),
      name: typeof tank.name === "string" ? tank.name : undefined,
      ...(foamCoverage ? { foam_coverage: foamCoverage } : {}),
      ...(overflow ? { overflow } : {}),
      ...(waterColour ? { water_colour: waterColour } : {}),
    };
  });
  if (new Set(tanks.map((tank) => tank.tank_id)).size !== tanks.length) {
    throw new Error("Invalid API response: tank identifiers must be unique.");
  }
  return tanks;
}

function parseEvidenceStatus(value: unknown): EvidenceStatus | undefined {
  if (value === undefined) return undefined;
  const status = EVIDENCE_STATUSES.find((candidate) => candidate === value);
  if (status !== undefined) {
    return status;
  }
  throw new Error("Invalid evidence lifecycle status.");
}

function parseEvent(value: unknown): IndustrialEvent {
  if (!isRecord(value) || !isRecord(value.result)) {
    throw new Error("Invalid API response: event must contain an object result.");
  }
  const evidencePath = value.evidence_path;
  const evidenceClip = value.evidence_clip;
  if (evidencePath !== null && typeof evidencePath !== "string") {
    throw new Error('Invalid API response: "evidence_path" must be a string or null.');
  }
  if (evidenceClip !== null && typeof evidenceClip !== "string") {
    throw new Error('Invalid API response: "evidence_clip" must be a string or null.');
  }
  return {
    event_id: requiredString(value.event_id, "event_id"),
    source_id: requiredString(value.source_id, "source_id"),
    event_type: requiredString(value.event_type, "event_type"),
    occurred_at: requiredString(value.occurred_at, "occurred_at"),
    created_at: requiredString(value.created_at, "created_at"),
    result: value.result,
    evidence_path: evidencePath,
    evidence_clip: evidenceClip,
    image_status: parseEvidenceStatus(value.image_status),
    clip_status: parseEvidenceStatus(value.clip_status),
    clip_error: typeof value.clip_error === "string" ? value.clip_error : null,
    clip_playable: typeof value.clip_playable === "boolean" ? value.clip_playable : null,
  };
}

function parseHealthSource(value: unknown): SourceHealth {
  if (!isRecord(value)) throw new Error("Invalid API response: source health must be an object.");
  if (typeof value.healthy !== "boolean") {
    throw new Error('Invalid API response: "healthy" must be a boolean.');
  }
  const lastError = value.last_error;
  if (lastError !== null && typeof lastError !== "string") {
    throw new Error('Invalid API response: "last_error" must be a string or null.');
  }
  return {
    source_id: requiredString(value.source_id, "source_id"),
    uri: requiredString(value.uri, "uri"),
    state: requiredString(value.state, "state"),
    healthy: value.healthy,
    fps: requiredNumber(value.fps, "fps"),
    processing_fps: requiredNumber(value.processing_fps, "processing_fps"),
    frames_received: requiredNumber(value.frames_received, "frames_received"),
    frames_dropped: requiredNumber(value.frames_dropped, "frames_dropped"),
    buffered: requiredNumber(value.buffered, "buffered"),
    reconnects: requiredNumber(value.reconnects, "reconnects"),
    last_error: lastError,
    last_frame_age_s: parseNullableNumber(value.last_frame_age_s, "last_frame_age_s"),
  };
}

/**
 * Parses success and inference-error observations without treating failures as empty detections.
 * @param sourceId Map key from GET /observations.
 * @param value Raw observation payload from the API.
 * @returns A validated observation for dashboard rendering.
 */
function parseObservation(sourceId: string, value: unknown): Observation {
  // Older CV services return null until the first inference result.
  if (value === null) return { status: "waiting", source_id: sourceId };
  if (!isRecord(value)) throw new Error(`Invalid observation for source "${sourceId}".`);
  const rawStatus = requiredString(value.status, "status");
  const status = OBSERVATION_STATUSES.find((candidate) => candidate === rawStatus);
  if (status === undefined) {
    throw new Error(`Invalid observation status for source "${sourceId}".`);
  }
  const rawAnalyzers = isRecord(value.analyzers) ? value.analyzers : undefined;
  const analyzers = parseAnalyzers(rawAnalyzers);
  const legacyFoamCoverage = parseFoamCoverage(value.foam_coverage);
  const legacyWaterColour = parseWaterColour(value.water_colour);
  const normalizedAnalyzers = {
    ...analyzers,
    ...(!analyzers?.foam_coverage && legacyFoamCoverage ? { foam_coverage: legacyFoamCoverage } : {}),
    ...(!analyzers?.water_colour && legacyWaterColour ? { water_colour: legacyWaterColour } : {}),
  };
  const analyzerFields = Object.keys(normalizedAnalyzers).length ? { analyzers: normalizedAnalyzers } : {};
  const tanks = parseTanks(value.tanks ?? rawAnalyzers?.tanks);
  const tankFields = tanks ? { tanks } : {};
  if (status === "waiting") {
    return { status, source_id: requiredString(value.source_id, "source_id"), ...analyzerFields, ...tankFields };
  }
  if (status === "error") {
    return {
      status,
      source_id: requiredString(value.source_id, "source_id"),
      measured_at: typeof value.measured_at === "string" ? value.measured_at : undefined,
      error: typeof value.error === "string" ? value.error : "Inference failed.",
      ...analyzerFields,
      ...tankFields,
    };
  }
  const counts: Record<string, number> = {};
  if (isRecord(value.counts)) {
    for (const [label, count] of Object.entries(value.counts)) {
      counts[label] = requiredNumber(count, `counts.${label}`);
    }
  }
  const tracks: Observation["tracks"] = Array.isArray(value.tracks)
    ? value.tracks.map((track) => {
        if (!isRecord(track) || !Array.isArray(track.bbox) || !Array.isArray(track.zones)) {
          throw new Error(`Invalid track in observation for source "${sourceId}".`);
        }
        return {
          track_id: requiredNumber(track.track_id, "track_id"),
          class: requiredString(track.class, "class"),
          confidence: requiredNumber(track.confidence, "confidence"),
          bbox: track.bbox.map((coordinate) => requiredNumber(coordinate, "bbox")),
          zones: track.zones.map((zone) => requiredString(zone, "zones[]")),
        };
      })
    : [];
  return {
    status,
    source_id: requiredString(value.source_id, "source_id"),
    seq: typeof value.seq === "number" ? value.seq : undefined,
    measured_at: typeof value.measured_at === "string" ? value.measured_at : undefined,
    counts,
    tracks,
    infer_ms: typeof value.infer_ms === "number" ? value.infer_ms : undefined,
    latency_ms: typeof value.latency_ms === "number" ? value.latency_ms : undefined,
    ...analyzerFields,
    ...tankFields,
  };
}

function parsePercentiles(value: unknown, field: string): Percentiles {
  if (!isRecord(value)) throw new Error(`Invalid API response: "${field}" must be an object.`);
  return {
    p50: parseNullableNumber(value.p50, `${field}.p50`),
    p95: parseNullableNumber(value.p95, `${field}.p95`),
    max: parseNullableNumber(value.max, `${field}.max`),
  };
}

/**
 * Parses source metrics, including the dynamic event-type counter map.
 * @param value Raw source metrics payload.
 * @returns A typed metrics record with validated counters and percentiles.
 */
function parseMetricsSource(value: unknown): SourceMetrics {
  if (!isRecord(value) || !isRecord(value.events)) {
    throw new Error("Invalid API response: source metrics must be an object.");
  }
  const events: Record<string, number> = {};
  for (const [eventType, count] of Object.entries(value.events)) {
    events[eventType] = requiredNumber(count, `events.${eventType}`);
  }
  return {
    source_id: requiredString(value.source_id, "source_id"),
    uptime_s: requiredNumber(value.uptime_s, "uptime_s"),
    frames_received: requiredNumber(value.frames_received, "frames_received"),
    frames_processed: requiredNumber(value.frames_processed, "frames_processed"),
    frames_dropped: requiredNumber(value.frames_dropped, "frames_dropped"),
    drop_rate: parseNullableNumber(value.drop_rate, "drop_rate"),
    input_fps: requiredNumber(value.input_fps, "input_fps"),
    processing_fps: requiredNumber(value.processing_fps, "processing_fps"),
    infer_ms: parsePercentiles(value.infer_ms, "infer_ms"),
    latency_ms: parsePercentiles(value.latency_ms, "latency_ms"),
    reconnects: requiredNumber(value.reconnects, "reconnects"),
    inference_errors: requiredNumber(value.inference_errors, "inference_errors"),
    events,
    clips_written: requiredNumber(value.clips_written, "clips_written"),
    clips_failed: requiredNumber(value.clips_failed, "clips_failed"),
  };
}

/**
 * Performs a bounded JSON request and converts transport failures into operator-readable errors.
 * The timeout is always cleared, including on HTTP, parsing, and network failures.
 * @param path API path relative to the configured base URL.
 * @returns Untrusted JSON value for endpoint-specific parsing.
 */
async function request<T>(path: string, read: (response: Response) => Promise<T>, signal?: AbortSignal): Promise<T> {
  return apiRequest(path, read, { signal });
}

function getJson(path: string, signal?: AbortSignal): Promise<unknown> {
  return request(path, (response) => response.json() as Promise<unknown>, signal);
}

export async function fetchHealth(signal?: AbortSignal): Promise<HealthResponse> {
  const value = await getJson("/health", signal);
  if (!isRecord(value) || !Array.isArray(value.sources)) {
    throw new Error("Invalid API response from /health.");
  }
  return {
    time: requiredString(value.time, "time"),
    sources: value.sources.map(parseHealthSource),
  };
}

export async function fetchObservations(signal?: AbortSignal): Promise<Record<string, Observation>> {
  const value = await getJson("/observations", signal);
  if (!isRecord(value)) throw new Error("Invalid API response from /observations.");
  return Object.fromEntries(
    Object.entries(value).map(([sourceId, observation]) => [
      sourceId,
      parseObservation(sourceId, observation),
    ]),
  );
}

export async function fetchEvents(limit = 100, signal?: AbortSignal): Promise<IndustrialEvent[]> {
  const value = await getJson(`/events?limit=${limit}`, signal);
  if (!Array.isArray(value)) throw new Error("Invalid API response from /events.");
  return value.map(parseEvent);
}

export function eventQueryString(query: EventHistoryQuery): string {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== "") params.set(key, String(value));
  });
  return params.toString();
}

export async function fetchEventHistory(query: EventHistoryQuery, signal?: AbortSignal): Promise<EventHistoryResponse> {
  const value = await getJson(`/events/history?${eventQueryString(query)}`, signal);
  if (!isRecord(value) || !Array.isArray(value.items) || !Array.isArray(value.source_ids) || !Array.isArray(value.event_types)) {
    throw new Error("Invalid event history response.");
  }
  const integer = (field: string) => {
    const number = requiredNumber(value[field], field);
    if (!Number.isInteger(number) || number < 0) throw new Error(`Invalid history ${field}.`);
    return number;
  };
  return {
    items: value.items.map(parseEvent), total: integer("total"), limit: integer("limit"),
    offset: integer("offset"), snapshot: integer("snapshot"),
    source_ids: value.source_ids.map((id) => requiredString(id, "source_ids[]")),
    event_types: value.event_types.map((type) => requiredString(type, "event_types[]")),
  };
}

export async function fetchEventDetail(eventId: string, signal?: AbortSignal): Promise<IndustrialEvent> {
  return parseEvent(await getJson(`/events/${encodeURIComponent(eventId)}`, signal));
}

export async function downloadEventExport(query: EventHistoryQuery, format: "csv" | "json", signal?: AbortSignal) {
  return request(`/events/export?${eventQueryString(query)}&format=${format}`, (response) => response.blob(), signal);
}

export async function fetchMetrics(signal?: AbortSignal): Promise<MetricsResponse> {
  const value = await getJson("/metrics", signal);
  if (!isRecord(value) || !Array.isArray(value.sources)) {
    throw new Error("Invalid API response from /metrics.");
  }
  return {
    time: requiredString(value.time, "time"),
    sources: value.sources.map(parseMetricsSource),
  };
}

export async function fetchZones(signal?: AbortSignal): Promise<ZonesResponse> {
  const value = await getJson("/zones", signal);
  if (!isRecord(value) || !Array.isArray(value.sources)) {
    throw new Error("Invalid API response from /zones.");
  }
  return {
    time: requiredString(value.time, "time"),
    sources: value.sources.map((source) => {
      if (!isRecord(source) || !Array.isArray(source.zones)) {
        throw new Error("Invalid source configuration from /zones.");
      }
      return {
        source_id: requiredString(source.source_id, "source_id"),
        zones: source.zones.map((zone) => {
          if (!isRecord(zone) || !Array.isArray(zone.polygon) || zone.polygon.length < 3) {
            throw new Error("Invalid zone polygon from /zones.");
          }
          if (zone.classes !== null && !Array.isArray(zone.classes)) {
            throw new Error("Invalid zone classes from /zones.");
          }
          const minDwell = requiredNumber(zone.min_dwell_s, "min_dwell_s");
          const lostTimeout = requiredNumber(zone.lost_timeout_s, "lost_timeout_s");
          if (minDwell < 0 || lostTimeout < 0) throw new Error("Invalid zone timing from /zones.");
          if (zone.event_type !== undefined && zone.event_type !== "zone_intrusion" && zone.event_type !== "foreign_object") {
            throw new Error("Invalid zone event type from /zones.");
          }
          if (zone.tank_id !== undefined && zone.tank_id !== null && typeof zone.tank_id !== "string") {
            throw new Error("Invalid zone tank identifier from /zones.");
          }
          return {
            zone_id: requiredString(zone.zone_id, "zone_id"),
            event_type: zone.event_type,
            tank_id: zone.tank_id,
            polygon: zone.polygon.map((point): [number, number] => {
              if (!Array.isArray(point) || point.length !== 2) throw new Error("Invalid zone coordinate.");
              return [requiredNumber(point[0], "polygon.x"), requiredNumber(point[1], "polygon.y")];
            }),
            min_dwell_s: minDwell,
            lost_timeout_s: lostTimeout,
            classes: zone.classes === null ? null : zone.classes.map((name) => requiredString(name, "classes[]")),
          };
        }),
      };
    }),
  };
}

export function evidenceUrl(relativePath: string | null): string | null {
  if (!relativePath) return null;
  const fileName = relativePath.split(/[\\/]/).at(-1);
  if (!fileName) return null;
  return `${apiBaseUrl}/evidence/${encodeURIComponent(fileName)}`;
}

export function snapshotUrl(sourceId: string, refreshKey: number): string {
  return `${apiBaseUrl}/snapshot/${encodeURIComponent(sourceId)}.jpg?t=${refreshKey}`;
}

export { apiBaseUrl } from "./http";
