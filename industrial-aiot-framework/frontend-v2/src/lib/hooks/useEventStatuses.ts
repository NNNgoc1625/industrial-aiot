"use client";
import type { AlertStatus, CvEvent } from "@/lib/api/types";
import { useAlerts } from "./useAlerts";

/** Alert status of each listed event (one /api/alerts?event_ids=… call per page). */
export function useEventStatuses(events: CvEvent[]): Record<string, AlertStatus> {
  const ids = events.map((e) => e.event_id).join(",");
  const { data } = useAlerts({ status: "all", event_ids: ids, limit: 200 }, ids.length > 0);
  return Object.fromEntries((data?.items ?? []).flatMap((a) => [a.event_id, ...a.repeat_event_ids].map((id) => [id, a.status])));
}
