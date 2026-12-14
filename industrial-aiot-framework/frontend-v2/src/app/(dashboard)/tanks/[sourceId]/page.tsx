"use client";
import { CircleOff } from "lucide-react";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Skeleton } from "@/components/atoms/Skeleton";
import { EmptyState } from "@/components/molecules/EmptyState";
import { FoamChartCard } from "@/components/organisms/tanks/FoamChartCard";
import { TankCameraCard } from "@/components/organisms/tanks/TankCameraCard";
import { TankEventsCard } from "@/components/organisms/tanks/TankEventsCard";
import { TankHeader } from "@/components/organisms/tanks/TankHeader";
import { TankReadings } from "@/components/organisms/tanks/TankReadings";
import { TankSnapshotCard } from "@/components/organisms/tanks/TankSnapshotCard";
import { TankThresholdCard } from "@/components/organisms/tanks/TankThresholdCard";
import { TankZonesCard } from "@/components/organisms/tanks/TankZonesCard";
import { ThresholdDialog } from "@/components/organisms/tanks/ThresholdDialog";
import { TwoColumn } from "@/components/templates/TwoColumn";
import { isAdmin } from "@/lib/domain/roles";
import { foamOnlyPerTank } from "@/lib/domain/tankView";
import { useCurrentUser } from "@/lib/hooks/useCurrentUser";
import { useTankView } from "@/lib/hooks/useTanks";

export default function TankPage() {
  const sourceId = decodeURIComponent(useParams<{ sourceId: string }>().sourceId);
  const { tank, isLoading } = useTankView(sourceId);
  const [editing, setEditing] = useState(false);
  const onEdit = isAdmin(useCurrentUser()) ? () => setEditing(true) : undefined;

  if (isLoading) return <Skeleton className="h-[480px] rounded-xl" />;
  if (!tank) return <EmptyState icon={CircleOff} title="Không tìm thấy bể" hint={`CV service không có nguồn "${sourceId}".`} />;
  return (
    <>
      <TankHeader tank={tank} onEdit={onEdit} />
      <TwoColumn
        sideWidth="340px"
        main={<><TankSnapshotCard tank={tank} /><FoamChartCard sourceId={sourceId} threshold={tank.settings.foam_threshold_pct} unavailable={foamOnlyPerTank(tank)} /><TankEventsCard sourceId={sourceId} /></>}
        side={<><TankReadings tank={tank} /><TankThresholdCard tank={tank} onEdit={onEdit} /><TankZonesCard tank={tank} /><TankCameraCard tank={tank} /></>}
      />
      {editing && <ThresholdDialog tank={tank} onClose={() => setEditing(false)} />}
    </>
  );
}
