import type { Role, User } from "../api/types";

export const ROLE_LABEL: Record<Role, string> = { admin: "Quản trị viên", operator: "Vận hành" };
export const isAdmin = (user?: User | null) => user?.role === "admin";
