import { Badge } from "@/components/atoms/Badge";
import { TANK_STATE, type TankState } from "@/lib/domain/tankView";

export function TankStateBadge({ state }: { state: TankState }) {
  const info = TANK_STATE[state];
  return <Badge tone={info.tone} solid pulse={state === "overflow"}>{info.label}</Badge>;
}
