"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card } from "@/components/atoms/Card";
import { CardHeader } from "@/components/molecules/CardHeader";
import { useAlerts } from "@/lib/hooks/useAlerts";
import { AlertList } from "./AlertList";

/** Overview side card: the newest open alerts. */
export function OpenAlertsCard() {
  const router = useRouter();
  const { data, isLoading, error } = useAlerts({ status: "open", limit: 6 });
  return (
    <Card>
      <CardHeader
        title="Cần xử lý"
        subtitle="Cảnh báo mới nhất trước"
        actions={<Link href="/alerts" className="text-xs font-medium text-brand-700">Xem tất cả</Link>}
      />
      <AlertList
        alerts={data?.items}
        isLoading={isLoading}
        error={error}
        emptyText="Không có cảnh báo chưa xử lý"
        onSelect={(alert) => router.push(`/alerts?id=${encodeURIComponent(alert.event_id)}`)}
      />
    </Card>
  );
}
