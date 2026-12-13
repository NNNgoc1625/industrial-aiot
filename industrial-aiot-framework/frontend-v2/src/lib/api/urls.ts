// Media served through the backend proxy; plain URLs so <img>/<video> send the session cookie.
export const snapshotUrl = (sourceId: string, refreshKey: number) =>
  `/api/snapshot/${encodeURIComponent(sourceId)}.jpg?t=${refreshKey}`;

export const evidenceUrl = (path: string | null) =>
  path ? `/api/evidence/${encodeURIComponent(path.split("/").pop() ?? "")}` : null;

export const alertImageUrl = (eventId: string) => `/api/alerts/${encodeURIComponent(eventId)}/image`;

export const exportUrl = (params: Record<string, string | undefined>, format: "csv" | "json") => {
  const query = new URLSearchParams({ format });
  Object.entries(params).forEach(([key, value]) => value && query.set(key, value));
  return `/api/events/export?${query}`;
};
