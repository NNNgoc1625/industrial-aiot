"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { tanksApi, type SeriesRange } from "../api/tanks";
import type { TankSettings } from "../api/types";
import { buildTankViews, STALE_AFTER_MS } from "../domain/tankView";
import { useHealth, useMetrics, useObservations, useSubTankNames } from "./useCv";
import { useNow } from "./useNow";

export const useTankSettings = () => useQuery({ queryKey: ["tanks"], queryFn: tanksApi.list, refetchInterval: 30_000 });

/** All tanks with their live state; `updatedAt` is when the observations were last fetched. */
export function useTankViews() {
  const health = useHealth();
  const observations = useObservations();
  const metrics = useMetrics();
  const settings = useTankSettings();
  const now = useNow(3000);
  // A failed or overdue poll keeps the last answer in the cache: do not present it as the current state.
  const fresh = [health, observations].every((q) => !q.isError && now - q.dataUpdatedAt <= STALE_AFTER_MS);
  const tanks = useMemo(
    () =>
      buildTankViews({
        health: health.data?.sources,
        healthTime: health.data?.time,
        observations: observations.data,
        metrics: metrics.data,
        tanks: settings.data,
        fresh,
      }),
    [health.data, observations.data, metrics.data, settings.data, fresh],
  );
  return {
    tanks,
    isLoading: health.isLoading || observations.isLoading,
    error: health.error ?? observations.error,
    updatedAt: observations.dataUpdatedAt,
  };
}

export function useTankView(sourceId: string) {
  const { tanks, ...rest } = useTankViews();
  return { tank: tanks.find((t) => t.sourceId === sourceId), ...rest };
}

export const useFoamSeries = (range: SeriesRange, sourceId?: string) =>
  useQuery({
    queryKey: ["tanks", "series", range, sourceId ?? "all"],
    queryFn: () => tanksApi.series(range, sourceId),
    refetchInterval: 30_000,
  });

export function useUpdateTank() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ sourceId, settings }: { sourceId: string; settings: TankSettings }) =>
      tanksApi.update(sourceId, settings),
    onSuccess: () => client.invalidateQueries({ queryKey: ["tanks"] }),
  });
}

/** Name of one tank on a camera with several (the name from the CV config, else the id); undefined without `tankId`. */
export function useSubTankName() {
  const names = useSubTankNames();
  return useCallback((sourceId: string, tankId?: string) => tankId && (names?.[sourceId]?.[tankId] ?? tankId), [names]);
}

/** Display name of a source (the configured name, else its id), followed by the tank when `tankId` is given. */
export function useTankName() {
  const { data } = useTankSettings();
  const subTankName = useSubTankName();
  return useMemo(() => {
    const names = new Map((data ?? []).map((tank) => [tank.source_id, tank.name]));
    return (sourceId: string, tankId?: string) =>
      [names.get(sourceId) || sourceId, subTankName(sourceId, tankId)].filter(Boolean).join(" · ");
  }, [data, subTankName]);
}
