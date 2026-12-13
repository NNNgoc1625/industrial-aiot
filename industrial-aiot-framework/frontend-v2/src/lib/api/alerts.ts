import { http } from "./http";
import type { AlertDetail, AlertPage, AlertStatus } from "./types";

export type AlertStatusFilter = "open" | "all" | AlertStatus;

export interface AlertQuery {
  status?: AlertStatusFilter;
  source_id?: string;
  event_type?: string;
  event_ids?: string;
  limit?: number;
  offset?: number;
}

export const alertsApi = {
  list: (params: AlertQuery) => http.get<AlertPage>("/alerts", { params }).then((r) => r.data),
  get: (eventId: string) => http.get<AlertDetail>(`/alerts/${encodeURIComponent(eventId)}`).then((r) => r.data),
  update: (eventId: string, status: AlertStatus, note?: string) =>
    http.patch<AlertDetail>(`/alerts/${encodeURIComponent(eventId)}`, { status, note }).then((r) => r.data),
  addNote: (eventId: string, note: string) =>
    http.post<AlertDetail>(`/alerts/${encodeURIComponent(eventId)}/notes`, { note }).then((r) => r.data),
};
