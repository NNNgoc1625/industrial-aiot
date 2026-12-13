import { Badge } from "@/components/atoms/Badge";
import type { Role } from "@/lib/api/types";
import { ROLE_LABEL } from "@/lib/domain/roles";

export function RoleBadge({ role }: { role: Role }) {
  return <Badge tone={role === "admin" ? "violet" : "neutral"} className="ring-0">{ROLE_LABEL[role]}</Badge>;
}
