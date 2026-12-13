"use client";
import { isAxiosError } from "axios";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { alertsApi, type AlertQuery } from "../api/alerts";
import type { AlertStatus } from "../api/types";

export const useAlerts = (params: AlertQuery, enabled = true) =>
  useQuery({
    queryKey: ["alerts", "list", params],
    queryFn: () => alertsApi.list(params),
    placeholderData: keepPreviousData,
    refetchInterval: 5000,
    enabled,
  });

export const useAlert = (eventId: string | null) =>
  useQuery({
    queryKey: ["alerts", "detail", eventId],
    queryFn: () => alertsApi.get(eventId!),
    enabled: !!eventId,
    refetchInterval: 10_000,
    // Events that never become alerts (e.g. "camera back online") answer 404: no retry.
    retry: (count, error) => !(isAxiosError(error) && error.response?.status === 404) && count < 2,
  });

/** Status changes and notes; both refresh every alert list and the detail. */
export function useAlertActions(eventId: string) {
  const client = useQueryClient();
  const done = () => client.invalidateQueries({ queryKey: ["alerts"] });
  const update = useMutation({
    mutationFn: ({ status, note }: { status: AlertStatus; note?: string }) => alertsApi.update(eventId, status, note),
    onSuccess: done,
  });
  const note = useMutation({ mutationFn: (text: string) => alertsApi.addNote(eventId, text), onSuccess: done });
  return { update, note };
}
