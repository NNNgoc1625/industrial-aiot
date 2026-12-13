"use client";
import { RefreshCw } from "lucide-react";
import { Picture } from "@/components/atoms/Picture";
import { snapshotUrl } from "@/lib/api/urls";
import { cn } from "@/lib/cn";
import { useTick } from "@/lib/hooks/useTick";

interface TankSnapshotProps {
  sourceId: string;
  offline?: boolean;
  className?: string;
  children?: React.ReactNode;
}

/** Latest annotated frame from the CV service, reloaded every 3 s; overlays go in `children`. */
export function TankSnapshot({ sourceId, offline, className, children }: TankSnapshotProps) {
  const tick = useTick(3000);
  return (
    <div className={cn("relative aspect-video", className)}>
      <Picture
        src={offline ? null : snapshotUrl(sourceId, tick)}
        alt={`Ảnh mới nhất của ${sourceId}`}
        fallback={offline ? "Camera mất kết nối" : "Chưa có ảnh"}
        className="absolute inset-0"
      />
      {children}
    </div>
  );
}

export function RefreshChip({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-1 rounded bg-black/50 px-1.5 py-0.5 text-[11px] text-white/90">
      <RefreshCw className="h-3 w-3" />
      {children}
    </span>
  );
}
