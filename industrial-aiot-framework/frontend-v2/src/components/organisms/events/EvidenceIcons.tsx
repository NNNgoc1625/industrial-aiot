import { Film, Image as ImageIcon } from "lucide-react";
import { hasEvidence } from "@/lib/domain/eventTypes";

export function EvidenceIcons({ type, image, clip }: { type: string; image: boolean; clip: boolean }) {
  if (!hasEvidence(type) || (!image && !clip)) return <span className="text-xs text-slate-400">—</span>;
  return (
    <span className="inline-flex gap-1.5 text-slate-500">
      {image && <ImageIcon className="h-4 w-4" aria-label="Có ảnh" />}
      {clip && <Film className="h-4 w-4" aria-label="Có clip" />}
    </span>
  );
}
