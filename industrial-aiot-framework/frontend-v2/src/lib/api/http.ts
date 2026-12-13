import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";

/** Same-origin client: Next.js proxies /api to the backend, cookies carry the session. */
export const http = axios.create({ baseURL: "/api", withCredentials: true, timeout: 20_000 });

const NO_REFRESH = ["/auth/login", "/auth/refresh", "/auth/logout"];
let refreshing: Promise<void> | null = null;
let onExpired: () => void = () => {};

/** Called once the refresh token is rejected too (the user must sign in again). */
export function setSessionExpiredHandler(handler: () => void) {
  onExpired = handler;
}

function csrfToken(): string | undefined {
  return document.cookie.split("; ").find((c) => c.startsWith("aiot_csrf="))?.split("=")[1];
}

http.interceptors.request.use((config) => {
  if (config.method && config.method.toLowerCase() !== "get") {
    const token = csrfToken();
    if (token) config.headers.set("X-CSRF-Token", decodeURIComponent(token));
  }
  return config;
});

http.interceptors.response.use(undefined, async (error: AxiosError) => {
  const config = error.config as (InternalAxiosRequestConfig & { _retried?: boolean }) | undefined;
  const canRefresh = config && !config._retried && !NO_REFRESH.some((path) => config.url?.startsWith(path));
  if (error.response?.status !== 401 || !canRefresh) throw error;
  config._retried = true;
  refreshing ??= http.post("/auth/refresh").then(() => undefined).finally(() => (refreshing = null));
  try {
    await refreshing;
  } catch {
    onExpired();
    throw error;
  }
  return http(config);
});
