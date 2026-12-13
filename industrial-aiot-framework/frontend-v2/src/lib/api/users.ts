import { http } from "./http";
import type { Page, Role, User } from "./types";

export interface UserQuery {
  q?: string;
  role?: Role;
  active?: boolean;
  limit?: number;
  offset?: number;
}

export interface NewUser {
  display_name: string;
  email: string;
  password: string;
  role: Role;
}

export const usersApi = {
  list: (params: UserQuery) => http.get<Page<User>>("/users", { params }).then((r) => r.data),
  create: (data: NewUser) => http.post<User>("/users", data).then((r) => r.data),
  update: (id: string, data: Partial<Pick<User, "display_name" | "role" | "is_active">>) =>
    http.patch<User>(`/users/${id}`, data).then((r) => r.data),
  resetPassword: (id: string, password: string) => http.post(`/users/${id}/reset-password`, { password }),
};
