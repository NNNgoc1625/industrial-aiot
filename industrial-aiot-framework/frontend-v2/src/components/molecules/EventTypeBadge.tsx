import { Badge } from "@/components/atoms/Badge";
import { eventType } from "@/lib/domain/eventTypes";

export function EventTypeBadge({ type }: { type: string }) {
  const info = eventType(type);
  return <Badge tone={info.tone} icon={info.icon}>{info.label}</Badge>;
}
