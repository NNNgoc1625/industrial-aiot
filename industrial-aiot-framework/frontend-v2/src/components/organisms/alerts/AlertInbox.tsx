"use client";
import { MousePointerClick } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Card } from "@/components/atoms/Card";
import { EmptyState } from "@/components/molecules/EmptyState";
import { Pagination } from "@/components/molecules/Pagination";
import { Tabs } from "@/components/molecules/Tabs";
import type { AlertStatusFilter } from "@/lib/api/alerts";
import { ALERT_TYPES } from "@/lib/domain/eventTypes";
import { useAlerts } from "@/lib/hooks/useAlerts";
import { ALL, filterValue, TankSelect, TypeSelect } from "../TankFilterSelects";
import { AlertList } from "./AlertList";
import { EventDetail } from "./EventDetail";

type Tab = Extract<AlertStatusFilter, "open" | "new" | "ack" | "resolved" | "false_alarm">;
const PAGE = 30;

/** Alert inbox: status tabs and filters, list on the left, detail of the selected alert (?id=) on the right. */
export function AlertInbox() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [tab, setTab] = useState<Tab>("open");
  const [source, setSource] = useState(ALL);
  const [type, setType] = useState(ALL);
  const [page, setPage] = useState(0);
  const { data, isLoading, error } = useAlerts({
    status: tab,
    source_id: filterValue(source),
    event_type: filterValue(type),
    limit: PAGE,
    offset: page * PAGE,
  });
  const items = data?.items ?? [];
  const selectedId = params.get("id") ?? items[0]?.event_id ?? null;
  const knownType = items.find((a) => a.event_id === selectedId)?.event_type;
  const counts = data?.counts;
  const filter = <T,>(setter: (v: T) => void) => (v: T) => { setter(v); setPage(0); };

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Tabs
          ariaLabel="Trạng thái cảnh báo"
          value={tab}
          onChange={filter(setTab)}
          tabs={[
            { id: "open", label: "Chưa xong", count: counts && counts.new + counts.ack },
            { id: "new", label: "Mới", count: counts?.new },
            { id: "ack", label: "Đang xử lý", count: counts?.ack },
            { id: "resolved", label: "Đã xử lý", count: counts?.resolved },
            { id: "false_alarm", label: "Báo nhầm", count: counts?.false_alarm },
          ]}
        />
        <div className="ml-auto flex flex-wrap gap-2">
          <TankSelect value={source} onChange={filter(setSource)} />
          <TypeSelect types={ALERT_TYPES} value={type} onChange={filter(setType)} />
        </div>
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-[380px_1fr]">
        <Card className="flex flex-col overflow-hidden lg:sticky lg:top-20 lg:max-h-[calc(100vh-7rem)]">
          <div className="scroll-thin min-h-0 flex-1 overflow-y-auto">
          <AlertList
            alerts={items}
            isLoading={isLoading}
            error={error}
            selectedId={selectedId}
            onSelect={(alert) => router.replace(`${pathname}?id=${encodeURIComponent(alert.event_id)}`, { scroll: false })}
          />
          </div>
          {data && data.total > PAGE && <Pagination page={page} pageSize={PAGE} total={data.total} onPage={setPage} />}
        </Card>
        <Card className="overflow-hidden">
          {selectedId ? (
            <EventDetail key={selectedId} eventId={selectedId} knownType={knownType ?? (selectedId.includes("-foam-") ? "foam_high" : undefined)} />
          ) : (
            <EmptyState icon={MousePointerClick} title="Chọn một cảnh báo để xem chi tiết" />
          )}
        </Card>
      </div>
    </>
  );
}
