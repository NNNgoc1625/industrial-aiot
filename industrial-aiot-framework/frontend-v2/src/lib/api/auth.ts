import { http } from "./http";
import type { LoginSession, User } from "./types";

export const authApi = {
  me: () => http.get<User>("/auth/me").then((r) => r.data),
  login: (email: string, password: string) => http.post<User>("/auth/login", { email, password }).then((r) => r.data),
  logout: () => http.post("/auth/logout"),
  changePassword: (current_password: string, new_password: string) =>
    http.post("/auth/change-password", { current_password, new_password }),
  sessions: () => http.get<LoginSession[]>("/auth/sessions").then((r) => r.data),
  revokeSession: (id: string) => http.delete(`/auth/sessions/${id}`),
  revokeOthers: () => http.post("/auth/sessions/revoke-others"),
};
