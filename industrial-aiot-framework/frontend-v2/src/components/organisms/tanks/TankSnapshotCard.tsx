"use client";
import { Card } from "@/components/atoms/Card";
import type { TankView } from "@/lib/domain/tankView";
import { formatTime } from "@/lib/domain/format";
import { RefreshChip, TankSnapshot } from "./TankSnapshot";

export function TankSnapshotCard({ tank }: { tank: TankView }) {
  return (
    <Card className="overflow-hidden">
      <TankSnapshot sourceId={tank.sourceId} offline={tank.state === "offline"}>
        <div className="absolute top-3 left-3">
          <RefreshChip>Kết quả lúc {formatTime(tank.measuredAt)} · ảnh tự làm mới mỗi 3 s</RefreshChip>
        </div>
      </TankSnapshot>
      <p className="px-5 py-3 text-xs text-slate-500">Ảnh do CV vẽ sẵn: vùng mặt nước, vùng tràn, vùng vật lạ và khung đối tượng.</p>
    </Card>
  );
}
