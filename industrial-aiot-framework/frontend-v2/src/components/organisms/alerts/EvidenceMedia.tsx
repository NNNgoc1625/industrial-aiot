"use client";
import { Download, Film, ImageOff, Loader } from "lucide-react";
import { Picture } from "@/components/atoms/Picture";
import { MediaPlaceholder } from "@/components/molecules/MediaPlaceholder";
import type { Alert, CvEvent } from "@/lib/api/types";
import { alertImageUrl, evidenceUrl } from "@/lib/api/urls";

function Figure({ caption, children }: { caption: string; children: React.ReactNode }) {
  return (
    <figure>
      {children}
      <figcaption className="mt-1.5 text-xs text-slate-500">{caption}</figcaption>
    </figure>
  );
}

function Clip({ event }: { event: CvEvent }) {
  const url = evidenceUrl(event.evidence_clip);
  if (!url) return <MediaPlaceholder icon={Film}>Sự kiện này không có clip.</MediaPlaceholder>;
  switch (event.clip_status) {
    case "pending":
      return <MediaPlaceholder icon={Loader}>Đang ghi clip… clip sẵn sàng vài giây sau sự kiện.</MediaPlaceholder>;
    case "expired":
      return <MediaPlaceholder icon={Film}>Bằng chứng đã hết hạn và được tự xóa.</MediaPlaceholder>;
    case "failed":
      return <MediaPlaceholder icon={Film}>Ghi clip bị lỗi.</MediaPlaceholder>;
  }
  if (event.clip_playable === false) {
    return (
      <MediaPlaceholder icon={Download}>
        Trình duyệt không phát được clip này. <a href={url} download className="font-medium text-brand-700 underline">Tải về</a>
      </MediaPlaceholder>
    );
  }
  return <video className="aspect-video w-full rounded-lg bg-ink-900" controls preload="metadata" src={url} />;
}

/** Image + clip of a CV event, or the stored snapshot of a backend foam alert. */
export function EvidenceMedia({ type, event, alert }: { type: string; event?: CvEvent; alert?: Alert }) {
  if (type.startsWith("source_")) return null;
  if (type === "foam_high") {
    return (
      <div className="grid gap-3 md:grid-cols-2">
        <Figure caption="Ảnh lúc vượt ngưỡng">
          <Picture src={alert?.has_image ? alertImageUrl(alert.event_id) : null} alt="Ảnh lúc vượt ngưỡng" className="aspect-video rounded-lg" />
        </Figure>
        <MediaPlaceholder icon={Film}>Cảnh báo bọt do backend tạo từ số liệu % bọt nên không có clip. Xem diễn biến trên biểu đồ của bể.</MediaPlaceholder>
      </div>
    );
  }
  const source = event ?? alert;
  const image = event?.image_status === "expired" ? null : evidenceUrl(source?.evidence_path ?? null);
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <Figure caption="Ảnh lúc phát hiện">
        {event?.image_status === "expired" ? (
          <MediaPlaceholder icon={ImageOff}>Ảnh đã hết hạn và được tự xóa.</MediaPlaceholder>
        ) : (
          <Picture src={image} alt="Ảnh lúc phát hiện" className="aspect-video rounded-lg" />
        )}
      </Figure>
      <Figure caption="Clip quanh thời điểm phát hiện">
        {event ? <Clip event={event} /> : <MediaPlaceholder icon={Loader}>Đang tải thông tin clip…</MediaPlaceholder>}
      </Figure>
    </div>
  );
}
