import { http } from "./http";
import type { Series, Tank, TankSettings } from "./types";

export type SeriesRange = "1h" | "6h" | "24h";

export const tanksApi = {
  list: () => http.get<Tank[]>("/tanks").then((r) => r.data),
  series: (range: SeriesRange, source_id?: string) =>
    http.get<Series>("/tanks/series", { params: { range, source_id } }).then((r) => r.data),
  update: (sourceId: string, settings: TankSettings) =>
    http.put<Tank>(`/tanks/${encodeURIComponent(sourceId)}`, settings).then((r) => r.data),
};
