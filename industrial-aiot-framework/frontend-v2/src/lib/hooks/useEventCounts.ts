"use client";
import { useQueries } from "@tanstack/react-query";
import { cvApi } from "../api/cv";

const startOfToday = () => {
  const day = new Date();
  day.setHours(0, 0, 0, 0);
  return day.toISOString();
};

/** Today's event totals (all, overflow, foreign object) from /events/history with limit=1. */
export function useTodayEventCounts() {
  const from = startOfToday();
  const types = [undefined, "overflow", "foreign_object"] as const;
  const results = useQueries({
    queries: types.map((event_type) => ({
      queryKey: ["cv", "today", from, event_type ?? "all"],
      queryFn: () => cvApi.history({ from, event_type, limit: 1 }).then((page) => page.total),
      refetchInterval: 30_000,
    })),
  });
  const [all, overflow, objects] = results.map((r) => r.data);
  return { all, overflow, objects, isLoading: results.some((r) => r.isLoading) };
}
