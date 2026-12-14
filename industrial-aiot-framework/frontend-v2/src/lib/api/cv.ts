import { http } from "./http";
import type { CvEvent, Observation, SourceHealth, SourceMetrics, Zone } from "./types";

export interface HistoryQuery {
  source_id?: string;
  event_type?: string;
  from?: string;
  to?: string;
  limit?: number;
  offset?: number;
}

/** Read-only CV service endpoints, proxied by the backend (session required). */
export const cvApi = {
  health: () => http.get<{ time: string; sources: SourceHealth[] }>("/health").then((r) => r.data),
  observations: () => http.get<Record<string, Observation>>("/observations").then((r) => r.data),
  metrics: () => http.get<{ sources: SourceMetrics[] }>("/metrics").then((r) => r.data.sources),
  zones: () =>
    http.get<{ sources: { source_id: string; zones: Zone[] }[] }>("/zones").then((r) => r.data.sources),
  history: (params: HistoryQuery) =>
    http.get<{ items: CvEvent[]; total: number }>("/events/history", { params }).then((r) => r.data),
  event: (eventId: string) => http.get<CvEvent>(`/events/${encodeURIComponent(eventId)}`).then((r) => r.data),
};
