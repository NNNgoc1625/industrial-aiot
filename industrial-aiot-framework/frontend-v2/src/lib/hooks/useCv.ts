"use client";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { cvApi, type HistoryQuery } from "../api/cv";

// Live CV data. The analyzers update about twice a second; the dashboard polls a little slower.
export const useHealth = () => useQuery({ queryKey: ["cv", "health"], queryFn: cvApi.health, refetchInterval: 3000 });
export const useObservations = () =>
  useQuery({ queryKey: ["cv", "observations"], queryFn: cvApi.observations, refetchInterval: 3000 });
export const useMetrics = () => useQuery({ queryKey: ["cv", "metrics"], queryFn: cvApi.metrics, refetchInterval: 10_000 });
export const useZones = () => useQuery({ queryKey: ["cv", "zones"], queryFn: cvApi.zones, staleTime: 60_000 });

export const useEventHistory = (params: HistoryQuery, refetchInterval = 15_000) =>
  useQuery({
    queryKey: ["cv", "history", params],
    queryFn: () => cvApi.history(params),
    placeholderData: keepPreviousData,
    refetchInterval,
  });

export const useCvEvent = (eventId: string | null) =>
  useQuery({
    queryKey: ["cv", "event", eventId],
    queryFn: () => cvApi.event(eventId!),
    enabled: !!eventId,
    // The clip is written a few seconds after the event: poll until it is final.
    refetchInterval: (query) => (query.state.data?.clip_status === "pending" ? 2000 : false),
  });
