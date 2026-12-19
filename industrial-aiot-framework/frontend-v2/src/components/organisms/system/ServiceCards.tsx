"use client";
import { Database, ScanEye, Server } from "lucide-react";
import { formatAgo, formatDuration } from "@/lib/domain/format";
import { useMetrics } from "@/lib/hooks/useCv";
import { useNow } from "@/lib/hooks/useNow";
import { useSystemStatus } from "@/lib/hooks/useSystem";
import { ServiceCard } from "./ServiceCard";

export function ServiceCards() {
  const { data, error } = useSystemStatus();
  const uptime = Math.max(0, ...(useMetrics().data ?? []).map((m) => m.uptime_s));
  const now = useNow(5000);
  const failed = error ? false : undefined;
  const worker = data?.worker;
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <ServiceCard
        name="Backend API"
        icon={Server}
        ok={data ? data.backend.ok : failed}
        detail={worker ? `Đồng bộ sự kiện ${formatAgo(worker.events_synced_at, now)}${worker.last_error ? ` · lỗi gần nhất: ${worker.last_error}` : ""}` : "FastAPI"}
      />
      <ServiceCard
        name="CV service"
        icon={ScanEye}
        ok={data ? data.cv.ok : failed}
        detail={data?.cv.ok ? `${data.cv.sources ?? 0} nguồn · chạy ${formatDuration(uptime)} · ${data.cv.latency_ms} ms` : data?.cv.error ?? "—"}
      />
      <ServiceCard
        name="Cơ sở dữ liệu"
        icon={Database}
        ok={data ? data.database.ok : failed}
        detail={data?.database.ok ? `PostgreSQL ${data.database.version ?? ""} · ${data.database.latency_ms} ms` : data?.database.error ?? "—"}
      />
    </div>
  );
}
