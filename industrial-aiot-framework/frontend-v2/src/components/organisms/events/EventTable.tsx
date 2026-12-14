"use client";
import { createColumnHelper } from "@tanstack/react-table";
import { ChevronRight } from "lucide-react";
import { useMemo } from "react";
import { AlertStatusBadge } from "@/components/molecules/AlertStatusBadge";
import { EventTypeBadge } from "@/components/molecules/EventTypeBadge";
import type { AlertStatus, CvEvent } from "@/lib/api/types";
import { eventSummary, eventTankId } from "@/lib/domain/eventTypes";
import { formatDate, formatTime } from "@/lib/domain/format";
import { useSubTankName, useTankName } from "@/lib/hooks/useTanks";
import { DataTable } from "../DataTable";
import { EvidenceIcons } from "./EvidenceIcons";

const col = createColumnHelper<CvEvent>();

interface EventTableProps {
  events: CvEvent[];
  statuses?: Record<string, AlertStatus>;
  showTank?: boolean;
  onOpen: (event: CvEvent) => void;
}

/** CV events with their alert status (when the event became an alert). */
export function EventTable({ events, statuses = {}, showTank = true, onOpen }: EventTableProps) {
  const tankName = useTankName();
  const subTankName = useSubTankName();
  const columns = useMemo(
    () => [
      col.accessor("occurred_at", {
        header: "Thời điểm",
        cell: (c) => (
          <div className="whitespace-nowrap">
            <div className="font-medium text-slate-900">{formatTime(c.getValue())}</div>
            <div className="text-[11px] text-slate-400">{formatDate(c.getValue())}</div>
          </div>
        ),
      }),
      ...(showTank
        ? [col.accessor("source_id", {
            header: "Bể",
            cell: (c) => (
              <div>
                <div className="text-slate-900">{tankName(c.getValue(), eventTankId(c.row.original.result))}</div>
                <div className="font-mono text-[11px] text-slate-400">{c.getValue()}</div>
              </div>
            ),
          })]
        : []),
      col.accessor("event_type", { header: "Loại", cell: (c) => <EventTypeBadge type={c.getValue()} /> }),
      col.display({
        id: "summary",
        header: "Nội dung",
        meta: { className: "text-slate-600" },
        cell: (c) => {
          const { source_id, event_type, result } = c.row.original;
          // Without the tank column, a camera with several tanks still has to say which one.
          const tank = showTank ? undefined : subTankName(source_id, eventTankId(result));
          return [tank, eventSummary(event_type, result)].filter(Boolean).join(" · ");
        },
      }),
      col.display({
        id: "evidence",
        header: "Bằng chứng",
        cell: (c) => <EvidenceIcons type={c.row.original.event_type} image={!!c.row.original.evidence_path} clip={!!c.row.original.evidence_clip} />,
      }),
      col.display({
        id: "status",
        header: "Trạng thái",
        cell: (c) => {
          const status = statuses[c.row.original.event_id];
          return status ? <AlertStatusBadge status={status} /> : <span className="text-xs text-slate-400">—</span>;
        },
      }),
      col.display({ id: "open", header: "", meta: { align: "right" }, cell: () => <ChevronRight className="ml-auto h-4 w-4 text-slate-300" /> }),
    ],
    [showTank, statuses, tankName, subTankName],
  );
  return <DataTable data={events} columns={columns} rowKey={(e) => e.event_id} onRowClick={onOpen} />;
}
