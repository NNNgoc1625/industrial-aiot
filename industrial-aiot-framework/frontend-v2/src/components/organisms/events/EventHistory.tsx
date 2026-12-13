"use client";
import { SearchX } from "lucide-react";
import { useState } from "react";
import { Card } from "@/components/atoms/Card";
import { EmptyState } from "@/components/molecules/EmptyState";
import { Pagination } from "@/components/molecules/Pagination";
import { QueryState } from "@/components/molecules/QueryState";
import { useEventHistory } from "@/lib/hooks/useCv";
import { useEventStatuses } from "@/lib/hooks/useEventStatuses";
import { EventDetailDialog } from "../alerts/EventDetailDialog";
import { filterValue } from "../TankFilterSelects";
import { DEFAULT_EVENT_FILTERS, EventFilters, type EventFilterValues } from "./EventFilters";
import { EventTable } from "./EventTable";
import { presetFrom } from "./timePresets";

/** Filterable, paged CV event log with export and a detail dialog. */
export function EventHistory() {
  const [filters, setFilters] = useState<EventFilterValues>(DEFAULT_EVENT_FILTERS);
  // The preset start time is fixed when the filter is applied, so paging stays on the same result set.
  const [from, setFrom] = useState(() => presetFrom(DEFAULT_EVENT_FILTERS.preset));
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [openId, setOpenId] = useState<string | null>(null);
  const { data, isLoading, error } = useEventHistory({
    source_id: filterValue(filters.source),
    event_type: filterValue(filters.type),
    from,
    limit: pageSize,
    offset: page * pageSize,
  });
  const events = data?.items ?? [];
  const statuses = useEventStatuses(events);

  return (
    <Card>
      <EventFilters
        applied={filters}
        onApply={(values) => { setFilters(values); setFrom(presetFrom(values.preset)); setPage(0); }}
      />
      <QueryState
        isLoading={isLoading}
        error={error}
        isEmpty={!events.length}
        empty={<EmptyState icon={SearchX} title="Không có sự kiện nào" hint="Thử đổi bể, loại hoặc khoảng thời gian." />}
      >
        <EventTable events={events} statuses={statuses} onOpen={(e) => setOpenId(e.event_id)} />
      </QueryState>
      <Pagination
        page={page}
        pageSize={pageSize}
        total={data?.total ?? 0}
        onPage={setPage}
        onPageSize={(size) => { setPageSize(size); setPage(0); }}
      />
      <EventDetailDialog eventId={openId} onClose={() => setOpenId(null)} />
    </Card>
  );
}
