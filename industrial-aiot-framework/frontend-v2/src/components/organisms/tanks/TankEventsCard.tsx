"use client";
import Link from "next/link";
import { useState } from "react";
import { Card } from "@/components/atoms/Card";
import { CardHeader } from "@/components/molecules/CardHeader";
import { QueryState } from "@/components/molecules/QueryState";
import { useEventHistory } from "@/lib/hooks/useCv";
import { useEventStatuses } from "@/lib/hooks/useEventStatuses";
import { EventDetailDialog } from "../alerts/EventDetailDialog";
import { EventTable } from "../events/EventTable";

/** Latest events of one tank with their alert status. */
export function TankEventsCard({ sourceId }: { sourceId: string }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const { data, isLoading, error } = useEventHistory({ source_id: sourceId, limit: 10 });
  const events = data?.items ?? [];
  const statuses = useEventStatuses(events);
  return (
    <Card>
      <CardHeader
        title="Sự kiện của bể này"
        subtitle={data ? `${data.total.toLocaleString("vi-VN")} sự kiện` : undefined}
        actions={<Link href="/events" className="text-xs font-medium text-brand-700">Mở lịch sử</Link>}
      />
      <QueryState isLoading={isLoading} error={error} isEmpty={!events.length} empty="Bể này chưa có sự kiện nào.">
        <EventTable events={events} statuses={statuses} showTank={false} onOpen={(e) => setOpenId(e.event_id)} />
      </QueryState>
      <EventDetailDialog eventId={openId} onClose={() => setOpenId(null)} />
    </Card>
  );
}
