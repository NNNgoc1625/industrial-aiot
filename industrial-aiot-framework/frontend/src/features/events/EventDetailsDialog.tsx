import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { evidenceUrl, fetchEventDetail } from "../../shared/api/client";
import type { EvidenceStatus, IndustrialEvent } from "../../shared/api/types";
import { eventLabel, formatDateTime } from "./eventPresentation";

interface EventDetailsDialogProps {
  event: IndustrialEvent | null;
  onClose: () => void;
  demoMode?: boolean;
}
const labels: Record<EvidenceStatus, string> = {
  none: "Không có bằng chứng cho sự kiện này", pending: "Đang ghi video bằng chứng…",
  ready: "Sẵn sàng", failed: "Ghi bằng chứng thất bại", expired: "Bằng chứng đã hết hạn lưu trữ",
  missing: "Không tìm thấy file bằng chứng", interrupted: "Quá trình ghi bị gián đoạn khi dịch vụ dừng",
};

export function EventDetailsDialog({ event, onClose, demoMode = false }: EventDetailsDialogProps) {
  return event ? <EventDetailsContent key={`${demoMode}-${event.event_id}`} event={event} onClose={onClose} demoMode={demoMode} /> : null;
}

function EvidenceImage({ url, eventId }: { url: string; eventId: string }) {
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  useEffect(() => {
    if (status !== "loading") return;
    const timer = window.setTimeout(() => setStatus("error"), 4_000);
    return () => window.clearTimeout(timer);
  }, [status, attempt]);
  return <>
    {status === "loading" && <p role="status">Đang tải ảnh bằng chứng…</p>}
    {status !== "error" && <img key={attempt} className="evidence-image" src={`${url}?retry=${attempt}`} hidden={status !== "ready"}
      alt={`Ảnh bằng chứng ${eventId}`} onLoad={() => setStatus("ready")} onError={() => setStatus("error")} />}
    {status === "error" && <div className="notice notice-error">Không tải được ảnh bằng chứng.
      <button className="button button-secondary" onClick={() => { setAttempt(attempt + 1); setStatus("loading"); }}>Thử lại ảnh</button></div>}
    <a className="text-link" href={`${url}?download=1`}>Tải ảnh bằng chứng</a>
  </>;
}

function EventDetailsContent({ event, onClose, demoMode }: Required<EventDetailsDialogProps> & { event: IndustrialEvent }) {
  const [current, setCurrent] = useState(event);
  const [refresh, setRefresh] = useState(0);
  const [error, setError] = useState("");
  const [videoError, setVideoError] = useState(false);
  const dialog = useRef<HTMLElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  useEffect(() => {
    if (demoMode) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const load = async () => {
      try {
        const detail = await fetchEventDetail(event.event_id, controller.signal);
        if (controller.signal.aborted) return;
        setCurrent(detail); setError("");
        if (detail.clip_status === "pending") timer = setTimeout(() => void load(), 2_000);
      } catch (failure) {
        if (!controller.signal.aborted) {
          setError(failure instanceof Error ? failure.message : String(failure));
          timer = setTimeout(() => void load(), 5_000);
        }
      }
    };
    void load();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [event.event_id, demoMode, refresh]);
  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    dialog.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
      if (e.key !== "Tab") return;
      const focusable = dialog.current?.querySelectorAll<HTMLElement>('button, a[href], video[controls], [tabindex="0"]');
      if (!focusable?.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === dialog.current)) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || document.activeElement === dialog.current)) {
        e.preventDefault(); first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); previousFocus?.focus(); };
  }, []);
  const imageStatus = current.image_status ?? (current.evidence_path ? "ready" : "none");
  const clipStatus = current.clip_status ?? (current.evidence_clip ? "ready" : "none");
  const imageUrl = evidenceUrl(current.evidence_path);
  const clipUrl = evidenceUrl(current.evidence_clip);
  const overflow = current.event_type === "overflow";
  const waterColourChange = current.event_type === "water_colour_change";
  const objectEvent = current.event_type === "foreign_object" || current.event_type === "zone_intrusion";
  const sourceEvent = current.event_type === "source_offline"
    || current.event_type === "source_recovered" || current.event_type === "source_ended";
  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <section ref={dialog} tabIndex={-1} className="event-dialog" role="dialog" aria-modal="true" aria-labelledby="event-dialog-title">
        <div className="dialog-heading"><div><span className="eyebrow">CHI TIẾT SỰ KIỆN</span><h2 id="event-dialog-title">{eventLabel(current.event_type)}</h2></div>
          <button className="icon-button" onClick={onClose} aria-label="Đóng chi tiết"><X size={18} /></button></div>
        {error && <div className="notice notice-error">Chưa cập nhật được trạng thái bằng chứng: {error}</div>}
        <dl className="detail-grid">
          <div><dt>Mã sự kiện</dt><dd>{current.event_id}</dd></div><div><dt>Camera</dt><dd>{current.source_id}</dd></div>
          <div><dt>Thời điểm ghi nhận</dt><dd>{formatDateTime(current.occurred_at)}</dd></div><div><dt>Thời điểm lưu</dt><dd>{formatDateTime(current.created_at)}</dd></div>
          {overflow ? <>
            <div><dt>Bể</dt><dd>{String(current.result.tank_id ?? "—")}</dd></div>
            <div><dt>Vùng tràn</dt><dd>{String(current.result.zone_id ?? "—")}</dd></div>
            <div><dt>Vùng thay đổi</dt><dd>{typeof current.result.changed_ratio === "number"
              && current.result.changed_ratio >= 0 && current.result.changed_ratio <= 1
              ? `${(current.result.changed_ratio * 100).toFixed(1)}%` : "—"}</dd></div>
            <div><dt>Ngưỡng cảnh báo</dt><dd>{typeof current.result.on_ratio === "number"
              && current.result.on_ratio >= 0 && current.result.on_ratio <= 1
              ? `${(current.result.on_ratio * 100).toFixed(1)}%` : "—"}</dd></div>
          </> : waterColourChange ? <>
            <div><dt>Bể</dt><dd>{String(current.result.tank_id ?? "—")}</dd></div>
            <div><dt>Màu trước đó</dt><dd>{String(current.result.from_vi ?? current.result.from ?? "—")}</dd></div>
            <div><dt>Màu hiện tại</dt><dd>{String(current.result.to_vi ?? current.result.to ?? "—")}</dd></div>
            <div><dt>Giá trị Lab</dt><dd>{Array.isArray(current.result.lab) && current.result.lab.length === 3
              ? current.result.lab.map((value) => typeof value === "number" ? value.toFixed(2) : "—").join(", ") : "—"}</dd></div>
            <div><dt>Mã màu</dt><dd>{String(current.result.hex ?? "—")}</dd></div>
            <div><dt>Đã cân bằng màu</dt><dd>{typeof current.result.balanced === "boolean" ? current.result.balanced ? "Có" : "Không" : "—"}</dd></div>
          </> : objectEvent ? <>
            <div><dt>Vùng giám sát</dt><dd>{String(current.result.zone_id ?? "—")}</dd></div>
            <div><dt>Bể</dt><dd>{String(current.result.tank_id ?? "—")}</dd></div>
            <div><dt>ID đối tượng</dt><dd>{current.result.track_id == null ? "—" : `#${current.result.track_id}`}</dd></div>
            <div><dt>Loại đối tượng</dt><dd>{current.result.class === "foreign_object" ? "Dị vật" : String(current.result.class ?? "—")}</dd></div>
            <div><dt>Độ tin cậy</dt><dd>{typeof current.result.confidence === "number"
              ? `${Math.round(current.result.confidence * 100)}%` : "—"}</dd></div>
            <div><dt>Thời gian trong vùng</dt><dd>{current.result.dwell_s == null ? "—" : `${current.result.dwell_s} giây`}</dd></div>
            {Array.isArray(current.result.bbox) && current.result.bbox.length === 4
              && current.result.bbox.every((coordinate) => typeof coordinate === "number" && Number.isFinite(coordinate))
              && <div><dt>Hộp giới hạn (x1, y1, x2, y2)</dt><dd>{current.result.bbox.map((coordinate) => Number(coordinate).toFixed(1)).join(", ")} px</dd></div>}
          </> : sourceEvent ? <>
            <div><dt>Trạng thái nguồn</dt><dd>{String(current.result.state ?? "—")}</dd></div>
            <div><dt>Lỗi gần nhất</dt><dd>{String(current.result.last_error ?? "—")}</dd></div>
            <div><dt>Lần kết nối lại</dt><dd>{String(current.result.reconnects ?? "—")}</dd></div>
          </> : null}
        </dl>
        <h3 className="section-title">Ảnh bằng chứng</h3>
        {imageStatus === "ready" && imageUrl ? <EvidenceImage key={`${imageUrl}-${refresh}`} url={imageUrl} eventId={current.event_id} />
          : <div className="evidence-empty" role="status">{labels[imageStatus]}</div>}
        <h3 className="section-title evidence-section-title">Video bằng chứng</h3>
        {clipStatus === "ready" && clipUrl ? <>
          {current.clip_playable !== false && !videoError && <video className="evidence-video" controls preload="metadata" src={clipUrl} onError={() => setVideoError(true)} />}
          {(videoError || current.clip_playable === false) && <div className="notice notice-demo">Trình duyệt chưa phát được định dạng clip này. Bạn có thể tải video để xem bằng ứng dụng trên máy.</div>}
          <a className="text-link" href={`${clipUrl}?download=1`}>Tải video bằng chứng</a>
        </> : <div className="evidence-empty" role="status">{labels[clipStatus]}</div>}
        {clipStatus === "failed" && current.clip_error && <p className="inline-error">{current.clip_error}</p>}
        {!demoMode && <button className="button button-secondary evidence-refresh" onClick={() => { setRefresh((value) => value + 1); setVideoError(false); }}>Cập nhật trạng thái bằng chứng</button>}
        <div className="result-block"><div className="section-title">Kết quả xử lý</div><pre>{JSON.stringify(current.result, null, 2)}</pre></div>
      </section>
    </div>
  );
}
