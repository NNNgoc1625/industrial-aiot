"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { tanksApi, type SeriesRange } from "../api/tanks";
import type { TankSettings } from "../api/types";
import { buildTankViews } from "../domain/tankView";
import { useHealth, useMetrics, useObservations } from "./useCv";

export const useTankSettings = () => useQuery({ queryKey: ["tanks"], queryFn: tanksApi.list, refetchInterval: 30_000 });

/** All tanks with their live state; `updatedAt` is when the observations were last fetched. */
export function useTankViews() {
  const health = useHealth();
  const observations = useObservations();
  const metrics = useMetrics();
  const settings = useTankSettings();
  const tanks = useMemo(
    () => buildTankViews(health.data, observations.data, metrics.data, settings.data),
    [health.data, observations.data, metrics.data, settings.data],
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

/** source_id → display name (the configured name, else the id itself). */
export function useTankName() {
  const { data } = useTankSettings();
  return useMemo(() => {
    const names = new Map((data ?? []).map((tank) => [tank.source_id, tank.name]));
    return (sourceId: string) => names.get(sourceId) || sourceId;
  }, [data]);
}
