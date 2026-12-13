import { http } from "./http";
import type { SystemStatus } from "./types";

export const systemApi = {
  status: () => http.get<SystemStatus>("/system/status").then((r) => r.data),
};
