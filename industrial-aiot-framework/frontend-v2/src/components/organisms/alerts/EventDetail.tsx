"use client";
import Link from "next/link";
import { IconTile } from "@/components/atoms/IconTile";
import { Skeleton } from "@/components/atoms/Skeleton";
import { AlertStatusBadge } from "@/components/molecules/AlertStatusBadge";
import { Notice } from "@/components/molecules/Notice";
import { SectionTitle } from "@/components/molecules/SectionTitle";
import { eventSummary, eventTankId, eventType } from "@/lib/domain/eventTypes";
import { formatDateTime } from "@/lib/domain/format";
import { useAlert } from "@/lib/hooks/useAlerts";
import { useCvEvent } from "@/lib/hooks/useCv";
import { useTankName } from "@/lib/hooks/useTanks";
import { AlertActionsForm } from "./AlertActionsForm";
import { AlertTimeline } from "./AlertTimeline";
import { EvidenceMedia } from "./EvidenceMedia";
import { ResultList } from "./ResultList";

interface EventDetailProps {
  eventId: string;
  /** Known type avoids asking the CV service for backend-only foam alerts. */
  knownType?: string;
  /** Extra header content on the right (close button in the dialog). */
  aside?: React.ReactNode;
}

/** Full event view: evidence, alert workflow (when the event is an alert) and the analyzer result. */
export function EventDetail({ eventId, knownType, aside }: EventDetailProps) {
  const alert = useAlert(eventId);
  const cv = useCvEvent(knownType === "foam_high" ? null : eventId);
  // A repeated event has no alert of its own: the backend answers with the open alert it was merged into.
  const merged = !!alert.data && alert.data.event_id !== eventId;
  const base = merged ? cv.data ?? alert.data : alert.data ?? cv.data;
  const tankName = useTankName();

  if (!base) {
    if (alert.isLoading || cv.isLoading) return <div className="space-y-3 p-5"><Skeleton className="h-10" /><Skeleton className="h-56" /></div>;
    return <div className="p-5"><Notice tone="danger">Không tìm thấy sự kiện này.</Notice></div>;
  }
  const info = eventType(base.event_type);
  return (
    <div>
      <div className="flex items-start gap-3 border-b border-slate-100 px-5 py-4">
        <IconTile icon={info.icon} tone={info.tone} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-semibold text-slate-900">{info.label}</h2>
            {alert.data && <AlertStatusBadge status={alert.data.status} />}
          </div>
          <div className="mt-0.5 text-xs text-slate-500">
            {tankName(base.source_id, eventTankId(base.result))} · {formatDateTime(base.occurred_at)} · <span className="font-mono break-all">{base.event_id}</span>
          </div>
          <p className="mt-1 text-sm text-slate-600">{eventSummary(base.event_type, base.result)}</p>
          {alert.data && alert.data.repeat_count > 0 && (
            <p className="mt-1 text-xs text-slate-500">
              {merged && `Đã gộp vào cảnh báo lúc ${formatDateTime(alert.data.occurred_at)} · `}
              Lặp lại {alert.data.repeat_count} lần · gần nhất {formatDateTime(alert.data.last_occurred_at)}
            </p>
          )}
        </div>
        {aside ?? (
          <Link href={`/tanks/${encodeURIComponent(base.source_id)}`} className="text-xs font-medium whitespace-nowrap text-brand-700">Xem bể →</Link>
        )}
      </div>
      <div className="p-5 empty:hidden">
        <EvidenceMedia type={base.event_type} event={cv.data} alert={alert.data} />
      </div>
      <div className="grid gap-5 px-5 pb-5 md:grid-cols-[1fr_260px]">
        <div>
          {alert.data ? (
            <>
              <SectionTitle>Diễn biến</SectionTitle>
              <AlertTimeline actions={alert.data.actions} />
              <AlertActionsForm alert={alert.data} />
            </>
          ) : (
            <p className="text-sm text-slate-500">Sự kiện này chỉ để ghi nhận, không cần xử lý.</p>
          )}
        </div>
        <div>
          <SectionTitle>Kết quả phân tích</SectionTitle>
          <ResultList type={base.event_type} result={base.result} />
          {alert.data?.assignee && (
            <div className="mt-4 text-sm">
              <div className="text-xs text-slate-500">Người phụ trách</div>
              <div className="mt-0.5 font-medium">{alert.data.assignee.display_name}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
