"use client";
import { Download, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/atoms/Button";
import { buttonStyles } from "@/components/atoms/buttonStyles";
import { TankStateBadge } from "@/components/molecules/TankStateBadge";
import { snapshotUrl } from "@/lib/api/urls";
import type { TankView } from "@/lib/domain/tankView";

export function TankHeader({ tank, onEdit }: { tank: TankView; onEdit?: () => void }) {
  return (
    <div className="mb-5 flex flex-wrap items-center gap-3">
      <TankStateBadge state={tank.state} />
      <span className="text-sm text-slate-500">
        {tank.area ? `${tank.area} · ` : ""}<span className="font-mono">{tank.sourceId}</span>
      </span>
      <div className="ml-auto flex gap-2">
        <a href={snapshotUrl(tank.sourceId, Date.now())} download={`${tank.sourceId}.jpg`} className={buttonStyles("secondary")}>
          <Download className="h-4 w-4" />Tải ảnh hiện tại
        </a>
        {onEdit && <Button variant="dark" onPress={onEdit}><SlidersHorizontal className="h-4 w-4" />Ngưỡng cảnh báo</Button>}
      </div>
    </div>
  );
}
