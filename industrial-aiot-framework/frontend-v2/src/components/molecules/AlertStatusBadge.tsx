import { Badge } from "@/components/atoms/Badge";
import type { AlertStatus } from "@/lib/api/types";
import { ALERT_STATUS } from "@/lib/domain/alertStatus";

export function AlertStatusBadge({ status }: { status: AlertStatus }) {
  const info = ALERT_STATUS[status];
  return <Badge tone={info.tone} solid pulse={status === "new"}>{info.label}</Badge>;
}
